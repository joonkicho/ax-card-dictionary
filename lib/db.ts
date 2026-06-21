// ────────────────────────────────────────────────────────────
//  데이터베이스 레이어 (Postgres + Drizzle ORM)
//  - 회사 템플릿과 동일한 스택(pg + drizzle-orm/node-postgres)이라,
//    나중에 회사 repo로 옮길 때 스키마/쿼리가 거의 그대로 이전됩니다.
//  - 연결은 환경변수 DATABASE_URL (Neon Postgres) 하나로 합니다.
//      · 로컬: .env.local 에 Neon 연결 문자열
//      · 배포: Vercel 환경변수(DATABASE_URL)
//  - 모든 함수는 async 입니다.
// ────────────────────────────────────────────────────────────
import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { count, countDistinct, eq, inArray, sql } from "drizzle-orm";
import { localDateString } from "./date";
import * as schema from "./schema";
import { terms, studyEvents, quizEvents } from "./schema";
import type { CategoryKey, Stats, Term, WeekDay } from "./types";

// 개발 중 hot reload / 서버리스 warm 호출에서 연결을 재사용하려고 globalThis에 캐시합니다.
const g = globalThis as unknown as {
  _pool?: Pool;
  _db?: NodePgDatabase<typeof schema>;
  _ready?: Promise<void>;
};

function getDb(): NodePgDatabase<typeof schema> {
  if (!g._db) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL이 설정되지 않았어요. 로컬은 .env.local, 배포는 Vercel 환경변수에 Neon 연결 문자열을 넣으세요."
      );
    }
    g._pool = g._pool ?? new Pool({ connectionString: url, max: 1 });
    g._db = drizzle(g._pool, { schema });
  }
  return g._db;
}

// 테이블 생성 + 용어 채우기를 딱 한 번만 실행하고 그 약속(Promise)을 재사용합니다.
function ready(): Promise<void> {
  if (!g._ready) g._ready = init();
  return g._ready;
}

async function init(): Promise<void> {
  const db = getDb();

  // 1) 테이블 생성 (스키마와 동일. 이미 있으면 그대로 둠)
  await db.execute(
    sql`CREATE TABLE IF NOT EXISTS terms (
      id integer PRIMARY KEY,
      term text NOT NULL,
      category text NOT NULL,
      definition text NOT NULL,
      sources jsonb NOT NULL DEFAULT '[]'::jsonb
    )`
  );
  await db.execute(
    sql`CREATE TABLE IF NOT EXISTS study_events (
      id serial PRIMARY KEY,
      term_id integer NOT NULL,
      studied_on text NOT NULL,
      UNIQUE(term_id, studied_on)
    )`
  );
  await db.execute(
    sql`CREATE TABLE IF NOT EXISTS quiz_events (
      id serial PRIMARY KEY,
      term_id integer NOT NULL,
      is_correct integer NOT NULL,
      answered_on text NOT NULL
    )`
  );

  // 용어 데이터는 여기서 채우지 않습니다.
  // 민감 정보라 공개 레포에 넣지 않고, 로컬에서 `npm run seed`로 Neon에 1회 채웁니다.
  // (lib/terms-data.json → scripts/seed.mjs)
}

// ──────────────────────────── 읽기 ────────────────────────────

export async function getAllTerms(): Promise<Term[]> {
  await ready();
  const rows = await getDb().select().from(terms).orderBy(terms.id);
  return rows.map((r) => ({
    id: r.id,
    term: r.term,
    category: r.category as CategoryKey,
    definition: r.definition,
    sources: (r.sources ?? []) as string[],
  }));
}

export async function getStats(): Promise<Stats> {
  await ready();
  const db = getDb();
  const today = localDateString();

  const [studiedRow] = await db
    .select({ n: count() })
    .from(studyEvents)
    .where(eq(studyEvents.studiedOn, today));

  const [quizRow] = await db
    .select({
      answered: count(),
      correct: sql<number>`coalesce(sum(${quizEvents.isCorrect}), 0)`,
    })
    .from(quizEvents)
    .where(eq(quizEvents.answeredOn, today));

  const [seenRow] = await db
    .select({ n: countDistinct(studyEvents.termId) })
    .from(studyEvents);

  const [totalRow] = await db.select({ n: count() }).from(terms);

  return {
    today: {
      studied: Number(studiedRow.n),
      quizAnswered: Number(quizRow.answered),
      quizCorrect: Number(quizRow.correct),
    },
    totalSeen: Number(seenRow.n),
    total: Number(totalRow.n),
    streak: await computeStreak(),
    week: await computeWeek(),
  };
}

// 오늘(또는 오늘이 아직이면 어제)부터 거꾸로 며칠 연속 활동했는지 셉니다.
async function computeStreak(): Promise<number> {
  const db = getDb();
  const rows = await db
    .select({ d: studyEvents.studiedOn })
    .from(studyEvents)
    .union(db.select({ d: quizEvents.answeredOn }).from(quizEvents));
  const activeDays = new Set(rows.map((r) => r.d));

  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 1000; i++) {
    const day = localDateString(cursor);
    if (activeDays.has(day)) {
      streak++;
    } else if (i > 0) {
      break; // 오늘은 아직 활동 전일 수 있어 건너뛰고, 그 외엔 끊긴 것으로 봄
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// 최근 7일(과거 → 오늘 순)의 날짜별 학습 단어 수
async function computeWeek(): Promise<WeekDay[]> {
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const todayStr = localDateString();

  const days: Date[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  const dates = days.map((d) => localDateString(d));

  const rows = await getDb()
    .select({ d: studyEvents.studiedOn, n: count() })
    .from(studyEvents)
    .where(inArray(studyEvents.studiedOn, dates))
    .groupBy(studyEvents.studiedOn);

  const countByDate: Record<string, number> = {};
  for (const r of rows) countByDate[r.d] = Number(r.n);

  return days.map((d) => {
    const date = localDateString(d);
    return {
      date,
      label: dayNames[d.getDay()],
      count: countByDate[date] ?? 0,
      isToday: date === todayStr,
    };
  });
}

// ──────────────────────────── 쓰기 ────────────────────────────

// 카드를 뒤집어 뜻을 본 단어를 "오늘 학습"으로 기록 (하루 한 번만 들어감)
export async function logStudy(termId: number): Promise<void> {
  await ready();
  await getDb()
    .insert(studyEvents)
    .values({ termId, studiedOn: localDateString() })
    .onConflictDoNothing();
}

// 퀴즈 한 문제 결과를 기록 (정답 여부 포함)
export async function logQuiz(termId: number, correct: boolean): Promise<void> {
  await ready();
  await getDb()
    .insert(quizEvents)
    .values({ termId, isCorrect: correct ? 1 : 0, answeredOn: localDateString() });
}

// 학습 기록 전체 삭제 (용어 사전은 그대로 둠)
export async function clearProgress(): Promise<void> {
  await ready();
  const db = getDb();
  await db.delete(studyEvents);
  await db.delete(quizEvents);
}
