// "link" projects have a live demo. "download" projects ship as a
// downloadable executable (Python/CV projects with no web deployment) and
// should render a Download affordance instead of a Live Demo link.

export const webApps = [
  {
    slug: "kunalcards",
    title: "KunalCards — 3D Tabletop Multiplayer",
    description:
      "A 3D tabletop color-matching card game built with Three.js and React 19. Features seated human 3D avatars with skeletal & facial reactions, 4 selectable 3D lounge environments, +4 bluff challenges, Solo AI, Pass & Play, real-time WebSocket rooms on Cloudflare Durable Objects, WebRTC voice chat, and an unlockable coin shop.",
    tech: ["React 19", "Three.js", "TypeScript", "Cloudflare Durable Objects", "WebSockets", "WebRTC", "PWA"],
    type: "link",
    link: "https://kunaluno.vercel.app/",
    github: "https://github.com/kunalgupta016/uno-complete",
    caseStudy: true,
    architecture: [
      { label: "3D Tabletop", detail: "Three.js · Draco GLB seated avatars · 512px HD card textures · 4 3D rooms" },
      { label: "Shared Rules Engine", detail: "TypeScript monorepo (@uno/shared) · +4 Challenge · 7-0 swaps · 18 Vitest specs" },
      { label: "Edge Multiplayer", detail: "Cloudflare Workers + SQLite Durable Objects · WebSocket Hibernation · Alarms" },
      { label: "Voice & PWA", detail: "WebRTC peer-to-peer audio (STUN/TURN) · Workbox offline GLB/WASM caching" },
    ],
    images: [
      "/projects/kunalcards-1.jpg",
      "/projects/kunalcards-2.jpg",
      "/projects/kunalcards-3.jpg",
    ],
  },
  {
    slug: "music-adda",
    title: "Music Adda",
    description:
      "A real-time synchronized YouTube & study-room platform. Features NTP-style clock-offset sync, in-app YouTube search & 50-track playlist imports, genre-based recommendations & Auto-DJ, public room discovery with optional PINs, study rooms with GridFS PDFs + Pomodoro + Web Audio focus soundscapes, and rich chat with GIPHY & animated WhatsApp sticker pasting.",
    tech: ["React 19", "Vite", "Express", "Socket.io", "Redis", "MongoDB", "YouTube & GIPHY APIs"],
    type: "link",
    link: "https://kunalmusic.vercel.app/",
    github: "https://github.com/kunalgupta016/MusicAdda",
    caseStudy: true,
    architecture: [
      { label: "Room clients", detail: "React 19 · YouTube IFrame API · Web Audio API · Lo-Fi Dark Mode" },
      { label: "Live sync & chat", detail: "Socket.io · NTP ping-sync · Stickers, GIPHY & WebP paste" },
      { label: "Room server", detail: "Express · Helmet & rate limiting · Optional Redis Pub/Sub" },
      { label: "Persistence & APIs", detail: "MongoDB & GridFS (2-min TTL) · YouTube v3 & GIPHY cache" },
    ],
    images: [
      "/projects/music-adda-1.png",
      "/projects/music-adda-2.png",
      "/projects/music-adda-3.png",
      "/projects/music-adda-4.png",
      "/projects/music-adda-5.png",
      "/projects/music-adda-6.png",
    ],
  },
  {
    slug: "ai-resume-builder",
    title: "AI Resume Builder",
    description:
      "An intelligent resume builder that helps users craft professional resumes with AI-powered suggestions and formatting.",
    tech: ["React", "Node.js", "AI/ML"],
    type: "link",
    link: "https://cv-boost.vercel.app/",
    images: [
      "/projects/ai-resume-builder-1.png",
      "/projects/ai-resume-builder-2.png",
    ],
  },
  {
    slug: "vivamind",
    title: "Viva Mind — Resume & Interview Studio",
    description:
      "An editorial-grade career studio for hybrid ATS resume diagnostics, JD keyword matching, bullet rewriting, and resume-aware mock interviews. Features Groq Whisper voice answers, SSE streaming feedback, version diffs, and shareable critique links.",
    tech: ["React 19", "Framer Motion", "Express.js", "MongoDB", "Groq & Gemini"],
    type: "link",
    link: "https://viva-mind-ai.vercel.app/",
    github: "https://github.com/kunalgupta016/ai-resume",
    caseStudy: true,
    architecture: [
      { label: "Editorial UI", detail: "React 19 · Vite · Framer Motion · Code-split routes" },
      { label: "Hardened API", detail: "Express · Helmet · Rate limiting · SSE streaming" },
      { label: "Hybrid AI & Speech", detail: "Groq LLM & Whisper + Gemini fallback · ATS scorer" },
      { label: "Persistence", detail: "MongoDB · Indexed archive · JD match · Share tokens" },
    ],
    images: ["/projects/vivamind-1.png", "/projects/vivamind-2.png","/projects/vivamind-3.png","/projects/vivamind-4.png","/projects/vivamind-5.png"],
  },
  {
    slug: "multiplayer-sudoku",
    title: "Multiplayer Sudoku",
    description:
      "A browser-based Sudoku app playable together with friends in real time.",
    tech: ["React", "Socket.io", "Node.js"],
    type: "link",
    link: "https://sudokubykunal.vercel.app/",
    images: [
      "/projects/multiplayer-sudoku-1.png",
      "/projects/multiplayer-sudoku-2.png",
      "/projects/multiplayer-sudoku-3.png",
    ],
  },
];

export const cvProjects = [
  {
    slug: "fruit-ninja-hand",
    title: "Fruit Ninja (Hand-Tracking)",
    description:
      "A Python recreation of Fruit Ninja controlled entirely by hand gestures: the webcam opens, detects your hand, and you slice falling fruits (avoiding bombs) with easy/medium/hard difficulty levels.",
    tech: ["Python", "OpenCV", "MediaPipe", "Computer Vision"],
    type: "download",
    downloadUrl:
      "https://github.com/kunalgupta016/v2Portfolio/releases/download/v1.0.0/FruitNinja_Hand.exe",
    fileName: "FruitNinja_Hand.exe",
    fileSizeMB: 133,
    os: "Windows",
    images: ["/projects/fruit-ninja-1.png", "/projects/fruit-ninja-2.png"],
  },
  {
    slug: "archery-hand-tracking",
    title: "Hand-Tracking Archery Game",
    description:
      "A hand-gesture-controlled archery game: webcam-based hand tracking drives aiming and shooting mechanics in real time.",
    tech: ["Python", "OpenCV", "MediaPipe", "Computer Vision"],
    type: "download",
    downloadUrl:
      "https://github.com/kunalgupta016/v2Portfolio/releases/download/v1.0.0/archery_game.exe",
    fileName: "archery_game.exe",
    fileSizeMB: 162,
    os: "Windows",
  },
];
