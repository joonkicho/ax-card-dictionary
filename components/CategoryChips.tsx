"use client";

// 학습/퀴즈 화면 위쪽에 공통으로 쓰는 카테고리 선택 칩 줄.
import { CATEGORIES } from "@/lib/terms";
import type { CategoryKey } from "@/lib/types";

// 칩 값은 6개 카테고리 + "전체"
export type ChipValue = CategoryKey | "all";

export default function CategoryChips({
  active,
  onSelect,
}: {
  active: ChipValue;
  onSelect: (value: ChipValue) => void;
}) {
  const items: { key: ChipValue; label: string }[] = [
    { key: "all", label: "전체" },
    ...CATEGORIES.map((c) => ({ key: c.key as ChipValue, label: c.label })),
  ];

  return (
    <div className="chips">
      {items.map((it) => (
        <button
          key={it.key}
          className="chip"
          aria-pressed={active === it.key}
          onClick={() => onSelect(it.key)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
