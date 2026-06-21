"use client";

// 앱의 바깥 틀(클라이언트 컴포넌트).
// - 위쪽 헤더(연속 학습일 표시)
// - 가운데 화면 3개(학습/퀴즈/기록)를 탭으로 전환
// - 아래쪽 탭 바
// 통계(stats)는 여기서 한 번 불러와 각 화면에 내려주고, 변화가 생기면 다시 불러옵니다.
import { useCallback, useEffect, useState } from "react";
import type { Stats, Term } from "@/lib/types";
import StudyView from "./StudyView";
import QuizView from "./QuizView";
import Dashboard from "./Dashboard";

type ViewKey = "study" | "quiz" | "dash";

const TABS: { key: ViewKey; icon: string; label: string }[] = [
  { key: "study", icon: "🗂️", label: "학습" },
  { key: "quiz", icon: "✏️", label: "퀴즈" },
  { key: "dash", icon: "📊", label: "기록" },
];

export default function AppShell({ terms }: { terms: Term[] }) {
  const [view, setView] = useState<ViewKey>("study");
  const [stats, setStats] = useState<Stats | null>(null);

  // 서버에서 최신 통계를 가져옵니다. (학습/퀴즈/초기화 후 호출)
  const refreshStats = useCallback(async () => {
    const res = await fetch("/api/stats");
    setStats(await res.json());
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const streak = stats?.streak ?? 0;

  return (
    <div className="app">
      <header className="hd">
        <div>
          <span className="hd-title">AX 용어 카드</span>
          <span className="hd-sub">teamsparta · ax fortress</span>
        </div>
        <span className="streak">🔥 {streak}일</span>
      </header>

      <main className="main">
        {/* 세 화면을 모두 만들어 두고, 보이는 것만 표시합니다 (탭 전환이 즉각적) */}
        <div style={{ display: view === "study" ? "block" : "none" }}>
          <StudyView terms={terms} onStudied={refreshStats} />
        </div>
        <div style={{ display: view === "quiz" ? "block" : "none" }}>
          <QuizView terms={terms} stats={stats} onAnswered={refreshStats} />
        </div>
        <div style={{ display: view === "dash" ? "block" : "none" }}>
          <Dashboard stats={stats} onChange={refreshStats} />
        </div>
      </main>

      <nav className="tabbar" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className="tab"
            role="tab"
            aria-selected={view === tab.key}
            onClick={() => setView(tab.key)}
          >
            <span className="ic">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
