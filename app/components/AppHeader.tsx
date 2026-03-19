'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  {
    href: '/',
    label: 'Vote',
    activeClass:
      'bg-linear-to-r from-violet-500 to-indigo-500 text-white shadow-[0_2px_12px_rgba(139,92,246,0.45)]',
    isActive: (pathname: string) =>
      pathname === '/' || pathname.startsWith('/q/'),
  },
  {
    href: '/trending',
    label: 'Trending',
    activeClass:
      'bg-linear-to-r from-orange-500 to-pink-500 text-white shadow-[0_2px_12px_rgba(249,115,22,0.45)]',
    isActive: (pathname: string) => pathname.startsWith('/trending'),
  },
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="shrink-0 h-[52px] border-b border-white/6 bg-gray-950 z-50">
      <div className="h-full flex items-center justify-between px-5">
        <Link href="/">
          <div className="flex items-center gap-2.5">
            {/* Mark: two opposing wedges symbolising "pick a side" */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              className="shrink-0"
            >
              <rect width="20" height="20" rx="6" fill="url(#logo-grad)" />
              <path
                d="M6 5L10 10L6 15"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 5L15 10L11 15"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.55"
              />
              <defs>
                <linearGradient
                  id="logo-grad"
                  x1="0"
                  y1="0"
                  x2="20"
                  y2="20"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#a78bfa" />
                  <stop offset="1" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <span className="text-white font-black text-base tracking-tight">
              picksy
            </span>
          </div>
        </Link>

        {/* Pill tab switcher */}
        <nav className="flex items-center bg-white/6 rounded-full p-[3px]">
          {TABS.map(({ href, label, activeClass, isActive }) => {
            const active = isActive(pathname);
            return (
              <Link
                key={href}
                href={href}
                className={[
                  'px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-200 select-none',
                  active ? activeClass : 'text-white/40 hover:text-white/65',
                ].join(' ')}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
