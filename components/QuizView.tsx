"use client";

// 퀴즈 화면: 설명을 보고 4개 보기 중 맞는 용어를 고릅니다.
import { useEffect, useRef, useState } from "react";
import { shuffle, maskDefinition } from "@/lib/quiz";
import type { Stats, Term } from "@/lib/types";
import CategoryChips, { type ChipValue } from "./CategoryChips";

interface Question {
  answer: Term;    // 정답 용어
  options: Term[]; // 보기 4개 (정답 1 + 오답 3, 섞여 있음)
}

export default function QuizView({
  terms,
  stats,
  onAnswered,
}: {
  terms: Term[];
  stats: Stats | null;
  onAnswered: () => void; // 답을 기록한 뒤 상위에 통계 새로고침을 요청
}) {
  const [cat, setCat] = useState<ChipValue>("all");
  const [question, setQuestion] = useState<Question | null>(null);
  const [chosen, setChosen] = useState<Term | null>(null); // 내가 고른 보기 (null이면 아직 안 고름)
  const lastAnswerId = useRef<number | null>(null); // 직전 문제 (라운드 경계에서 연속 중복 방지)
  const askedIds = useRef<Set<number>>(new Set());  // 이번 라운드에 이미 낸 문제들

  function pool(value: ChipValue): Term[] {
    return value === "all" ? terms : terms.filter((t) => t.category === value);
  }

  function makeQuestion(value: ChipValue = cat) {
    const p = pool(value);

    // 아직 안 낸 용어 중에서 정답을 고릅니다 (중복 출제 방지).
    // 모두 한 번씩 다 냈으면 새 라운드를 시작해요.
    let candidates = p.filter((t) => !askedIds.current.has(t.id));
    if (candidates.length === 0) {
      askedIds.current.clear();
      candidates = p.length > 1 ? p.filter((t) => t.id !== lastAnswerId.current) : p;
    }
    const answer = candidates[Math.floor(Math.random() * candidates.length)];
    askedIds.current.add(answer.id);
    lastAnswerId.current = answer.id;

    // 오답 보기는 '정답과 같은 분야'에서 골라 헷갈리게 만듭니다.
    // (전체 모드에서도 보기 4개가 같은 분야라, 설명을 제대로 알아야 풀 수 있어요)
    const sameCategory = shuffle(
      terms.filter((t) => t.category === answer.category && t.id !== answer.id)
    );
    let distractors = sameCategory.slice(0, 3);
    if (distractors.length < 3) {
      // 같은 분야에 용어가 3개 미만일 때만 다른 분야에서 채웁니다.
      const have = new Set([answer.id, ...distractors.map((d) => d.id)]);
      const extra = shuffle(terms.filter((t) => !have.has(t.id)));
      distractors = [...distractors, ...extra].slice(0, 3);
    }

    const options = shuffle([answer, ...distractors]);
    setQuestion({ answer, options });
    setChosen(null);
  }

  // 화면이 처음 뜰 때 첫 문제 생성
  useEffect(() => {
    makeQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectCategory(value: ChipValue) {
    setCat(value);
    askedIds.current.clear(); // 분야를 바꾸면 라운드도 새로 시작
    lastAnswerId.current = null;
    makeQuestion(value);
  }

  function answer(option: Term) {
    if (!question || chosen) return; // 이미 답했으면 무시
    setChosen(option);
    const correct = option.id === question.answer.id;
    fetch("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ termId: question.answer.id, correct }),
    }).then(onAnswered);
  }

  if (!question) return <div className="empty">문제를 준비 중…</div>;

  const answered = chosen !== null;
  const isCorrect = answered && chosen!.id === question.answer.id;
  const qa = stats?.today.quizAnswered ?? 0;
  const qc = stats?.today.quizCorrect ?? 0;

  return (
    <section>
      <CategoryChips active={cat} onSelect={selectCategory} />

      <div className="quiz-score">
        <span>
          오늘 정답률 <b>{qa ? Math.round((qc / qa) * 100) + "%" : "–"}</b>
        </span>
        <span>
          맞춤 {qc} · 푼 {qa}
        </span>
      </div>

      <div className="prompt">
        <div className="label">이 설명에 맞는 용어는?</div>
        <div className="q">{maskDefinition(question.answer.definition, question.answer.term)}</div>
      </div>

      <div className="options">
        {question.options.map((option) => {
          let className = "opt";
          if (answered) {
            if (option.id === question.answer.id) className += " correct";
            else if (chosen!.id === option.id) className += " wrong";
          }
          return (
            <button
              key={option.id}
              className={className}
              disabled={answered}
              onClick={() => answer(option)}
            >
              {option.term}
              {answered && option.id === question.answer.id && <span className="mark">✓</span>}
              {answered && chosen!.id === option.id && option.id !== question.answer.id && (
                <span className="mark">✕</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="quiz-next">
        {answered && (
          <>
            <div className={"feedback " + (isCorrect ? "ok" : "no")}>
              {isCorrect ? "정답이에요 👍" : "정답: " + question.answer.term}
            </div>
            <button className="btn primary" onClick={() => makeQuestion()}>
              다음 문제 →
            </button>
          </>
        )}
      </div>
    </section>
  );
}
