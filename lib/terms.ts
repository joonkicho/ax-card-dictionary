// 카테고리 정의 (분야 이름·라벨)만 둡니다. 민감 정보 없음 → 공개 레포에 커밋돼요.
// 실제 용어 데이터(정의·출처)는 비공개입니다: lib/terms-data.json (git 제외) → Neon DB로 시드.
import type { Category, CategoryKey } from "./types";

// 화면(칩)에서 쓰는 카테고리 목록. ('전체'는 칩 컴포넌트에서 따로 붙입니다)
export const CATEGORIES: Category[] = [
  { key: "hw", label: "하드웨어·인프라", tag: "HARDWARE" },
  { key: "model", label: "AI 모델·학습", tag: "AI MODEL" },
  { key: "data", label: "데이터·검색", tag: "DATA" },
  { key: "dev", label: "개발 환경·도구", tag: "DEV TOOLS" },
  { key: "sec", label: "보안·인증·절차", tag: "SECURITY" },
  { key: "biz", label: "비즈니스·영업", tag: "BUSINESS" },
  { key: "mfg", label: "제조·리테일", tag: "MFG·RETAIL" },
  { key: "analytics", label: "데이터 분석·예측", tag: "ANALYTICS" },
  { key: "domain", label: "도메인·기타", tag: "DOMAIN" },
];

// 카테고리 키로 라벨/태그를 빠르게 찾는 맵
export const CATEGORY_MAP: Record<CategoryKey, Category> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c])
) as Record<CategoryKey, Category>;
