import Phaser from 'phaser';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draws the dark shadowy Master-of-Chaos smoky cape with billowing void tendrils
 * and subtle cyan/crimson rim wisps.
 */
function drawChaosCape(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  // Outer smoky void shadow aura
  const smokeGlow = ctx.createRadialGradient(cx, baseY - 78, 18, cx, baseY - 78, 76);
  smokeGlow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  smokeGlow.addColorStop(0.5, 'rgba(225, 29, 72, 0.14)');
  smokeGlow.addColorStop(1, 'rgba(6, 5, 16, 0)');
  ctx.fillStyle = smokeGlow;
  ctx.fillRect(0, 0, 152, 164);

  // Billowing smoky cape body with jagged Master-of-Chaos tendrils
  const capeGrad = ctx.createLinearGradient(cx - 58, baseY - 118, cx + 56, baseY - 6);
  capeGrad.addColorStop(0, '#1e1b4b');
  capeGrad.addColorStop(0.45, '#130c24');
  capeGrad.addColorStop(0.8, '#2a0d26');
  capeGrad.addColorStop(1, '#06050d');

  ctx.fillStyle = capeGrad;
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 42, baseY - 106);
  ctx.quadraticCurveTo(cx - 64, baseY - 72, cx - 64, baseY - 26);
  // Left smoky tendrils
  ctx.lineTo(cx - 52, baseY - 12);
  ctx.lineTo(cx - 44, baseY - 24);
  ctx.lineTo(cx - 32, baseY - 8);
  ctx.lineTo(cx - 18, baseY - 20);
  // Center tattered hem
  ctx.lineTo(cx, baseY - 10);
  ctx.lineTo(cx + 18, baseY - 20);
  // Right smoky tendrils
  ctx.lineTo(cx + 32, baseY - 8);
  ctx.lineTo(cx + 44, baseY - 22);
  ctx.lineTo(cx + 56, baseY - 14);
  ctx.quadraticCurveTo(cx + 62, baseY - 68, cx + 42, baseY - 106);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner cape shadow folds & smoky void wisps
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 46, baseY - 94);
  ctx.quadraticCurveTo(cx - 58, baseY - 58, cx - 54, baseY - 22);
  ctx.moveTo(cx + 46, baseY - 94);
  ctx.quadraticCurveTo(cx + 56, baseY - 58, cx + 52, baseY - 22);
  ctx.stroke();

  // Crimson chaos-ember rim highlights on lower cape tendrils
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.48)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY - 14);
  ctx.lineTo(cx - 44, baseY - 24);
  ctx.lineTo(cx - 32, baseY - 10);
  ctx.moveTo(cx + 32, baseY - 10);
  ctx.lineTo(cx + 44, baseY - 22);
  ctx.lineTo(cx + 55, baseY - 15);
  ctx.stroke();
}

/**
 * Draws the colossal Yaksha Demon King's armored legs, frost-steel greaves,
 * and ground-level chaos-frost mist.
 */
