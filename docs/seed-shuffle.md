# Seed-Based Shuffle in Picksy

## Why We Shuffle Questions

Without shuffling, every user sees questions in the same fixed order (sorted by database ID).
This means:
- Early questions always get more votes (popularity bias)
- Every session feels identical
- Users who return see the same sequence

A seeded shuffle gives each session a unique, randomised order that is still consistent across paginated API calls.

---

## What is a Seed?

A **seed** is just a number used as the starting point for a deterministic random number generator.

Key property:
> **Same seed → same "random" sequence, every time.**

```
seed 97064 → shuffle order A  (always)
seed 12345 → shuffle order B  (always, different from A)
```

In Picksy, a seed is a random integer between 1 and 1,000,000, generated once per browser session and stored in `sessionStorage`.

```ts
// app/features/vote/hooks/useQuestionsInfinite.ts
const SEED_KEY = 'picksy_session_seed';

function getOrCreateSeed(): number {
  const stored = sessionStorage.getItem(SEED_KEY);
  if (stored) return parseInt(stored, 10);          // reuse existing seed
  const seed = Math.floor(Math.random() * 1_000_000) + 1;
  sessionStorage.setItem(SEED_KEY, String(seed));   // save for this session
  return seed;
}
```

`sessionStorage` resets when the tab is closed, so each new visit gets a fresh shuffle.

---

## What is a PRNG?

A **Pseudo-Random Number Generator (PRNG)** is a math formula that takes a seed and produces a sequence of numbers that *looks* random but is fully deterministic.

JavaScript's built-in `Math.random()` cannot be seeded — you can't control its starting point. So we implement our own PRNG called **Mulberry32**.

---

## Mulberry32

Mulberry32 is a small, fast PRNG that operates on 32-bit integers (hence "32"). It is widely used in JavaScript for seeded randomness because it:

- Fits in ~5 lines of code
- Is extremely fast (pure bit manipulation — no heavy math)
- Produces good quality randomness for non-cryptographic use cases
- Passes standard statistical randomness tests (PractRand)

```ts
// app/api/questions/route.ts
function mulberry32(seed: number) {
  return function () {
    seed |= 0;                                            // coerce to 32-bit int
    seed = (seed + 0x6d2b79f5) | 0;                      // advance the state
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);   // mix bits
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;     // mix more
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;        // normalise to [0, 1)
  };
}
```

Each call to the returned function:
1. Mutates the internal `seed` state
2. Returns a new float between `0` (inclusive) and `1` (exclusive)

### Bit operations used

| Operation | Symbol | Meaning |
|---|---|---|
| Bitwise OR | `\|` | Coerce float to integer |
| Unsigned right shift | `>>>` | Move bits right, fill with 0s |
| XOR | `^` | Flip bits (good for mixing) |
| `Math.imul` | — | 32-bit integer multiply (avoids float precision issues) |

You don't need to understand every line — just know: give it a seed, get a predictable sequence of numbers between 0 and 1.

---

## Fisher-Yates Shuffle

Once we have a PRNG, we use it in the **Fisher-Yates** algorithm to shuffle an array. This is the standard, unbiased way to shuffle.

```ts
function seededShuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);   // create a PRNG with our seed
  const result = [...arr];        // copy so we don't mutate the original

  // Walk backwards through the array
  for (let i = result.length - 1; i > 0; i--) {
    // Pick a random index from 0..i
    const j = Math.floor(rng() * (i + 1));
    // Swap elements at i and j
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}
```

### Why Fisher-Yates?

A naive shuffle (`sort(() => Math.random() - 0.5)`) is biased — some permutations appear more often than others. Fisher-Yates guarantees every permutation is equally likely.

---

## How It All Fits Together

```
Browser (first visit)
  └─ getOrCreateSeed()  →  generates seed = 97064, saves to sessionStorage

Page 1 request
  └─ GET /api/questions?skip=0&take=10&seed=97064
       └─ fetch all 200 questions from DB
       └─ seededShuffle(questions, 97064)  →  shuffled order [Q45, Q12, Q178, ...]
       └─ slice [0..10]  →  return first 10

Page 2 request
  └─ GET /api/questions?skip=10&take=10&seed=97064
       └─ fetch all 200 questions from DB
       └─ seededShuffle(questions, 97064)  →  same shuffled order [Q45, Q12, Q178, ...]
       └─ slice [10..20]  →  return next 10 (no duplicates, no gaps)

Browser (new tab / next day)
  └─ getOrCreateSeed()  →  generates seed = 43201 (fresh shuffle)
```

---

## Alternatives Considered

| Approach | Problem |
|---|---|
| Fixed DB order (`ORDER BY id`) | Same order for everyone, biases vote counts |
| `Math.random()` per request | Different order each request → duplicates across pages |
| Client-side shuffle | Requires fetching all questions upfront (expensive) |
| User ID as seed | No auth in this app |
| Timestamp as seed | Millisecond timestamps vary → inconsistent within same page load |

**Verdict**: Random seed per session, stored in `sessionStorage`, shuffled server-side is the right balance of simplicity and correctness for Picksy.

---

## Related Files

| File | Role |
|---|---|
| `app/features/vote/hooks/useQuestionsInfinite.ts` | Generates/reads seed, passes it to every fetch |
| `app/features/vote/hooks/useVote.ts` | Reads same seed to keep query cache key consistent |
| `app/api/questions/route.ts` | Runs `mulberry32` + `seededShuffle` + `slice` on the server |
| `lib/useVoterId.ts` | Companion to seed — anonymous voter identity via `localStorage` |
