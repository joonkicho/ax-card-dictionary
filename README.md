# AX 용어 카드

회의 전사본에서 뽑은 AX/AI 용어를 **단어 카드**로 외우고, **4지선다 퀴즈**로 확인하고,
**기록**으로 매일 얼마나 공부했는지 보는 개인 학습 앱입니다. (Next.js + Postgres·Drizzle)

## 실행 방법

DB는 Neon Postgres를 씁니다. `.env.example`을 복사해 `.env.local`로 만들고 `DATABASE_URL`을 넣으세요.

```bash
cd ~/Desktop/ax-term-cards
cp .env.example .env.local      # DATABASE_URL 값 채우기 (Neon)
npm install
npm run seed                    # 용어를 Neon에 채움 (lib/terms-data.json 필요, 1회)
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. (코드를 고치면 자동으로 새로고침돼요.)

> 용어 데이터(`lib/terms-data.json`)는 사내 회의 기반이라 공개 레포에 없어요(로컬·비공개).
> 그 파일이 있어야 `npm run seed`가 됩니다.

### 휴대폰에서 보기 (같은 와이파이)

출퇴근 전에 집/사무실에서 폰으로 확인하려면, 맥과 폰이 같은 와이파이에 있을 때:

```bash
npm run dev -- -H 0.0.0.0
```

그리고 폰 브라우저에서 `http://<맥의 IP주소>:3000` 으로 접속합니다.
(맥 IP는 `ipconfig getifaddr en0` 으로 확인. 예: `http://192.168.0.12:3000`)

## 어디서든 접속하는 링크 만들기 (배포: Neon + Vercel)

DB는 **Neon Postgres**, 호스팅은 **Vercel**을 씁니다. 필요한 무료 계정: GitHub, Vercel(+Neon).
테이블은 앱이 처음 열릴 때 자동 생성되고, 용어 데이터는 `npm run seed`로 한 번 채웁니다.

### 1) GitHub에 올리기

```bash
cd ~/Desktop/ax-term-cards
git add -A
git commit -m "AX 용어 카드"
git push -u origin main
```

### 2) Vercel 가져오기 + Neon 연결

1. [vercel.com](https://vercel.com) → **Add New… → Project** → 방금 repo를 **Import**
   (첫 배포는 DB가 아직 없어 실패할 수 있어요 — 정상입니다.)
2. 프로젝트 → **Storage** 탭 → **Create Database → Postgres (Neon)** 생성
   → `DATABASE_URL` 등 환경변수가 프로젝트에 **자동 연결**됩니다.
3. **Settings → Environment Variables**에 `APP_PASSCODE`(접속 암호) 추가 — 선택, 공개 URL 보호용

### 3) 용어 데이터를 Neon에 채우기 (1회)

배포 DB(Neon)에는 용어가 비어 있으니 로컬에서 한 번 채웁니다.

```bash
vercel env pull .env.local   # Neon의 DATABASE_URL을 로컬로 받아옴 (또는 직접 .env.local에 입력)
npm run seed                 # lib/terms-data.json → Neon
```

### 4) 배포 마무리

**Deployments → Redeploy** → `https://....vercel.app` 주소가 나와요.
폰에 저장 → 암호 입력 → 학습 시작. 이후 코드를 고쳐 push하면 자동 재배포돼요.

## 화면 구성

- **학습** — 단어 카드를 탭하면 뒤집혀 뜻이 보입니다. 위쪽 칩으로 분야만 골라 볼 수 있어요.
- **퀴즈** — 설명을 보고 4개 보기 중 맞는 용어를 고릅니다. (설명 속 정답 단어는 ○○○로 가려짐)
- **기록** — 오늘 학습량·정답률, 연속 학습일, 전체 진도, 최근 7일 막대 그래프.

## 폴더 구조 (어디를 보면 되는지)

```
app/
  page.tsx          첫 화면. DB에서 용어를 읽어 AppShell에 넘김 (서버에서 실행)
  layout.tsx        제목/모바일 설정
  globals.css       전체 디자인 (색·폰트는 맨 위 :root 변수에서 바꿀 수 있음)
  api/
    study/route.ts  학습 기록 저장 (POST)
    quiz/route.ts   퀴즈 결과 저장 (POST)
    stats/route.ts  기록 통계 조회(GET) / 초기화(DELETE)
components/
  AppShell.tsx      바깥 틀: 헤더 + 화면 전환 + 하단 탭바
  StudyView.tsx     학습(카드) 화면
  QuizView.tsx      퀴즈 화면
  Dashboard.tsx     기록 화면
  CategoryChips.tsx 분야 선택 칩 (공통)
  middleware.ts     접속 암호(APP_PASSCODE) 게이트 — app/gate/page.tsx 와 한 쌍
lib/
  terms.ts          카테고리(분야) 정의 — 민감 정보 없음
  schema.ts         DB 테이블 정의 (Drizzle)
  db.ts             Postgres 연결·테이블 생성·읽기/쓰기 (Drizzle 쿼리가 다 여기 있음)
  quiz.ts           셔플·정답 가리기 같은 작은 함수
  types.ts          공용 타입 정의
  date.ts           날짜 포맷 도우미
  terms-data.json   용어 226개 (비공개 — git 제외. npm run seed로 Neon에 채움)
scripts/
  seed.mjs          lib/terms-data.json → Neon 시드 (npm run seed)
```
> 학습 기록·용어는 Neon Postgres에 저장됩니다(`DATABASE_URL`로 연결).

## 자주 하는 작업

**용어 추가/수정** — `lib/terms-data.json`(비공개)에서 항목을 고친 뒤 `npm run seed`를
다시 실행하면 Neon에 반영됩니다. 현재 총 226개, 카테고리 9개.

**학습 기록 초기화** — 기록 화면 맨 아래 "학습 기록 초기화" 버튼.

## 메모

- 데이터는 **Neon Postgres**에 저장됩니다(`DATABASE_URL`로 연결). 별도 서버는 없어요.
- 데이터 접근은 **Drizzle ORM**(`lib/schema.ts` + `lib/db.ts`). 회사 템플릿과 같은 스택이라 이전이 쉬워요.
- 용어 출처: 사내 회의 9개(6/1~6/18)의 전사본·회의록. 같은 용어가 여러 회의에 나오면 카드 뒷면에 출처가 모두 표기됩니다. (구체적 회의명·정의는 비공개 `terms-data.json`에만 있어요.)
