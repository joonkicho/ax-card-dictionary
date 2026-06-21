"use client";

// 기록 화면: 오늘 학습량, 연속 학습일, 전체 진도, 최근 7일 막대를 보여줍니다.
import type { Stats } from "@/lib/types";

export default function Dashboard({
  stats,
  onChange,
}: {
  stats: Stats | null;
  onChange: () => void; // 기록 초기화 후 상위에 통계 새로고침을 요청
}) {
  if (!stats) return <div className="empty">불러오는 중…</div>;

  const { today, totalSeen, total, streak, week } = stats;
  const rate = today.quizAnswered
    ? Math.round((today.quizCorrect / today.quizAnswered) * 100) + "%"
    : "–";
  const maxCount = Math.max(1, ...week.map((w) => w.count)); // 막대 높이 기준

  async function reset() {
    if (!confirm("학습 기록을 모두 지울까요? 되돌릴 수 없어요.")) return;
    await fetch("/api/stats", { method: "DELETE" });
    onChange();
  }

  return (
    <section>
      <div className="dash-h">오늘</div>
      <div className="stat-row">
        <div className="stat">
          <div className="num accent">{today.studied}</div>
          <div className="lbl">학습한 단어</div>
        </div>
        <div className="stat">
          <div className="num">{today.quizAnswered}</div>
          <div className="lbl">푼 퀴즈</div>
        </div>
        <div className="stat">
          <div className="num">{rate}</div>
          <div className="lbl">정답률</div>
        </div>
      </div>

      <div className="panel">
        <div className="row">
          <div>
            <div className="cap">연속 학습</div>
            <div className="big">{streak}일</div>
          </div>
          <div style={{ fontSize: 30 }}>🔥</div>
        </div>
      </div>

      <div className="panel">
        <div className="row">
          <div className="cap">전체 진도</div>
          <div className="cap">
            {totalSeen} / {total}개
          </div>
        </div>
        <div className="ovr-bar">
          <i style={{ width: `${(totalSeen / total) * 100}%` }} />
        </div>
      </div>

      <div className="panel">
        <div className="cap" style={{ marginBottom: 6 }}>
          최근 7일 학습량
        </div>
        <div className="week">
          {week.map((w) => (
            <div className="day" key={w.date}>
              <div className="dn">{w.count > 0 ? w.count : ""}</div>
              <div
                className={"bar" + (w.count > 0 ? " on" : "") + (w.isToday ? " today" : "")}
                style={{ height: Math.max(4, (w.count / maxCount) * 72) }}
              />
              <div className="dl">{w.label}</div>
            </div>
          ))}
        </div>
      </div>

      <button className="reset" onClick={reset}>
        학습 기록 초기화
      </button>
    </section>
  );
}
