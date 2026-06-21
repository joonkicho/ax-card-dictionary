// Drizzle ORM 스키마 (Postgres). 회사 템플릿과 같은 방식이라 그대로 이전됩니다.
// 실제 테이블은 lib/db.ts 가 처음 연결될 때 자동으로 만듭니다.
import { pgTable, integer, serial, text, jsonb, unique } from "drizzle-orm/pg-core";

// 용어 사전
export const terms = pgTable("terms", {
  id: integer("id").primaryKey(), // 우리가 직접 1..N 부여
  term: text("term").notNull(),
  category: text("category").notNull(),
  definition: text("definition").notNull(),
  sources: jsonb("sources").$type<string[]>().notNull(), // 출처 회의 목록
});

// 학습 기록 (하루에 같은 단어는 한 줄만)
export const studyEvents = pgTable(
  "study_events",
  {
    id: serial("id").primaryKey(),
    termId: integer("term_id").notNull(),
    studiedOn: text("studied_on").notNull(), // 'YYYY-MM-DD'
  },
  (t) => [unique("study_events_term_day_uniq").on(t.termId, t.studiedOn)]
);

// 퀴즈 기록 (시도마다 한 줄)
export const quizEvents = pgTable("quiz_events", {
  id: serial("id").primaryKey(),
  termId: integer("term_id").notNull(),
  isCorrect: integer("is_correct").notNull(), // 0 또는 1
  answeredOn: text("answered_on").notNull(),
});
