// 날짜를 'YYYY-MM-DD' 문자열로 바꾸는 작은 도우미.
// DB에 날짜를 이 형식 문자열로 저장하면 그날 단위로 묶어 세기 편해요.
// (이 앱은 내 컴퓨터에서 돌리므로 컴퓨터의 현지 시간 기준으로 충분합니다.)
export function localDateString(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
