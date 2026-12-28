import Phaser from 'phaser';

/**
 * Registers custom procedural textures for Level 7 (Betaab Gorge).
 * Signature enemy: 'enemy_lvl7' (78x86) — Corrupted Stone Golem,
 * inspired by Swordigo's Corrupted Stone Golems: a chunky, hulking boulder
 * silhouette with massive rounded stone fists, glowing jade-crystal corruption
 * cracks across its chest, glowing jade eyes, and snow-capped shoulders.
 */
export function registerLevel7Art(scene: Phaser.Scene): void {
  const key = 'enemy_lvl7';
  if (scene.textures.exists(key)) return;

  const w = 78;
  const h = 86;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 39;
  const baseY = 82;

  // Ground contact shadow
  const shadowGrad = ctx.createRadialGradient(cx, baseY + 1, 5, cx, baseY + 1, 31);
  shadowGrad.addColorStop(0, 'rgba(6, 20, 18, 0.58)');
  shadowGrad.addColorStop(1, 'rgba(6, 20, 18, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1, 31, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- Rear (left) massive rounded stone arm & fist ---
  drawBoulderFistArm(ctx, 14, 46, -1, false);

  // --- Short, thick stumpy boulder legs ---
  drawBoulderLeg(ctx, cx - 12, baseY, 15, 20, -1);
  drawBoulderLeg(ctx, cx + 12, baseY, 15, 20, 1);

  // --- Chunky, hulking boulder torso ---
  drawHulkingTorso(ctx, cx);

  // --- Glowing jade-crystal corruption cracks & shards across chest ---
  drawJadeCorruptionChest(ctx, cx + 1, 44);

  // --- Snow-capped massive boulder shoulders ---
  drawSnowShoulder(ctx, cx - 21, 28, -1);
  drawSnowShoulder(ctx, cx + 21, 28, 1);

  // --- Low-set, sunken boulder head with glowing jade eyes ---
  drawGolemHead(ctx, cx);

  // --- Front (right) massive rounded stone arm & fist ---
  drawBoulderFistArm(ctx, 64, 47, 1, true);

  tex.refresh();
}

function drawBoulderLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  dir: -1 | 1
): void {
  const left = x - w / 2;
  const top = baseY - h;

  ctx.save();
  const legGrad = ctx.createLinearGradient(left, top, left + w, baseY);
  legGrad.addColorStop(0, '#526074');
  legGrad.addColorStop(0.5, '#334155');
  legGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = legGrad;

  ctx.beginPath();
  ctx.moveTo(left + 2, top);
  ctx.lineTo(left + w - 2, top);
  ctx.quadraticCurveTo(left + w + 3, top + h * 0.55, left + w, baseY - 2);
  ctx.lineTo(left + w - 2, baseY);
  ctx.lineTo(left + 2, baseY);
  ctx.lineTo(left, baseY - 2);
  ctx.quadraticCurveTo(left - 3, top + h * 0.55, left + 2, top);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#090d16';
  ctx.stroke();

  // Craggy rock facet & rim light
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.32)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(left + 2.5, baseY - 4);
  ctx.lineTo(left + 2.5, top + 3);
  ctx.stroke();

  // Subtle jade corruption vein on shin
  ctx.shadowColor = '#14b8a6';
  ctx.shadowBlur = 4;
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x - dir * 3, top + 7);
  ctx.lineTo(x + dir * 2, top + 12);
  ctx.lineTo(x, baseY - 3);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawHulkingTorso(ctx: CanvasRenderingContext2D, cx: number): void {
  ctx.save();

  // Broad, rounded boulder mass
  ctx.beginPath();
  ctx.moveTo(cx - 25, 32);
  ctx.quadraticCurveTo(cx - 23, 18, cx - 8, 17);
  ctx.lineTo(cx + 8, 17);
  ctx.quadraticCurveTo(cx + 23, 18, cx + 25, 32);
  ctx.quadraticCurveTo(cx + 27, 49, cx + 20, 62);
  ctx.quadraticCurveTo(cx + 10, 67, cx, 67);
  ctx.quadraticCurveTo(cx - 10, 67, cx - 20, 62);
  ctx.quadraticCurveTo(cx - 27, 49, cx - 25, 32);
  ctx.closePath();

  const torsoGrad = ctx.createRadialGradient(cx - 6, 30, 4, cx, 44, 34);
  torsoGrad.addColorStop(0, '#64748b');
  torsoGrad.addColorStop(0.55, '#475569');
  torsoGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = torsoGrad;
  ctx.fill();

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#090d16';
  ctx.stroke();

  // Top-left stone rim highlight
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 23, 46);
  ctx.quadraticCurveTo(cx - 24, 24, cx - 9, 19);
  ctx.lineTo(cx + 6, 19);
  ctx.stroke();

  // Natural boulder chiseled facet lines
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 18, 28);
  ctx.lineTo(cx - 12, 36);
  ctx.lineTo(cx - 16, 48);
  ctx.moveTo(cx + 19, 30);
  ctx.lineTo(cx + 13, 39);
  ctx.lineTo(cx + 16, 52);
  ctx.moveTo(cx - 8, 61);
  ctx.lineTo(cx + 7, 60);
  ctx.stroke();

  ctx.restore();
}

