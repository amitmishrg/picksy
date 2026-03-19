type QuestionEntry = {
  text: string;
  category: string;
  location: string;
  options: [{ text: string; gradient: string }, { text: string; gradient: string }];
  voteSplit: [number, number];
};

const categories = ["fun", "food", "movies", "sports", "travel", "tech", "lifestyle"];
const locations = ["global", "india", "bangalore"];

const gradients = [
  "from-purple-500 to-pink-500",
  "from-green-400 to-blue-500",
  "from-yellow-400 to-red-500",
  "from-indigo-500 to-purple-500",
  "from-pink-500 to-orange-400",
  "from-teal-400 to-cyan-500",
  "from-orange-400 to-red-500",
  "from-blue-500 to-indigo-600",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-rose-400 to-red-500",
  "from-sky-400 to-cyan-500",
  "from-violet-500 to-fuchsia-500",
  "from-lime-400 to-green-500",
  "from-cyan-400 to-blue-500",
  "from-fuchsia-500 to-purple-600",
  "from-yellow-300 to-orange-400",
  "from-red-400 to-orange-400",
  "from-blue-400 to-purple-500",
  "from-green-500 to-emerald-600",
];

const questionTemplates = [
  (a: string, b: string) => `${a} or ${b}?`,
  (a: string, b: string) => `${a} vs ${b} — pick one!`,
  (a: string, b: string) => `Which do you prefer — ${a} or ${b}?`,
  (a: string, b: string) => `You had to choose: ${a} or ${b}?`,
  (a: string, b: string) => `Team ${a} or Team ${b}?`,
  (a: string, b: string) => `Settle it: ${a} or ${b}?`,
  (a: string, b: string) => `${a} fan or ${b} fan?`,
  (a: string, b: string) => `Pick one forever: ${a} or ${b}?`,
];

type Pair = {
  a: string;
  b: string;
  category: string;
  location: string;
};

