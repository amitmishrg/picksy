'use client';

import { useState } from 'react';
import type { ApiQuestion } from '@/app/types';

const CATEGORY_META: Record<string, { emoji: string; from: string; to: string }> = {
  fun:       { emoji: '🎮', from: 'from-violet-500/25', to: 'to-purple-500/5'  },
  food:      { emoji: '🍔', from: 'from-orange-500/25', to: 'to-amber-500/5'   },
  movies:    { emoji: '🎬', from: 'from-red-500/25',    to: 'to-rose-500/5'    },
  sports:    { emoji: '🏏', from: 'from-green-500/25',  to: 'to-emerald-500/5' },
  travel:    { emoji: '✈️',  from: 'from-teal-500/25',   to: 'to-cyan-500/5'    },
  tech:      { emoji: '📱', from: 'from-blue-500/25',   to: 'to-sky-500/5'     },
  lifestyle: { emoji: '💼', from: 'from-pink-500/25',   to: 'to-rose-500/5'    },
};

const LOCATION_EMOJI: Record<string, string> = {
  global:    '🌍',
  india:     '🇮🇳',
  bangalore: '🏙️',
};

interface QuestionHeaderProps {
  question: ApiQuestion;
  /** Hide the share button — useful when the page itself IS the share destination */
  hideShare?: boolean;
}

export function QuestionHeader({ question, hideShare = false }: QuestionHeaderProps) {
  const [copied, setCopied] = useState(false);

  const meta = CATEGORY_META[question.category] ?? {
    emoji: '❓', from: 'from-white/8', to: 'to-transparent',
  };
  const locEmoji = LOCATION_EMOJI[question.location] ?? '📍';

  const handleShare = async () => {
    const url = `${window.location.origin}/q/${question.id}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for browsers that block clipboard without interaction
      const el = document.createElement('input');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative z-30 shrink-0 px-5 pt-3 pb-3 overflow-hidden animate-page-in">
      {/* Per-category colour wash */}
      <div className={`pointer-events-none absolute inset-0 bg-linear-to-b ${meta.from} ${meta.to}`} />

      {/* Category + location row */}
      <div className="relative flex items-center justify-center gap-2 mb-2">
        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/8 border border-white/10 text-white/65 text-[11px] font-semibold capitalize tracking-wide">
          {meta.emoji} {question.category}
        </span>
        <span className="text-white/20 text-[10px]">·</span>
        <span className="text-white/35 text-[11px] font-medium capitalize">
          {locEmoji} {question.location}
        </span>
      </div>

      {/* Question text */}
      <h2 className="relative text-white text-xl sm:text-2xl font-black text-center leading-snug tracking-tight max-w-sm mx-auto">
        {question.text}
      </h2>

      {/* Share button */}
      {!hideShare && (
        <div className="relative flex justify-center mt-3">
          <button
            onClick={handleShare}
            className={[
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold',
              'border transition-all duration-200 active:scale-95',
              copied
                ? 'bg-emerald-500/20 border-emerald-400/30 text-emerald-300'
                : 'bg-white/6 border-white/10 text-white/40 hover:text-white/65 hover:bg-white/10',
            ].join(' ')}
          >
            {copied ? (
              <>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Link copied!
              </>
            ) : (
              <>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden>
                  <circle cx="9.5" cy="2.5" r="1.5" stroke="currentColor" strokeWidth="1.4"/>
                  <circle cx="9.5" cy="9.5" r="1.5" stroke="currentColor" strokeWidth="1.4"/>
                  <circle cx="2.5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.4"/>
                  <path d="M8 3.2L4 5.3M8 8.8L4 6.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                Share
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