function drawArmoredLegs(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  // Ground void-frost shadow mist
  const floorMist = ctx.createRadialGradient(cx, baseY - 4, 8, cx, baseY - 4, 52);
  floorMist.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
  floorMist.addColorStop(0.6, 'rgba(56, 189, 248, 0.16)');
  floorMist.addColorStop(1, 'rgba(6, 5, 16, 0)');
  ctx.fillStyle = floorMist;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 2, 52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const legGrad = ctx.createLinearGradient(cx - 34, baseY - 48, cx + 34, baseY - 4);
  legGrad.addColorStop(0, '#94a3b8');
  legGrad.addColorStop(0.45, '#334155');
  legGrad.addColorStop(1, '#090912');

  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;

  for (const dir of [-1, 1]) {
    const lx = dir === -1 ? cx - 31 : cx + 9;
    ctx.fillStyle = legGrad;
    drawRoundedRect(ctx, lx, baseY - 48, 22, 42, 5);
    ctx.fill();
    ctx.stroke();

    // Knee guard with hammered-gold trim
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(lx + 11, baseY - 44);
    ctx.lineTo(lx + 21, baseY - 34);
    ctx.lineTo(lx + 11, baseY - 25);
    ctx.lineTo(lx + 1, baseY - 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = '#05050b';
    ctx.lineWidth = 2.2;

    // Frost-steel clawed sabaton
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(lx - 2, baseY - 12);
    ctx.lineTo(lx + 24, baseY - 12);
    ctx.lineTo(lx + 26, baseY - 3);
    ctx.lineTo(lx - 4, baseY - 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/**
 * Draws the Final-Corruptor-inspired glowing cyan-crimson eclipse chest core
 * with hammered-gold rune ring and radiating energy fractures.
 */
function drawEclipseChestCore(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  // Radiating energy fracture lines across torso armor
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
  ctx.lineWidth = 1.6;
  const fractures: Array<[number, number, number, number]> = [
    [-11, -6, -24, -15],
    [11, -6, 24, -15],
    [-12, 4, -22, 12],
    [12, 4, 22, 12],
    [0, 12, 0, 21],
  ];
  for (const [x1, y1, x2, y2] of fractures) {
    ctx.beginPath();
    ctx.moveTo(cx + x1, cy + y1);
    ctx.lineTo(cx + (x1 + x2) * 0.5 + 2, cy + (y1 + y2) * 0.5 - 1);
    ctx.lineTo(cx + x2, cy + y2);
    ctx.stroke();
  }
  ctx.restore();

  // Outer eclipse aura
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
  halo.addColorStop(0, 'rgba(244, 63, 94, 0.95)');
  halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.72)');
  halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Hammered-gold containment ring
  ctx.fillStyle = '#090912';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Four cardinal gold rune notches
  ctx.fillStyle = '#fef08a';
  for (const [ox, oy] of [
    [0, -12.5],
    [0, 12.5],
    [-12.5, 0],
    [12.5, 0],
  ]) {
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cyan eclipse corona
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 8.8, 0, Math.PI * 2);
  ctx.stroke();

  // Molten crimson-rose core
  const coreGrad = ctx.createRadialGradient(cx - 1.5, cy - 1.5, 0.8, cx, cy, 6.8);
  coreGrad.addColorStop(0, '#fff1f2');
  coreGrad.addColorStop(0.35, '#fb7185');
  coreGrad.addColorStop(0.75, '#e11d48');
  coreGrad.addColorStop(1, '#4c0519');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 6.8, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the shadowed Yaksha Demon King head, glowing cyan-crimson eyes,
 * ivory tusks, frost mane, and Kashmiri hammered-gold horned Mukut crown.
 */
function drawHeadAndMukut(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  // Frost-ash mane framing the shadowed demon visage
  const maneGrad = ctx.createLinearGradient(cx - 24, baseY - 132, cx + 24, baseY - 92);
  maneGrad.addColorStop(0, '#f8fafc');
  maneGrad.addColorStop(0.6, '#cbd5e1');
  maneGrad.addColorStop(1, '#475569');
  ctx.fillStyle = maneGrad;
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 23, baseY - 114);
  ctx.quadraticCurveTo(cx - 26, baseY - 96, cx - 12, baseY - 90);
  ctx.lineTo(cx, baseY - 85);
  ctx.lineTo(cx + 12, baseY - 90);
  ctx.quadraticCurveTo(cx + 26, baseY - 96, cx + 23, baseY - 114);
  ctx.quadraticCurveTo(cx, baseY - 134, cx - 23, baseY - 114);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Master-of-Chaos shadowed void face
  const faceGrad = ctx.createRadialGradient(cx, baseY - 114, 2, cx, baseY - 112, 18);
  faceGrad.addColorStop(0, '#1e1b4b');
  faceGrad.addColorStop(0.65, '#090912');
  faceGrad.addColorStop(1, '#030308');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(cx, baseY - 112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Piercing glowing cyan-crimson demon eyes
  for (const dir of [-1, 1]) {
    const ex = cx + dir * 6.8;
    const ey = baseY - 113;

    const eyeGlow = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, 7);
    eyeGlow.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
    eyeGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(ex, ey, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 4.6, 2.5, dir * -0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved ivory Yaksha tusks
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 1.4;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 8.5, baseY - 101);
    ctx.quadraticCurveTo(cx + dir * 13, baseY - 106, cx + dir * 11.5, baseY - 111);
    ctx.quadraticCurveTo(cx + dir * 8, baseY - 105, cx + dir * 4.5, baseY - 100);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Twin sweeping Master-of-Chaos obsidian-gold horns
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#05050b';
  for (const dir of [-1, 1]) {
    const hornGrad = ctx.createLinearGradient(
      cx + dir * 14,
      baseY - 125,
      cx + dir * 38,
      baseY - 158
    );
    hornGrad.addColorStop(0, '#451a03');
    hornGrad.addColorStop(0.45, '#f59e0b');
    hornGrad.addColorStop(0.85, '#38bdf8');
    hornGrad.addColorStop(1, '#f0f9ff');
    ctx.fillStyle = hornGrad;
    ctx.beginPath();
    ctx.moveTo(cx + dir * 13, baseY - 125);
    ctx.quadraticCurveTo(cx + dir * 38, baseY - 134, cx + dir * 34, baseY - 158);
    ctx.quadraticCurveTo(cx + dir * 26, baseY - 140, cx + dir * 10, baseY - 133);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Kashmiri hammered-gold horned Mukut crown
  const crownGrad = ctx.createLinearGradient(cx - 22, baseY - 158, cx + 22, baseY - 122);
  crownGrad.addColorStop(0, '#fef08a');
  crownGrad.addColorStop(0.4, '#f59e0b');
  crownGrad.addColorStop(0.85, '#b45309');
  crownGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = crownGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 21, baseY - 123);
  ctx.lineTo(cx - 19, baseY - 142);
  ctx.lineTo(cx - 11, baseY - 135);
  ctx.lineTo(cx - 6, baseY - 148);
  ctx.lineTo(cx, baseY - 159);
  ctx.lineTo(cx + 6, baseY - 148);
  ctx.lineTo(cx + 11, baseY - 135);
  ctx.lineTo(cx + 19, baseY - 142);
  ctx.lineTo(cx + 21, baseY - 123);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hammered-gold rim highlight on Mukut
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.78)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 16, baseY - 126);
  ctx.lineTo(cx, baseY - 155);
  ctx.lineTo(cx + 16, baseY - 126);
  ctx.stroke();

  // Central eclipse ruby-cyan bindu gem
  ctx.fillStyle = '#090912';
  ctx.beginPath();
  ctx.arc(cx, baseY - 133, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(cx, baseY - 133, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the massive runic Glacial Ice-Gada held on the boss's right side.
 */
function drawRunicGlacialGada(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.22);

  // Ornate Deodar-wood & hammered-gold shaft
  const shaftGrad = ctx.createLinearGradient(-5, -46, 5, 42);
  shaftGrad.addColorStop(0, '#fbbf24');
  shaftGrad.addColorStop(0.28, '#78350f');
  shaftGrad.addColorStop(0.75, '#451a03');
  shaftGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = shaftGrad;
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, -4.5, -46, 9, 86, 3);
  ctx.fill();
  ctx.stroke();

  // Crimson silk grip wrap
  ctx.fillStyle = '#881337';
  drawRoundedRect(ctx, -5, -4, 10, 22, 2);
  ctx.fill();
  ctx.stroke();

  // Spiked hammered-gold pommel
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 42, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glacial frost aura around mace head
  const maceGlow = ctx.createRadialGradient(0, -64, 6, 0, -64, 38);
  maceGlow.addColorStop(0, 'rgba(125, 211, 252, 0.45)');
  maceGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = maceGlow;
  ctx.beginPath();
  ctx.arc(0, -64, 38, 0, Math.PI * 2);
  ctx.fill();

  // Jagged glacial-ice crown spikes protruding from mace head
  ctx.fillStyle = '#bae6fd';
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 1.9;
  const spikes: Array<[number, number, number, number, number, number]> = [
    [-23, -72, -37, -79, -21, -57],
    [23, -72, 37, -79, 21, -57],
    [-8, -89, 0, -104, 8, -89],
    [-19, -82, -26, -96, -10, -86],
    [19, -82, 26, -96, 10, -86],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of spikes) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Colossal faceted Glacial Ice-Gada head
  const gadaGrad = ctx.createRadialGradient(-7, -68, 4, 0, -64, 29);
  gadaGrad.addColorStop(0, '#f0f9ff');
  gadaGrad.addColorStop(0.38, '#38bdf8');
  gadaGrad.addColorStop(0.78, '#1e3a8a');
  gadaGrad.addColorStop(1, '#090912');
  ctx.fillStyle = gadaGrad;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -64, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hammered-gold reinforcement bands & crimson eclipse studs
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -64, 25, -0.4, 0.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -64, 25, Math.PI - 0.4, Math.PI + 0.4);
  ctx.stroke();

  // Glowing cyan runic fractures etched into the glacial core
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-11, -76);
  ctx.lineTo(-2, -64);
  ctx.lineTo(10, -71);
  ctx.moveTo(-2, -64);
  ctx.lineTo(3, -48);
  ctx.moveTo(-12, -55);
  ctx.lineTo(-2, -64);
  ctx.stroke();

  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(-2, -64, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Registers the Level 10 boss texture ('enemy_lvl10'):
 * Mahabali Shishira — Colossal Frost-Yaksha Demon King inspired by
 * Swordigo's Master of Chaos & Final Corruptor (152x164).
 */
export function registerLevel10Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl10')) return;

  const w = 152;
  const h = 164;
  const tex = scene.textures.createCanvas('enemy_lvl10', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 72;
  const baseY = 159;

  // 1. Dark shadowy Master-of-Chaos smoky cape
  drawChaosCape(ctx, cx, baseY);

  // 2. Armored legs & ground void-frost mist
  drawArmoredLegs(ctx, cx, baseY);

  // 3. Broad obsidian-slate & frost-steel torso armor
  const torsoGrad = ctx.createLinearGradient(cx - 46, baseY - 122, cx + 46, baseY - 38);
  torsoGrad.addColorStop(0, '#cbd5e1');
  torsoGrad.addColorStop(0.35, '#334155');
  torsoGrad.addColorStop(0.8, '#0f172a');
  torsoGrad.addColorStop(1, '#05050b');
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 45, baseY - 104);
  ctx.quadraticCurveTo(cx, baseY - 126, cx + 45, baseY - 104);
  ctx.lineTo(cx + 35, baseY - 38);
  ctx.lineTo(cx - 35, baseY - 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cyan rim light across upper chestplate
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 42, baseY - 102);
  ctx.quadraticCurveTo(cx, baseY - 122, cx + 42, baseY - 102);
  ctx.stroke();

  // 4. Frost-furred royal mantle & jagged glacial shoulder pauldrons
  const mantleGrad = ctx.createLinearGradient(cx - 56, baseY - 122, cx + 56, baseY - 88);
  mantleGrad.addColorStop(0, '#f8fafc');
  mantleGrad.addColorStop(0.5, '#cbd5e1');
  mantleGrad.addColorStop(1, '#475569');
  ctx.fillStyle = mantleGrad;
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 52, baseY - 94);
  ctx.quadraticCurveTo(cx - 34, baseY - 118, cx, baseY - 110);
  ctx.quadraticCurveTo(cx + 34, baseY - 118, cx + 52, baseY - 94);
  ctx.quadraticCurveTo(cx + 26, baseY - 84, cx, baseY - 92);
  ctx.quadraticCurveTo(cx - 26, baseY - 84, cx - 52, baseY - 94);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Towering glacial-ice shoulder spikes
  for (const dir of [-1, 1]) {
    const spikeGrad = ctx.createLinearGradient(
      cx + dir * 32,
      baseY - 96,
      cx + dir * 65,
      baseY - 134
    );
    spikeGrad.addColorStop(0, '#0284c7');
    spikeGrad.addColorStop(0.55, '#38bdf8');
    spikeGrad.addColorStop(1, '#f0f9ff');
    ctx.fillStyle = spikeGrad;
    ctx.beginPath();
    ctx.moveTo(cx + dir * 46, baseY - 96);
    ctx.lineTo(cx + dir * 65, baseY - 134);
    ctx.lineTo(cx + dir * 30, baseY - 112);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 5. Glowing cyan-crimson eclipse chest core
  drawEclipseChestCore(ctx, cx, baseY - 72);

  // 6. Crimson-gold royal waist sash & tassets
  ctx.fillStyle = '#881337';
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, cx - 36, baseY - 49, 72, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(cx - 33, baseY - 46, 66, 8);

  // 7. Left armored gauntlet (clawed off-hand)
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, cx - 52, baseY - 90, 16, 30, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#bae6fd';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 50 + i * 5, baseY - 60);
    ctx.lineTo(cx - 48 + i * 5, baseY - 51);
    ctx.lineTo(cx - 45 + i * 5, baseY - 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 8. Fierce Yaksha Demon King head & Kashmiri horned Mukut crown
  drawHeadAndMukut(ctx, cx, baseY);

  // 9. Right armored gauntlet & colossal runic Glacial Ice-Gada
  drawRunicGlacialGada(ctx, cx + 47, baseY - 66);

  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#05050b';
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, cx + 36, baseY - 82, 16, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(cx + 38, baseY - 79, 12, 16);

  tex.refresh();
}
