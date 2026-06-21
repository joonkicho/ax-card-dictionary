"use client";

// 학습 화면: 단어 카드를 한 장씩 보고 탭하면 뒤집어 뜻을 봅니다.
import { useRef, useState } from "react";
import { CATEGORY_MAP } from "@/lib/terms";
import { shuffle } from "@/lib/quiz";
import type { Term } from "@/lib/types";
import CategoryChips, { type ChipValue } from "./CategoryChips";

export default function StudyView({
  terms,
  onStudied,
}: {
  terms: Term[];
  onStudied: () => void; // 단어를 기록한 뒤 상위에 통계 새로고침을 요청
}) {
  const [cat, setCat] = useState<ChipValue>("all");
  const [list, setList] = useState<Term[]>(terms); // 현재 보고 있는 카드 묶음
  const [idx, setIdx] = useState(0);               // 몇 번째 카드인지
  const [flipped, setFlipped] = useState(false);   // 뒤집힘 여부
  const loggedToday = useRef<Set<number>>(new Set()); // 이번 세션에 이미 기록한 단어

  // 좌우 스와이프(밀어서 카드 넘기기)용 상태
  const [dragX, setDragX] = useState(0);          // 손가락 따라 움직인 가로 거리(px)
  const [animating, setAnimating] = useState(false); // 손을 뗀 뒤 부드럽게 제자리/전환
  const startX = useRef(0);
  const startY = useRef(0);
  const dragging = useRef(false); // 가로 드래그 진행 중인지
  const decided = useRef(false);  // 이번 제스처가 가로/세로 중 무엇인지 결정됨
  const swiped = useRef(false);   // 가로로 밀었으면 뒤이어 오는 탭(뒤집기)은 무시

  function selectCategory(value: ChipValue) {
    setCat(value);
    setList(value === "all" ? terms : terms.filter((t) => t.category === value));
    setIdx(0);
    setFlipped(false);
  }

  function go(direction: number) {
    setIdx((i) => (i + direction + list.length) % list.length);
    setFlipped(false);
  }

  function flip() {
    setFlipped((wasFlipped) => {
      const nowFlipped = !wasFlipped;
      if (nowFlipped) recordStudy(); // 뜻을 보는 순간 "학습함"으로 기록
      return nowFlipped;
    });
  }

  function recordStudy() {
    const current = list[idx];
    if (!current || loggedToday.current.has(current.id)) return;
    loggedToday.current.add(current.id);
    fetch("/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ termId: current.id }),
    }).then(onStudied);
  }

  function reshuffle() {
    setList((l) => shuffle(l));
    setIdx(0);
    setFlipped(false);
  }

  // ── 스와이프 처리 ──
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    startX.current = t.clientX;
    startY.current = t.clientY;
    dragging.current = false;
    decided.current = false;
    setAnimating(false);
  }

  function onTouchMove(e: React.TouchEvent) {
    const t = e.touches[0];
    const dx = t.clientX - startX.current;
    const dy = t.clientY - startY.current;
    // 움직임이 충분히 커지면 가로(카드 넘기기) / 세로(스크롤)인지 한 번만 판정
    if (!decided.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      decided.current = true;
      dragging.current = Math.abs(dx) > Math.abs(dy);
    }
    if (dragging.current) setDragX(dx); // 카드를 손가락 따라 이동
  }

  function onTouchEnd() {
    if (dragging.current) {
      swiped.current = true; // 가로로 밀었으면 탭(뒤집기)은 막음
      setAnimating(true);
      const THRESHOLD = 55; // 이만큼 이상 밀면 넘어감
      if (dragX <= -THRESHOLD) go(1); // 왼쪽으로 밀기 → 다음 카드
      else if (dragX >= THRESHOLD) go(-1); // 오른쪽으로 밀기 → 이전 카드
      setDragX(0); // 제자리(또는 새 카드)로 부드럽게
    }
    dragging.current = false;
    decided.current = false;
  }

  // 탭이면 뒤집고, 방금 스와이프였으면 무시
  function onCardClick() {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    flip();
  }

  const current = list[idx];
  if (!current) return <div className="empty">카드가 없어요.</div>;
  const category = CATEGORY_MAP[current.category];

  return (
    <section>
      <CategoryChips active={cat} onSelect={selectCategory} />

      <div className="progressline">
        <div className="progressbar">
          <i style={{ width: `${((idx + 1) / list.length) * 100}%` }} />
        </div>
        <div className="progresstext">
          {idx + 1} / {list.length}
        </div>
      </div>

      <div
        className="card-wrap"
        style={{
          transform: `translateX(${dragX}px)`,
          transition: animating ? "transform 0.25s ease" : "none",
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <button
          className={"card" + (flipped ? " flipped" : "")}
          onClick={onCardClick}
          aria-label="카드 뒤집기"
        >
          {/* 앞면: 용어 이름 */}
          <div className="face face-front">
            <div className="face-eyebrow">
              <span className="dot" />
              <span>{category.tag}</span>
              <span className="ko">· {category.label}</span>
            </div>
            <div className="term">{current.term}</div>
            <div className="hint">탭하면 뜻 보기</div>
          </div>
          {/* 뒷면: 쉬운 설명 */}
          <div className="face face-back">
            <div className="face-eyebrow">
              <span className="dot" />
              <span className="ko">{category.label}</span>
            </div>
            <div className="term-sm">{current.term}</div>
            <div className="rule" />
            <div className="def">{current.definition}</div>
            {current.sources.length > 0 && (
              <div className="source">
                <span className="source-label">출처</span>
                {current.sources.join(" · ")}
              </div>
            )}
          </div>
        </button>
      </div>

      <div className="controls">
        <button className="btn icon" onClick={() => go(-1)} aria-label="이전 카드">
          ←
        </button>
        <button className="btn nav" onClick={flip}>
          뜻 보기 / 가리기
        </button>
        <button className="btn icon" onClick={reshuffle} aria-label="카드 섞기">
          ⤮
        </button>
        <button className="btn icon" onClick={() => go(1)} aria-label="다음 카드">
          →
        </button>
      </div>
    </section>
  );
}
