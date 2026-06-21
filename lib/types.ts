// 앱 전체에서 공유하는 타입 정의만 모아둔 파일입니다.
// (이 파일은 순수 타입만 있고 다른 코드를 import 하지 않아서,
//  서버/클라이언트 어디에서 가져다 써도 안전해요.)

// 용어 카테고리 키. DB의 terms.category 칼럼에 이 값이 들어갑니다.
export type CategoryKey =
  | "hw"
  | "model"
  | "data"
  | "dev"
  | "sec"
  | "biz"
  | "mfg" // 제조·리테일 도메인
  | "analytics" // 데이터 분석·예측
  | "domain"; // 도메인·기타 (산업보건·의료 등)

// 카테고리 한 개의 정보
export interface Category {
  key: CategoryKey;
  label: string; // 화면에 보여줄 한글 이름 (예: "하드웨어·인프라")
  tag: string;   // 카드 위쪽에 모노스페이스로 보여줄 영문 라벨 (예: "HARDWARE")
}

// 용어 한 개 (DB의 terms 테이블 한 줄과 1:1로 대응)
export interface Term {
  id: number;
  term: string;        // 용어 이름
  category: CategoryKey;
  definition: string;  // 쉬운 설명
  sources: string[];   // 이 용어가 나온 회의(들). 여러 회의에 나오면 복수로 표기
}

// 대시보드(기록) 화면에 필요한 통계 묶음.
// /api/stats 가 이 형태로 JSON을 돌려줍니다.
export interface Stats {
  today: {
    studied: number;      // 오늘 학습한(뒤집어 본) 단어 수
    quizAnswered: number; // 오늘 푼 퀴즈 수
    quizCorrect: number;  // 그중 맞춘 수
  };
  totalSeen: number; // 지금까지 한 번이라도 학습한 단어 수
  total: number;     // 전체 단어 수
  streak: number;    // 연속 학습 일수
  week: WeekDay[];   // 최근 7일 학습량
}

export interface WeekDay {
  date: string;    // 'YYYY-MM-DD'
  label: string;   // 요일 한 글자 (일/월/화/...)
  count: number;   // 그날 학습한 단어 수
  isToday: boolean;
}
