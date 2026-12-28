// "link" projects have a live demo. "download" projects ship as a
// downloadable executable (Python/CV projects with no web deployment) and
// should render a Download affordance instead of a Live Demo link.

export const gamesProjects = [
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
    slug: "goti-yudh",
    title: "Goti Yudh — 3D Village Board Game",
    description:
      "A realistic-stylized 3D Indian village (Chaupal) strategy board game built with React 19, Three.js, and React Three Fiber. Features a handcrafted wooden & brass-inlaid 21-point board, 18 glossy Red & Blue gotis with parabolic jump animations and capture particles, Local 2-Player, vs Computer (Easy, Medium, Hard Minimax AI), English/Hinglish rules, procedural Web Audio village ambience, and offline PWA support.",
    tech: ["React 19", "Three.js", "TypeScript", "Tailwind CSS", "Minimax AI", "PWA"],
    type: "link",
    link: "https://gotiyudh.vercel.app/",
    github: "https://github.com/kunalgupta016/gotiyudh",
    architecture: [
      { label: "3D Chaupal", detail: "Three.js & R3F · Procedural wood/mud/charpai textures · Brass lanterns & dust motes" },
      { label: "Game Engine", detail: "Pure TypeScript rules · Exact 21-node graph · Optional & multi-capture chains · 13 Vitest specs" },
      { label: "Bot AI", detail: "Easy (random), Medium (heuristic), Hard (Depth-4 Alpha-Beta Minimax)" },
      { label: "Audio & PWA", detail: "Offline Web Audio bansuri/tanpura & SFX · Workbox service worker · Also on itch.io" },
    ],
    images: ["/projects/gotiyudh-1.jpg"],
  },
  {
    slug: "gilli-danda",
    title: "Gilli Danda — The Village Legend (3D)",
    description:
      "A real-time 3D Indian village Gilli Danda game built with Three.js, Rapier 3D physics, and React 19. Features a 10-level Village Campaign with wind physics, patrolling fielders, breakable clay matkas, pond hazards, Roof & Charpai trick-bounces, Easy/Medium/Hard AI opponents, Local 2-Player, Traditional Kutti-Danda rules, procedural Web Audio SFX, and offline PWA support (also published on itch.io).",
    tech: ["React 19", "Three.js", "Rapier 3D", "TypeScript", "Tailwind CSS", "PWA"],
    type: "link",
    link: "https://gillidanda.vercel.app/",
    github: "https://github.com/kunalgupta016/gilli_danda",
    architecture: [
      { label: "3D Village", detail: "Three.js · Kachche ghar, neem & banyan trees, bullock cart, charpais, goats & cheering kids" },
      { label: "Rapier Physics", detail: "Rapier 3D WASM · Tapered gilli spin, air drag, wind drift, bounces & Danda-length scoring" },
      { label: "Game Modes", detail: "10-Level Campaign · Easy/Medium/Hard AI · Local 2P · Traditional Kutti-Danda · Endless" },
      { label: "Audio & PWA", detail: "Procedural Web Audio dholak/wood/village SFX · Offline service worker · Also on itch.io" },
    ],
    images: ["/projects/gilli-danda-1.png"],
  },
  {
    slug: "swing-rush",
    title: "Swing Rush — Physics Grappling Arcade",
    description:
      "A high-speed 2D physics grappling arcade game built with TypeScript, HTML5 Canvas, and Vite. Features 12 handcrafted levels across 4 biomes (Misty Foothills, Canyon Canopy, Himalayan Mist, Temple Peak) plus Endless mode, moving/boost grapple anchors, laser/orb/barrier hazards, unlockable kinetic skins & upgrades, 4 procedural WebAudio soundscapes, and CrazyGames SDK v3 integration.",
    tech: ["TypeScript", "HTML5 Canvas", "Vite", "WebAudio", "CrazyGames SDK"],
    type: "link",
    link: "/games/swing-rush/index.html",
    github: "https://github.com/kunalgupta016/v2Portfolio/tree/main/games/swing-rush",
    architecture: [
      { label: "Grappling Physics", detail: "Custom 2D pendulum & momentum physics · Boost & moving anchors · Ghost replay" },
      { label: "12 Levels + Endless", detail: "4 biomes (Misty Foothills to Temple Peak) · Par-time stars · Procedural endless runs" },
      { label: "Skins & Upgrades", detail: "Unlockable kinetic cores (Vayu, Agni, Maya, Prana, Rudra, Himavat, Vajra) & shop" },
      { label: "Audio & SDK", detail: "4 procedural WebAudio themes (Himalayan, Jungle, Zen, Synth) · CrazyGames SDK v3" },
    ],
    images: [
      "/projects/swing-rush-1.jpg",
      "/projects/swing-rush-2.jpg",
      "/projects/swing-rush-3.jpg",
    ],
  },
  {
    slug: "bharat-blade",
    title: "Bharat Blade: Kashmir — Snowy Vale",
    description:
      "A Dead Cells-inspired 2D roguelite action-platformer set in Snowy Kashmir (Phase I of a Kashmir-to-Kanyakumari journey). Features a Three.js 3D Himalayan mountain & particle backdrop, a 5-chapter Three.js 3D Chronicle Book intro, 10 distinct Kashmir stages with unique traversal paths, Swordigo-inspired enemies with leap-pounce, triple-spread & shockwave attacks, 3-life Prana system, procedural WebAudio Santoor/Tabla ambience, and CrazyGames SDK v3 integration.",
    tech: ["Phaser 3", "Three.js", "TypeScript", "Vite", "WebAudio", "CrazyGames SDK"],
    type: "link",
    link: "/games/bharat-blade/index.html",
    github: "https://github.com/kunalgupta016/v2Portfolio/tree/main/games/bharat-blade",
    architecture: [
      { label: "Hybrid 2D + 3D", detail: "Phaser 3 Arcade Physics layered over a real-time Three.js 3D mountain, eclipse & snow backdrop" },
      { label: "Combat & Feel", detail: "Delta-timed coyote time, jump buffer, dodge-roll i-frames, 3-hit Khanda combo, Chakram & hitstop" },
      { label: "10 Kashmir Stages", detail: "Unique level architectures, Gatekeeper mini-bosses, 3-life Prana system & Mahabali Shishira boss" },
      { label: "3D Story & Audio", detail: "Three.js curved 3D Chronicle Book (5 illustrated chapters) · Procedural Santoor/Tabla WebAudio" },
    ],
    images: [
      "/projects/bharat-blade-1.png",
      "/projects/bharat-blade-2.png",
      "/projects/bharat-blade-3.png",
      "/projects/bharat-blade-4.png",
    ],
  },
];

export const webApps = [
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
