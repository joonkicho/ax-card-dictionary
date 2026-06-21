// 로컬에서 1회 실행해 Neon DB에 용어를 채우는 스크립트.
//   실행:  npm run seed         (package.json이 --env-file=.env.local 로 DATABASE_URL을 읽음)
// 데이터 원본: lib/terms-data.json  (민감 정보라 git에 올리지 않음)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const here = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(here, "..", "lib", "terms-data.json");

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL이 없어요. .env.local에 Neon 연결 문자열을 넣고 `npm run seed`로 실행하세요.");
  process.exit(1);
}

let TERMS;
try {
  TERMS = JSON.parse(readFileSync(dataPath, "utf8"));
} catch {
  console.error(`용어 데이터 파일이 없어요: ${dataPath}\n(이 파일은 비공개라 레포에 없습니다. 로컬 원본을 두고 실행하세요.)`);
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
const client = await pool.connect();
try {
  // 테이블 생성 (db.ts와 동일한 스키마)
  await client.query(`
    CREATE TABLE IF NOT EXISTS terms (
      id integer PRIMARY KEY, term text NOT NULL, category text NOT NULL,
      definition text NOT NULL, sources jsonb NOT NULL DEFAULT '[]'::jsonb
    );
    CREATE TABLE IF NOT EXISTS study_events (
      id serial PRIMARY KEY, term_id integer NOT NULL, studied_on text NOT NULL,
      UNIQUE(term_id, studied_on)
    );
    CREATE TABLE IF NOT EXISTS quiz_events (
      id serial PRIMARY KEY, term_id integer NOT NULL, is_correct integer NOT NULL,
      answered_on text NOT NULL
    );
  `);

  // 용어 UPSERT (있으면 내용만 최신화)
  for (const t of TERMS) {
    await client.query(
      `INSERT INTO terms (id, term, category, definition, sources)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       ON CONFLICT (id) DO UPDATE SET
         term = excluded.term, category = excluded.category,
         definition = excluded.definition, sources = excluded.sources`,
      [t.id, t.term, t.category, t.definition, JSON.stringify(t.sources ?? [])]
    );
  }

  const r = await client.query("SELECT COUNT(*)::int AS n FROM terms");
  console.log(`✓ 시드 완료: 용어 ${r.rows[0].n}개`);
} finally {
  client.release();
  await pool.end();
}