function drawJadeCorruptionChest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  ctx.save();

  // Jagged dark fissure lines radiating across the chest
  ctx.strokeStyle = '#042f2e';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  drawCrackPaths(ctx, cx, cy);
  ctx.stroke();

  // Glowing jade energy inside the cracks
  ctx.shadowColor = '#2dd4bf';
  ctx.shadowBlur = 8;
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 1.8;
  drawCrackPaths(ctx, cx, cy);
  ctx.stroke();

  // Bright core highlight along primary cracks
  ctx.strokeStyle = '#ccfbf1';
  ctx.lineWidth = 0.9;
  drawCrackPaths(ctx, cx, cy);
  ctx.stroke();

  // Central protruding jade crystal cluster
  drawJadeCrystalShard(ctx, cx - 3, cy + 2, 7, 13, -0.25);
  drawJadeCrystalShard(ctx, cx + 4, cy + 3, 6, 11, 0.32);
  drawJadeCrystalShard(ctx, cx, cy + 1, 8, 15, 0.04);

  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawCrackPaths(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  ctx.beginPath();
  // Upper-left fissure
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 7, cy - 6);
  ctx.lineTo(cx - 15, cy - 5);
  ctx.lineTo(cx - 19, cy - 11);
  // Upper-right fissure
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 8, cy - 7);
  ctx.lineTo(cx + 16, cy - 9);
  // Lower-left fissure
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 6, cy + 8);
  ctx.lineTo(cx - 13, cy + 14);
  // Lower-right fissure
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 7, cy + 7);
  ctx.lineTo(cx + 12, cy + 15);
  // Central vertical split
  ctx.moveTo(cx, cy - 2);
  ctx.lineTo(cx + 1, cy - 11);
}

