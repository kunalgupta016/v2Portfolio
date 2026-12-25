---
summary: "A 3D tabletop color-matching card game with Three.js seated avatars, authoritative Cloudflare Durable Objects rooms, WebRTC voice chat, and offline PWA support."
---

## The problem

Most browser card games feel like flat 2D spreadsheets: cards teleport instantly, opponents are just name badges, and online rooms either leak hidden hand state or stall when a player's connection drops. I wanted players to feel like they are sitting around a physical 3D table together—on both desktop and mobile—without requiring logins or heavy downloads.

## The product approach

KunalCards supports three modes from one unified rules engine: **vs Computer** (Casual, Smart, and Ruthless AI), **One Mobile** (Pass & Play with privacy handoff), and **Online Multiplayer** (public matchmaking or 6-character private room codes with QR invites).

Around the table, four stylized 3D human avatars sit in selectable 3D environments (*Cozy Emerald Lounge*, *Rooftop Night Terrace*, *Sunlit Garden Patio*, and *Midnight Arcade*). Characters blink, react to +4 challenges and wins, reach for the deck when drawing, and throw cards onto the center discard pile. Players earn coins by completing matches to unlock new 3D rooms, table themes, card front styles, and card backs.

## Architecture: shared rules, edge state, and zero-leak sanitization

The project is structured as a TypeScript monorepo (`shared`, `client`, `server`, and `worker`):

- **Authoritative Shared Engine (`@uno/shared`):** Pure TypeScript game state transitions for dealing, +4 bluff challenges, 7-0 hand swaps, draw-pile reshuffling, and mid-game player removal (which returns the leaving player's hand to the draw pile and advances the turn without pausing).
- **Hidden-Information Sanitization:** Every client receives a viewer-specific `SanitizedGameState` that strips opponents' hands, omits internal `offenderHadMatchingColor` bluff flags during +4 challenges, and hides `pendingDrawnCardId` from non-active players.
- **Cloudflare Durable Objects (`worker/`):** Each room code maps to a single SQLite-backed `UnoRoomDO` using WebSocket hibernation and Durable Object alarms for AI turns and a 25-second reconnect grace period.
- **3D Performance & Offline PWA:** Startup preloads only essential assets while caching Draco `.wasm` decoders and `.glb` avatars via Workbox `CacheFirst`, pauses `requestAnimationFrame` when the tab is hidden, and scales shadows and pixel ratio on mobile devices.
