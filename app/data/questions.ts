export interface Option {
  id: string;
  text: string;
  gradient: string;
  votes: number; // percentage (0–100), mocked
}

export interface Question {
  id: number;
  question: string;
  options: [Option, Option];
}

export const questions: Question[] = [
  {
    id: 1,
    question: "Best weekend plan?",
    options: [
      {
        id: "a",
        text: "Goa 🌴",
        gradient: "from-purple-500 to-pink-500",
        votes: 68,
      },
      {
        id: "b",
        text: "Coorg 🌄",
        gradient: "from-green-400 to-blue-500",
        votes: 32,
      },
    ],
  },
  {
    id: 2,
    question: "Morning ritual?",
    options: [
      {
        id: "a",
        text: "Coffee ☕",
        gradient: "from-amber-400 to-orange-500",
        votes: 72,
      },
      {
        id: "b",
        text: "Tea 🍵",
        gradient: "from-teal-400 to-emerald-500",
        votes: 28,
      },
    ],
  },
  {
    id: 3,
    question: "Dream vacation?",
    options: [
      {
        id: "a",
        text: "Mountains 🏔️",
        gradient: "from-blue-500 to-indigo-600",
        votes: 45,
      },
      {
        id: "b",
        text: "Beach 🏖️",
        gradient: "from-yellow-400 to-orange-400",
        votes: 55,
      },
    ],
  },
  {
    id: 4,
    question: "Preferred transport?",
    options: [
      {
        id: "a",
        text: "Flight ✈️",
        gradient: "from-sky-400 to-cyan-500",
        votes: 61,
      },
      {
        id: "b",
        text: "Road trip 🚗",
        gradient: "from-rose-400 to-red-500",
        votes: 39,
      },
    ],
  },
  {
    id: 5,
    question: "Binge or sleep?",
    options: [
      {
        id: "a",
        text: "One more ep 📺",
        gradient: "from-violet-500 to-fuchsia-500",
        votes: 77,
      },
      {
        id: "b",
        text: "Early to bed 😴",
        gradient: "from-slate-400 to-gray-600",
        votes: 23,
      },
    ],
  },
];
