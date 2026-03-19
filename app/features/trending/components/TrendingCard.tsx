"use client";

import { useEffect, useRef, useState } from "react";
import type { TrendingQuestion } from "@/app/types";

interface TrendingCardProps {
  item: TrendingQuestion;
  window?: string;
}

export function TrendingCard({ item, window = "6h" }: TrendingCardProps) {
  const [optA, optB] = item.options;
  const [splitA, setSplitA] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  // Animate bar once card enters viewport
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSplitA(optA.percentage);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [optA.percentage]);

  const recentLabel =
    item.recentVotes === 0
      ? "No recent votes"
      : `${item.recentVotes.toLocaleString()} vote${item.recentVotes === 1 ? "" : "s"} in ${window}`;

  return (
    <div ref={ref} className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden">
      {/* Rank + question + meta */}
      <div className="px-4 pt-4 pb-3 flex items-start gap-3">
        <span className="shrink-0 text-white/20 font-black text-sm tabular-nums w-6 text-right mt-0.5">
          #{item.rank}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-white font-bold text-base leading-snug">{item.text}</p>
          <p className="text-white/30 text-xs mt-1 capitalize">
            {item.category} · {item.location}
          </p>
        </div>
      </div>

      {/* Gradient split bar */}
      <div className="px-4 pb-3">
        <div className="relative h-14 rounded-xl overflow-hidden">
          {/* Left option fill */}
          <div
            className={`absolute inset-y-0 left-0 bg-linear-to-r ${optA.gradient}`}
            style={{
              width: `${splitA}%`,
              transition: "width 1s cubic-bezier(0.4,0,0.2,1) 0.1s",
            }}
          />
          {/* Right option fill */}
          <div
            className={`absolute inset-y-0 right-0 bg-linear-to-l ${optB.gradient}`}
            style={{
              width: `${100 - splitA}%`,
              transition: "width 1s cubic-bezier(0.4,0,0.2,1) 0.1s",
            }}
          />
          {/* Scrim so text is always readable */}
          <div className="absolute inset-0 bg-black/20" />

          {/* Labels */}
          <div className="absolute inset-0 flex items-center justify-between px-3 gap-2">
            <div className="flex flex-col min-w-0">
              <span className="text-white font-black text-sm tabular-nums drop-shadow">
                {optA.percentage}%
              </span>
              <span className="text-white/80 text-[11px] font-medium truncate max-w-[130px] drop-shadow">
                {optA.optionText}
              </span>
            </div>
            <div className="flex flex-col items-end min-w-0">
              <span className="text-white font-black text-sm tabular-nums drop-shadow">
                {optB.percentage}%
              </span>
              <span className="text-white/80 text-[11px] font-medium truncate max-w-[130px] text-right drop-shadow">
                {optB.optionText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer: recent + total votes */}
      <div className="px-4 pb-4 flex items-center gap-2">
        <span className="text-base leading-none">
          {item.recentVotes > 0 ? "🔥" : "❄️"}
        </span>
        <span className="text-white/40 text-xs">{recentLabel}</span>
        <span className="text-white/15 text-xs">·</span>
        <span className="text-white/25 text-xs">
          {item.totalVotes.toLocaleString()} total
        </span>
      </div>
    </div>
  );
}
