// 퀴즈와 카드에서 쓰는 순수 함수 모음 (서버/클라이언트 어디서든 동작).

// 배열을 무작위로 섞어 새 배열로 돌려줍니다. (피셔-예이츠 셔플)
export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 퀴즈 설명문에 정답 용어가 그대로 들어 있으면 답이 보이니까,
// 정답 용어에서 뽑은 핵심 단어들을 설명문에서 ○○○ 로 가립니다.
// (아래 단어들은 너무 흔해서 가리면 오히려 설명이 이상해지므로 제외)
const MASK_STOPWORDS = [
  "데이터", "모델", "학습", "서비스", "시스템",
  "사업", "기술", "개발", "기반", "방식", "작업", "자료",
];

export function maskDefinition(definition: string, term: string): string {
  // 영문/숫자 토큰(예: RAG, NVFP4, A100)과 한글 토큰(예: 파인튜닝)을 따로 뽑습니다.
  const latin = term.match(/[A-Za-z][A-Za-z0-9]+/g) ?? [];
  const hangul = (term.match(/[가-힣]+/g) ?? []).filter(
    (w) => w.length >= 2 && !MASK_STOPWORDS.includes(w)
  );

  // 긴 단어부터 가려야 짧은 단어가 일부만 가려지는 걸 막을 수 있어요.
  const tokens = [...new Set([...latin, ...hangul])].sort((a, b) => b.length - a.length);

  let out = definition;
  for (const token of tokens) {
    // 정규식 특수문자를 escape 한 뒤 대소문자 구분 없이 모두 치환
    const safe = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(safe, "gi"), "○○○");
  }
  return out;
}