function drawJadeCrystalShard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const shardGrad = ctx.createLinearGradient(0, -h * 0.65, 0, h * 0.35);
  shardGrad.addColorStop(0, '#ecfeff');
  shardGrad.addColorStop(0.35, '#5eead4');
  shardGrad.addColorStop(0.75, '#14b8a6');
  shardGrad.addColorStop(1, '#0f766e');

  ctx.fillStyle = shardGrad;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.65);
  ctx.lineTo(w * 0.5, -h * 0.1);
  ctx.lineTo(w * 0.32, h * 0.35);
  ctx.lineTo(-w * 0.32, h * 0.35);
  ctx.lineTo(-w * 0.5, -h * 0.1);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#042f2e';
  ctx.stroke();

  // Crystal facet highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.6);
  ctx.lineTo(-w * 0.35, -h * 0.1);
  ctx.lineTo(0, h * 0.15);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawSnowShoulder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: -1 | 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Heavy rounded boulder shoulder
  const grad = ctx.createRadialGradient(-2, -4, 2, 0, 2, 16);
  grad.addColorStop(0, '#64748b');
  grad.addColorStop(0.6, '#475569');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-12, -11, 0, -12);
  ctx.quadraticCurveTo(13, -11, 14, 2);
  ctx.quadraticCurveTo(12, 11, 1, 12);
  ctx.quadraticCurveTo(-10, 11, -11, 2);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#090d16';
  ctx.stroke();

  // Thick Himalayan snow cap on top of shoulder
  const snowGrad = ctx.createLinearGradient(-8, -12, 10, 1);
  snowGrad.addColorStop(0, '#ffffff');
  snowGrad.addColorStop(0.6, '#e0f2fe');
  snowGrad.addColorStop(1, '#93c5fd');
  ctx.fillStyle = snowGrad;

  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.quadraticCurveTo(-10, -11, 0, -12);
  ctx.quadraticCurveTo(12, -11, 13, -1);
  ctx.quadraticCurveTo(8, 2, 3, -2);
  ctx.quadraticCurveTo(-2, 2, -6, -1);
  ctx.quadraticCurveTo(-8, 1, -10, -2);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  // Small jade corruption glint peeking from shoulder side
  ctx.shadowColor = '#2dd4bf';
  ctx.shadowBlur = 4;
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(3, 3);
  ctx.lineTo(7, 6);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawGolemHead(ctx: CanvasRenderingContext2D, cx: number): void {
  ctx.save();

  // Low-set, chunky boulder head nestled into the shoulders
  ctx.beginPath();
  ctx.moveTo(cx - 12, 27);
  ctx.quadraticCurveTo(cx - 14, 15, cx - 7, 10);
  ctx.lineTo(cx + 8, 10);
  ctx.quadraticCurveTo(cx + 15, 15, cx + 13, 27);
  ctx.quadraticCurveTo(cx, 31, cx - 12, 27);
  ctx.closePath();

  const headGrad = ctx.createLinearGradient(cx - 12, 10, cx + 13, 29);
  headGrad.addColorStop(0, '#64748b');
  headGrad.addColorStop(0.55, '#334155');
  headGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = headGrad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#090d16';
  ctx.stroke();

  // Snow cap on head ridge
  const headSnowGrad = ctx.createLinearGradient(cx - 10, 9, cx + 10, 17);
  headSnowGrad.addColorStop(0, '#ffffff');
  headSnowGrad.addColorStop(0.65, '#e0f2fe');
  headSnowGrad.addColorStop(1, '#93c5fd');
  ctx.fillStyle = headSnowGrad;

  ctx.beginPath();
  ctx.moveTo(cx - 12, 16);
  ctx.quadraticCurveTo(cx - 11, 10, cx - 5, 10);
  ctx.lineTo(cx + 7, 10);
  ctx.quadraticCurveTo(cx + 12, 11, cx + 12, 16);
  ctx.quadraticCurveTo(cx + 5, 18, cx + 1, 15.5);
  ctx.quadraticCurveTo(cx - 5, 18, cx - 12, 16);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  // Deep shadowed eye cleft
  ctx.fillStyle = '#070b12';
  ctx.beginPath();
  ctx.moveTo(cx - 9, 19);
  ctx.lineTo(cx + 10, 19);
  ctx.lineTo(cx + 8, 25);
  ctx.lineTo(cx - 7, 25);
  ctx.closePath();
  ctx.fill();

  // Fierce glowing jade eyes
  ctx.shadowColor = '#2dd4bf';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.ellipse(cx - 2.5, 22, 2.7, 1.7, 0.16, 0, Math.PI * 2);
  ctx.ellipse(cx + 5.5, 22, 2.9, 1.7, -0.14, 0, Math.PI * 2);
  ctx.fill();

  // Hot white-jade eye cores
  ctx.fillStyle = '#ecfeff';
  ctx.beginPath();
  ctx.arc(cx - 2.2, 21.8, 1.0, 0, Math.PI * 2);
  ctx.arc(cx + 5.2, 21.8, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore();
}

function drawBoulderFistArm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: -1 | 1,
  isFront: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Thick rocky upper-arm connector
  ctx.fillStyle = isFront ? '#475569' : '#334155';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, -15, 12, 16, 5);
  ctx.fill();
  ctx.stroke();

  // Massive rounded boulder fist
  const fistGrad = ctx.createRadialGradient(-3, 5, 2, 1, 9, 15);
  fistGrad.addColorStop(0, isFront ? '#64748b' : '#475569');
  fistGrad.addColorStop(0.55, isFront ? '#475569' : '#334155');
  fistGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = fistGrad;

  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-12, -4, 0, -4);
  ctx.quadraticCurveTo(12, -4, 13, 4);
  ctx.quadraticCurveTo(14, 16, 7, 20);
  ctx.quadraticCurveTo(0, 22, -7, 19);
  ctx.quadraticCurveTo(-13, 14, -11, 2);
  ctx.closePath();
  ctx.fill();

  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#090d16';
  ctx.stroke();

  // Rim highlight on top edge of fist
  ctx.strokeStyle = isFront
    ? 'rgba(226, 232, 240, 0.42)'
    : 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-9, 3);
  ctx.quadraticCurveTo(-8, -2.5, 2, -2.5);
  ctx.stroke();

  // Heavy stone knuckle grooves
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-5, 12);
  ctx.lineTo(-3, 17);
  ctx.moveTo(1, 13);
  ctx.lineTo(2, 18);
  ctx.moveTo(7, 11);
  ctx.lineTo(7, 16);
  ctx.stroke();

  // Glowing jade corruption crack on the fist
  ctx.shadowColor = '#14b8a6';
  ctx.shadowBlur = isFront ? 6 : 3;
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(2, 7);
  ctx.lineTo(6, 4);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.restore();
}