const pairs: Pair[] = [
  // ── food ──────────────────────────────────────────────────────────────────
  { a: "Pizza 🍕", b: "Burger 🍔", category: "food", location: "global" },
  { a: "Tea 🍵", b: "Coffee ☕", category: "food", location: "india" },
  { a: "Biryani 🍛", b: "Pulao 🍚", category: "food", location: "india" },
  { a: "Dosa 🫓", b: "Idli 🍥", category: "food", location: "india" },
  { a: "Pani puri 🫧", b: "Bhel puri", category: "food", location: "india" },
  { a: "Butter chicken 🍗", b: "Dal makhani 🫘", category: "food", location: "india" },
  { a: "Masala chai ☕", b: "Filter coffee ☕", category: "food", location: "india" },
  { a: "Noodles 🍜", b: "Rice 🍚", category: "food", location: "global" },
  { a: "Chocolate 🍫", b: "Vanilla 🍦", category: "food", location: "global" },
  { a: "Coke 🥤", b: "Pepsi 🥤", category: "food", location: "global" },
  { a: "Street food 🛺", b: "Fine dining 🕯️", category: "food", location: "global" },
  { a: "Spicy 🌶️", b: "Mild", category: "food", location: "global" },
  { a: "Maggi 🍜", b: "Bread toast 🍞", category: "food", location: "india" },
  { a: "Paratha 🫓", b: "Poha 🥣", category: "food", location: "india" },
  { a: "Paneer 🧀", b: "Chicken 🍗", category: "food", location: "india" },
  { a: "South Indian 🥘", b: "North Indian 🫕", category: "food", location: "india" },
  { a: "Pav bhaji 🍛", b: "Chole bhature 🍽️", category: "food", location: "india" },
  { a: "Mango 🥭", b: "Watermelon 🍉", category: "food", location: "india" },
  { a: "Rasgulla 🍬", b: "Gulab jamun 🍮", category: "food", location: "india" },
  { a: "Ice cream 🍦", b: "Cake 🎂", category: "food", location: "global" },
  { a: "Cold brew ☕", b: "Hot espresso ☕", category: "food", location: "global" },
  { a: "Butter naan 🫓", b: "Tandoori roti 🫓", category: "food", location: "india" },
  { a: "Samosa 🥟", b: "Vada pav 🍔", category: "food", location: "india" },
  { a: "Masala dosa 🫓", b: "Rava dosa 🫓", category: "food", location: "bangalore" },
  { a: "CTR breakfast 🍽️", b: "Brahmin's idli 🍥", category: "food", location: "bangalore" },
  { a: "Home-cooked 🏠", b: "Restaurant 🍽️", category: "food", location: "global" },
  { a: "Sushi 🍱", b: "Tacos 🌮", category: "food", location: "global" },
  { a: "Wine 🍷", b: "Beer 🍺", category: "food", location: "global" },
  { a: "Whiskey 🥃", b: "Rum 🥃", category: "food", location: "global" },
  { a: "Zomato 🛵", b: "Swiggy 🛵", category: "food", location: "india" },

  // ── lifestyle ─────────────────────────────────────────────────────────────
  { a: "Night owl 🦉", b: "Early bird 🐦", category: "lifestyle", location: "global" },
  { a: "Work from home 🏠", b: "Office work 🏢", category: "lifestyle", location: "global" },
  { a: "Introvert 🤫", b: "Extrovert 🎉", category: "lifestyle", location: "global" },
  { a: "Gym 💪", b: "Running 🏃", category: "lifestyle", location: "global" },
  { a: "Books 📚", b: "Podcasts 🎧", category: "lifestyle", location: "global" },
  { a: "Dogs 🐕", b: "Cats 🐈", category: "lifestyle", location: "global" },
  { a: "Minimalist 🪨", b: "Maximalist 🎨", category: "lifestyle", location: "global" },
  { a: "Morning shower 🚿", b: "Night shower 🛁", category: "lifestyle", location: "global" },
  { a: "Plan ahead 📅", b: "Spontaneous 🎲", category: "lifestyle", location: "global" },
  { a: "Cook at home 🍳", b: "Order in 📦", category: "lifestyle", location: "global" },
  { a: "Spend 💸", b: "Save 💰", category: "lifestyle", location: "global" },
  { a: "Startup 🚀", b: "MNC 🏦", category: "lifestyle", location: "india" },
  { a: "City life 🌆", b: "Nature escape 🌲", category: "lifestyle", location: "global" },
  { a: "One close friend 🤝", b: "Large social circle 🎊", category: "lifestyle", location: "global" },
  { a: "Meditation 🧘", b: "Workout 💪", category: "lifestyle", location: "global" },
  { a: "Plant parent 🌿", b: "Pet parent 🐾", category: "lifestyle", location: "global" },
  { a: "JOMO 😌", b: "FOMO 😬", category: "lifestyle", location: "global" },
  { a: "Phone on silent 🔕", b: "Always reachable 📲", category: "lifestyle", location: "global" },
  { a: "Small town 🏘️", b: "Big city 🌇", category: "lifestyle", location: "india" },
  { a: "Wired headphones 🎧", b: "Wireless headphones 🎵", category: "lifestyle", location: "global" },
  { a: "Desk setup 🖥️", b: "Couch working 🛋️", category: "lifestyle", location: "global" },
  { a: "Salary job 💼", b: "Freelance 💻", category: "lifestyle", location: "global" },
  { a: "Journaling ✍️", b: "Voice memo 🎙️", category: "lifestyle", location: "global" },
  { a: "Sunday lie-in 😴", b: "Sunday hustle ⚡", category: "lifestyle", location: "global" },
  { a: "Naps 😴", b: "More coffee ☕", category: "lifestyle", location: "global" },
  { a: "Texting 💬", b: "Calling 📞", category: "lifestyle", location: "global" },
  { a: "Emojis at work 😄", b: "Keep it formal 🤵", category: "lifestyle", location: "global" },
  { a: "Board games 🎲", b: "Video games 🎮", category: "lifestyle", location: "global" },

  // ── tech ──────────────────────────────────────────────────────────────────
  { a: "iPhone 📱", b: "Android 🤖", category: "tech", location: "global" },
  { a: "Mac 💻", b: "Windows 🪟", category: "tech", location: "global" },
  { a: "Frontend 💅", b: "Backend ⚙️", category: "tech", location: "global" },
  { a: "VS Code 📝", b: "Vim 🖥️", category: "tech", location: "global" },
  { a: "Light mode ☀️", b: "Dark mode 🌙", category: "tech", location: "global" },
  { a: "Tabs 📋", b: "Spaces ⬜", category: "tech", location: "global" },
  { a: "React ⚛️", b: "Vue 💚", category: "tech", location: "global" },
  { a: "ChatGPT 🤖", b: "Gemini ✨", category: "tech", location: "global" },
  { a: "Instagram 📸", b: "YouTube ▶️", category: "tech", location: "global" },
  { a: "Notion 📓", b: "Obsidian 🔮", category: "tech", location: "global" },
  { a: "Gmail 📧", b: "Outlook 📨", category: "tech", location: "global" },
  { a: "Slack 💬", b: "Teams 📊", category: "tech", location: "global" },
  { a: "AWS ☁️", b: "GCP ☁️", category: "tech", location: "global" },
  { a: "Python 🐍", b: "JavaScript 🟨", category: "tech", location: "global" },
  { a: "TypeScript 🔷", b: "JavaScript 🟨", category: "tech", location: "global" },
  { a: "Figma 🎨", b: "Sketch ✏️", category: "tech", location: "global" },
  { a: "Spotify 🎵", b: "Apple Music 🍎", category: "tech", location: "global" },
  { a: "Netflix 🎬", b: "YouTube ▶️", category: "tech", location: "global" },
  { a: "Twitter/X 🐦", b: "LinkedIn 💼", category: "tech", location: "global" },
  { a: "Reddit 🤖", b: "Quora ❓", category: "tech", location: "global" },
  { a: "GitHub 🐙", b: "GitLab 🦊", category: "tech", location: "global" },
  { a: "Zoom 📹", b: "Google Meet 📞", category: "tech", location: "global" },
  { a: "WhatsApp 💬", b: "Telegram ✈️", category: "tech", location: "india" },
  { a: "Google Photos 📸", b: "iCloud 🍎", category: "tech", location: "global" },
  { a: "Ola 🚕", b: "Uber 🚗", category: "tech", location: "india" },
  { a: "Paytm 💳", b: "GPay 💚", category: "tech", location: "india" },

  // ── travel ────────────────────────────────────────────────────────────────
  { a: "Goa 🌴", b: "Manali 🏔️", category: "travel", location: "india" },
  { a: "Road trip 🚗", b: "Flight ✈️", category: "travel", location: "global" },
  { a: "Hotels 🏨", b: "Homestays 🏡", category: "travel", location: "global" },
  { a: "Backpacking 🎒", b: "Luxury travel 💎", category: "travel", location: "global" },
  { a: "Solo travel 🧍", b: "Group travel 👨‍👩‍👧", category: "travel", location: "global" },
  { a: "Himalayas 🏔️", b: "Kerala backwaters 🌴", category: "travel", location: "india" },
  { a: "Rajasthan 🏰", b: "Goa 🏖️", category: "travel", location: "india" },
  { a: "Budget travel 💰", b: "Splurge once 💸", category: "travel", location: "global" },
  { a: "Aisle seat 🪑", b: "Window seat 🪟", category: "travel", location: "global" },
  { a: "Ooty 🌿", b: "Coorg ☕", category: "travel", location: "bangalore" },
  { a: "Pondicherry 🌊", b: "Gokarna 🏖️", category: "travel", location: "bangalore" },
  { a: "Jammu & Kashmir 🏔️", b: "Ladakh 🌄", category: "travel", location: "india" },
  { a: "Maldives 🌊", b: "Switzerland 🏔️", category: "travel", location: "global" },
  { a: "Tourist spots 🗺️", b: "Off the beaten path 🧭", category: "travel", location: "global" },
  { a: "Beach holiday 🏖️", b: "Mountain trek 🧗", category: "travel", location: "global" },
  { a: "Europe 🌍", b: "Southeast Asia 🌏", category: "travel", location: "global" },
  { a: "Hampi 🏛️", b: "Mysore 🏰", category: "travel", location: "bangalore" },
  { a: "Chikmagalur ☕", b: "Kodaikanal 🌸", category: "travel", location: "bangalore" },
  { a: "Leh-Ladakh 🏔️", b: "Spiti Valley 🌌", category: "travel", location: "india" },
  { a: "Varanasi 🛕", b: "Rishikesh 🧘", category: "travel", location: "india" },

  // ── sports ────────────────────────────────────────────────────────────────
  { a: "Cricket 🏏", b: "Football ⚽", category: "sports", location: "india" },
  { a: "CSK 💛", b: "RCB 🔴", category: "sports", location: "india" },
  { a: "Virat Kohli 🏏", b: "Rohit Sharma 🏏", category: "sports", location: "india" },
  { a: "MS Dhoni 🧢", b: "Sachin Tendulkar 🏏", category: "sports", location: "india" },
  { a: "Tennis 🎾", b: "Badminton 🏸", category: "sports", location: "global" },
  { a: "Cycling 🚴", b: "Swimming 🏊", category: "sports", location: "global" },
  { a: "FIFA ⚽", b: "NBA 🏀", category: "sports", location: "global" },
  { a: "Test cricket 🏏", b: "T20 cricket 🏏", category: "sports", location: "india" },
  { a: "Morning workout 🌅", b: "Evening workout 🌆", category: "sports", location: "global" },
  { a: "Running 🏃", b: "Walking 🚶", category: "sports", location: "global" },
  { a: "Messi 🐐", b: "Ronaldo 🐐", category: "sports", location: "global" },
  { a: "Formula 1 🏎️", b: "MotoGP 🏍️", category: "sports", location: "global" },
  { a: "Yoga 🧘", b: "Gym 💪", category: "sports", location: "global" },
  { a: "KKR 💜", b: "MI 🔵", category: "sports", location: "india" },
  { a: "IPL 🏏", b: "PKL 🤼", category: "sports", location: "india" },

  // ── movies / entertainment ────────────────────────────────────────────────
  { a: "Netflix 🎬", b: "Hotstar 🌟", category: "movies", location: "india" },
  { a: "Bollywood 🎭", b: "Hollywood 🎬", category: "movies", location: "india" },
  { a: "Comedy 😂", b: "Thriller 😱", category: "movies", location: "global" },
  { a: "Theatre 🍿", b: "OTT at home 📺", category: "movies", location: "global" },
  { a: "Anime 🎌", b: "K-drama 🇰🇷", category: "movies", location: "global" },
  { a: "Horror 😱", b: "Romance 💕", category: "movies", location: "global" },
  { a: "Marvel ⚡", b: "DC 🦇", category: "movies", location: "global" },
  { a: "Old classics 🎞️", b: "New releases 🎬", category: "movies", location: "global" },
  { a: "Hindi movies 🎭", b: "South Indian movies 🎬", category: "movies", location: "india" },
  { a: "Web series 📺", b: "Movies 🎬", category: "movies", location: "global" },
  { a: "RRR 🔥", b: "KGF 💛", category: "movies", location: "india" },
  { a: "Reality TV 📺", b: "Documentaries 🎥", category: "movies", location: "global" },
  { a: "Watch alone 🎧", b: "Watch with friends 🍿", category: "movies", location: "global" },
  { a: "Prime Video 🎞️", b: "Apple TV+ 🍎", category: "movies", location: "global" },
  { a: "Sci-fi 🚀", b: "Fantasy 🧙", category: "movies", location: "global" },

  // ── fun / misc ────────────────────────────────────────────────────────────
  { a: "Night out 🌃", b: "Night in 🛋️", category: "fun", location: "global" },
  { a: "Summer ☀️", b: "Winter ❄️", category: "fun", location: "global" },
  { a: "Rain 🌧️", b: "Sunshine ☀️", category: "fun", location: "global" },
  { a: "Nostalgic 🕰️", b: "Future-focused 🚀", category: "fun", location: "global" },
  { a: "Routine 📅", b: "Spontaneous 🎲", category: "fun", location: "global" },
  { a: "Silence 🤫", b: "Background music 🎵", category: "fun", location: "global" },
  { a: "Short trip ✈️", b: "Long vacation 🏖️", category: "fun", location: "global" },
  { a: "Morning person 🌅", b: "Night person 🌙", category: "fun", location: "global" },
  { a: "Slow Sunday 😌", b: "Productive Sunday ⚡", category: "fun", location: "global" },
  { a: "Chill playlist 🎵", b: "Hype playlist 🎧", category: "fun", location: "global" },
  { a: "Gift giver 🎁", b: "Experience giver 🎟️", category: "fun", location: "global" },
  { a: "True crime 🔍", b: "Fantasy stories 🧚", category: "fun", location: "global" },
  { a: "Museum 🏛️", b: "Theme park 🎡", category: "fun", location: "global" },
  { a: "Print 🗞️", b: "Digital 📱", category: "fun", location: "global" },

  // ── india-specific ────────────────────────────────────────────────────────
  { a: "Diwali 🪔", b: "Holi 🎨", category: "fun", location: "india" },
  { a: "Saree 👘", b: "Kurta 👔", category: "lifestyle", location: "india" },
  { a: "Auto 🛺", b: "Metro 🚇", category: "lifestyle", location: "india" },
  { a: "Living in Delhi 🏛️", b: "Living in Mumbai 🌊", category: "lifestyle", location: "india" },
  { a: "Ganga ghats 🕯️", b: "Marine Drive 🌊", category: "travel", location: "india" },
  { a: "UPSC 📚", b: "IIT-JEE 🔬", category: "lifestyle", location: "india" },
  { a: "Cricket fandom 🏏", b: "Bollywood fandom 🎬", category: "fun", location: "india" },
  { a: "Amul 🐄", b: "Nandini 🥛", category: "food", location: "india" },
  { a: "Chai at tapri ☕", b: "Chai at Café ☕", category: "food", location: "india" },
  { a: "Monsoon ☔", b: "Spring 🌸", category: "fun", location: "india" },

  // ── bangalore-specific ────────────────────────────────────────────────────
  { a: "Koramangala 🏙️", b: "Indiranagar 🌆", category: "lifestyle", location: "bangalore" },
  { a: "BMTC 🚌", b: "Ola/Uber 🚗", category: "lifestyle", location: "bangalore" },
  { a: "Namma Metro 🚇", b: "Auto 🛺", category: "lifestyle", location: "bangalore" },
  { a: "Third Wave Coffee ☕", b: "Café Coffee Day ☕", category: "food", location: "bangalore" },
  { a: "MTR dosa 🫓", b: "VB idli 🍥", category: "food", location: "bangalore" },
  { a: "Brigade Road 🛍️", b: "Commercial Street 🛒", category: "fun", location: "bangalore" },
  { a: "Cubbon Park walk 🌳", b: "Lalbagh jog 🏃", category: "lifestyle", location: "bangalore" },
  { a: "Bira 91 🍺", b: "Kingfisher 🍺", category: "food", location: "bangalore" },
  { a: "Whitefield 💼", b: "Electronic City ⚡", category: "lifestyle", location: "bangalore" },
  { a: "Jayanagar 🏡", b: "HSR Layout 🏙️", category: "lifestyle", location: "bangalore" },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickTwo<T>(arr: T[]): [T, T] {
  let i = Math.floor(Math.random() * arr.length);
  let j: number;
  do {
    j = Math.floor(Math.random() * arr.length);
  } while (j === i);
  return [arr[i], arr[j]];
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateQuestions(count = 200): QuestionEntry[] {
  const seen = new Set<string>();
  const results: QuestionEntry[] = [];

  const expanded = shuffle([...pairs, ...pairs, ...pairs]);

  for (const pair of expanded) {
    if (results.length >= count) break;

    const templateFn = randomItem(questionTemplates);
    const text = templateFn(pair.a, pair.b);

    if (seen.has(text)) continue;
    seen.add(text);

    const [gradA, gradB] = pickTwo(gradients);

    results.push({
      text,
      category: pair.category ?? randomItem(categories),
      location: pair.location ?? randomItem(locations),
      options: [
        { text: pair.a, gradient: gradA },
        { text: pair.b, gradient: gradB },
      ],
      voteSplit: [0, 0],
    });
  }

  return shuffle(results).slice(0, count);
}
