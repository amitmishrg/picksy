# Picksy — Pick a Side

> A fast, opinionated voting app where every question is a two-choice showdown.

---

## What is Picksy?

Picksy is a **social voting app** built around one simple idea: every question has exactly two sides, and you have to pick one.

Think *Would You Rather* meets a live pulse poll. You swipe or tap to vote, instantly see how the world split, and move on to the next question. No accounts, no friction — just opinions.

---

## Why we built it

Most social platforms bury polls inside feeds. They're afterthoughts. Picksy puts the vote front and center:

- **To settle everyday debates** — Coffee vs Tea, Tabs vs Spaces, iOS vs Android
- **To surface real-time opinion splits** — see whether you're in the majority or the 🔥 minority
- **To discover what's trending** — questions gaining votes fast float to the top with a Hacker News-style age-decay score
- **To make opinions shareable** — every question gets its own URL so you can drop it in a chat and watch the votes roll in

---

## Features

### Vote
- Tap or swipe left/right to pick between two options
- **Optimistic UI** — results appear instantly before the server confirms
- **Personalised feed** — questions you've already answered are filtered out server-side using an anonymous voter UUID stored in localStorage
- **Seeded shuffle** — each session sees questions in a unique randomised order, consistent across paginated loads
- **Filters** — slice by category (Fun, Food, Movies, Sports, Travel, Tech, Lifestyle), location, and time window
- **Pagination** — loads 10 questions at a time; next batch prefetches as you approach the end

### Results overlay
- Animated split bar showing the live vote split with smooth spring transitions
- Tells you if you're with the majority or in the minority
- Glass-morphism design with gradient tint from the opposing option

### Trending
- Separate page ranking questions by a **Hacker News-style score**: `activity / (ageHours + 2)^1.8`
- Recent votes are weighted 3× heavier than overall total — burst activity rockets a question up
- Configurable time windows: 1h · 6h · 24h · 7d
- Infinite scroll with in-viewport-triggered loading
- Filter by category and location, shareable via URL query params

### Shareable links
- Every question has a dedicated page at `/q/[id]`
- One-tap "Share" button copies the link to clipboard
- Server-side Open Graph metadata so shared links render rich previews on WhatsApp, Twitter, iMessage, etc.

### Anti-duplicate voting
- Anonymous UUID generated in `localStorage` on first visit
- Database-level `UNIQUE(questionId, voterId)` constraint — duplicate votes are rejected at the DB, not just client-side
- No login required

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL via [Neon](https://neon.tech) (serverless) |
| ORM | Prisma 7 |
| Server state | `@tanstack/react-query` (infinite queries, optimistic updates) |
| Styling | Tailwind CSS v4 |
| Font | Geist (Vercel) |

---

## Data model

```
Question  ─┬─< Option  ─< Vote
            └─< Vote
```

- **Question** — the prompt text, category, location, timestamp
- **Option** — two per question, each with a gradient colour for the split bar
- **Vote** — one row per vote, with optional `voterId` (anonymous UUID) and a `UNIQUE(questionId, voterId)` guard

---

## Project structure

```
app/
├── features/
│   ├── vote/           # Vote feed — components, hooks, context
│   └── trending/       # Trending list — components, hooks
├── q/[id]/             # Shareable single-question page
├── trending/           # Trending page route
├── api/
│   ├── questions/      # GET list + GET :id
│   ├── vote/           # POST vote
│   └── trending/       # GET trending with scoring
├── components/         # AppHeader
└── types.ts            # Shared TypeScript types
lib/
├── db.ts               # Prisma client singleton
├── utils.ts            # Vote stats, trending score, DB helpers
├── apiClient.ts        # Client-side fetch wrappers
└── useVoterId.ts       # Anonymous voter UUID hook
prisma/
├── schema.prisma
└── seed.ts             # 200 seed questions across 7 categories
```

---

## Getting started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Add your Neon DATABASE_URL to .env

# Push the schema and seed the database
npx prisma db push
npx prisma db seed

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string (pooled) |
| `DIRECT_URL` | Direct (non-pooled) connection for migrations |
