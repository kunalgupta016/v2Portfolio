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

function drawSpike(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  halfWidth: number,
  brassBase: CanvasGradient | string
): void {
  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const p1x = bx + nx * halfWidth;
  const p1y = by + ny * halfWidth;
  const p2x = bx - nx * halfWidth;
  const p2y = by - ny * halfWidth;

  const spikeGrad = ctx.createLinearGradient(p1x, p1y, tx, ty);
  spikeGrad.addColorStop(0, '#475569');
  spikeGrad.addColorStop(0.55, '#cbd5e1');
  spikeGrad.addColorStop(1, '#f8fafc');

  ctx.fillStyle = spikeGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(p1x, p1y);
  ctx.lineTo(tx, ty);
  ctx.lineTo(p2x, p2y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass collar at spike base
  ctx.fillStyle = brassBase;
  ctx.beginPath();
  ctx.arc(bx, by, halfWidth * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/**
 * Registers custom canvas art for Level 8 (Yousmarg Citadel).
 * - 'enemy_lvl8' (80x88): Yousmarg Dark Knight — inspired by Swordigo's Dark
 *   Knights with Spiky Shields, featuring heavy dark-iron & hammered-brass
 *   Kashmiri armor, imposing greathelm with glowing gold eye-slit & crimson
 *   plume, broad runic sword, and a towering spiky brass-studded bastion shield.
 */
export function registerLevel8Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl8')) return;

  const w = 80;
  const h = 88;
  const tex = scene.textures.createCanvas('enemy_lvl8', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 36;
  const baseY = 84;

  // Shared hammered-brass gradient
  const brassGrad = ctx.createLinearGradient(cx - 22, baseY - 76, cx + 26, baseY - 14);
  brassGrad.addColorStop(0, '#fef08a');
  brassGrad.addColorStop(0.3, '#f59e0b');
  brassGrad.addColorStop(0.7, '#b45309');
  brassGrad.addColorStop(1, '#78350f');

  // Ground shadow
  const shadowGrad = ctx.createRadialGradient(cx + 4, baseY + 1, 2, cx + 4, baseY + 1, 28);
  shadowGrad.addColorStop(0, 'rgba(10, 6, 20, 0.6)');
  shadowGrad.addColorStop(1, 'rgba(10, 6, 20, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(cx + 4, baseY + 1, 28, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 1. Broad Runic Sword held ready behind/beside left shoulder
  ctx.save();
  ctx.translate(cx - 17, baseY - 46);
  ctx.rotate(-0.42);

  // Broad double-edged steel blade
  const bladeGrad = ctx.createLinearGradient(-4, -36, 4, 2);
  bladeGrad.addColorStop(0, '#f8fafc');
  bladeGrad.addColorStop(0.45, '#94a3b8');
  bladeGrad.addColorStop(1, '#334155');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-4.5, 0);
  ctx.lineTo(-4, -30);
  ctx.lineTo(0, -39);
  ctx.lineTo(4, -30);
  ctx.lineTo(4.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central fuller & glowing Kashmiri gold runes
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -29);
  ctx.stroke();

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.3;
  const runeOffsets = [-25, -19, -13, -7];
  for (const ry of runeOffsets) {
    ctx.beginPath();
    ctx.moveTo(-1.5, ry);
    ctx.lineTo(1.5, ry - 2);
    ctx.stroke();
  }

  // Hammered-brass crossguard with upturned quillons
  ctx.fillStyle = brassGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, -2);
  ctx.quadraticCurveTo(-5, 1, 0, 1);
  ctx.quadraticCurveTo(5, 1, 9, -2);
  ctx.lineTo(8, 3);
  ctx.lineTo(-8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leather grip & brass pommel
  ctx.fillStyle = '#291d18';
  ctx.fillRect(-2, 3, 4, 8);
  ctx.strokeRect(-2, 3, 4, 8);

  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.arc(0, 12.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Flowing crimson plume sweeping from greathelm crown
  const plumeGrad = ctx.createLinearGradient(cx - 28, baseY - 84, cx - 2, baseY - 52);
  plumeGrad.addColorStop(0, '#ef4444');
  plumeGrad.addColorStop(0.55, '#b91c1c');
  plumeGrad.addColorStop(1, '#450a0a');
  ctx.fillStyle = plumeGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 2, baseY - 78);
  ctx.bezierCurveTo(cx - 15, baseY - 87, cx - 29, baseY - 74, cx - 30, baseY - 54);
  ctx.quadraticCurveTo(cx - 21, baseY - 59, cx - 17, baseY - 52);
  ctx.quadraticCurveTo(cx - 13, baseY - 64, cx - 2, baseY - 68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plume rim highlight
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 5, baseY - 76);
  ctx.quadraticCurveTo(cx - 18, baseY - 79, cx - 26, baseY - 62);
  ctx.stroke();

  // 3. Dark-iron greaves & brass-trimmed sabatons
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 2;
  const legGrad = ctx.createLinearGradient(cx - 16, baseY - 26, cx + 14, baseY);
  legGrad.addColorStop(0, '#475569');
  legGrad.addColorStop(0.5, '#1e293b');
  legGrad.addColorStop(1, '#0f172a');

  // Back leg
  ctx.fillStyle = legGrad;
  drawRoundedRect(ctx, cx - 15, baseY - 26, 13, 24, 4);
  ctx.fill();
  ctx.stroke();
  // Front leg
  drawRoundedRect(ctx, cx + 1, baseY - 26, 14, 24, 4);
  ctx.fill();
  ctx.stroke();

  // Brass knee-cops (poleyns)
  ctx.fillStyle = brassGrad;
  drawRoundedRect(ctx, cx - 14, baseY - 22, 11, 7, 2);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, cx + 2, baseY - 22, 12, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Royal indigo-violet armored tassets with gold Tilla hem
  const skirtGrad = ctx.createLinearGradient(cx - 18, baseY - 34, cx + 16, baseY - 18);
  skirtGrad.addColorStop(0, '#4338ca');
  skirtGrad.addColorStop(0.6, '#312e81');
  skirtGrad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = skirtGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 17, baseY - 34);
  ctx.lineTo(cx + 15, baseY - 34);
  ctx.lineTo(cx + 17, baseY - 18);
  ctx.lineTo(cx - 19, baseY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 17, baseY - 21);
  ctx.lineTo(cx + 15, baseY - 21);
  ctx.stroke();

  // 4. Heavy dark-iron & hammered-brass cuirass
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 2;
  const torsoGrad = ctx.createLinearGradient(cx - 20, baseY - 60, cx + 18, baseY - 30);
  torsoGrad.addColorStop(0, '#334155');
  torsoGrad.addColorStop(0.45, '#1e293b');
  torsoGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 19, baseY - 59);
  ctx.lineTo(cx + 15, baseY - 59);
  ctx.lineTo(cx + 17, baseY - 32);
  ctx.lineTo(cx - 18, baseY - 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hammered-brass chestplate filigree & waist belt
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 55);
  ctx.lineTo(cx + 10, baseY - 55);
  ctx.lineTo(cx + 8, baseY - 38);
  ctx.lineTo(cx - 10, baseY - 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(ctx, cx - 18, baseY - 36, 35, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Rear heavy dark-iron & brass pauldron + gauntlet holding sword
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.arc(cx - 15, baseY - 54, 10, Math.PI * 0.7, Math.PI * 2.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 15, baseY - 54, 8.5, Math.PI * 0.85, Math.PI * 1.9);
  ctx.stroke();

  // Dark-iron gauntlet gripping sword hilt
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.8;
  drawRoundedRect(ctx, cx - 22, baseY - 46, 9, 8, 3);
  ctx.fill();
  ctx.stroke();

  // 5. Imposing Greathelm (Swordigo Dark Knight bucket-helm + Kashmiri brass)
  const helmGrad = ctx.createLinearGradient(cx - 13, baseY - 81, cx + 13, baseY - 55);
  helmGrad.addColorStop(0, '#64748b');
  helmGrad.addColorStop(0.45, '#334155');
  helmGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 56);
  ctx.lineTo(cx - 13, baseY - 75);
  ctx.quadraticCurveTo(cx, baseY - 82, cx + 13, baseY - 75);
  ctx.lineTo(cx + 13, baseY - 56);
  ctx.quadraticCurveTo(cx, baseY - 53, cx - 13, baseY - 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass plume socket & spire on greathelm crown
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 4, baseY - 79);
  ctx.lineTo(cx, baseY - 86);
  ctx.lineTo(cx + 4, baseY - 79);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hammered-brass brow band
  drawRoundedRect(ctx, cx - 14, baseY - 72, 28, 5, 2);
  ctx.fill();
  ctx.stroke();

  // Recessed pitch-black visor eye-slit
  ctx.fillStyle = '#05050a';
  drawRoundedRect(ctx, cx - 10, baseY - 67, 21, 6.5, 1.8);
  ctx.fill();

  // Glowing gold eye-slit aura & twin amber eyes
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
  drawRoundedRect(ctx, cx - 8, baseY - 66.5, 18, 5.5, 1.5);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 5, baseY - 65, 5, 2.8);
  ctx.fillRect(cx + 3, baseY - 65, 5, 2.8);

  // Brass vertical nasal/visor bar
  ctx.fillStyle = '#f59e0b';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.4;
  ctx.fillRect(cx + 0.2, baseY - 69, 2.6, 11);
  ctx.strokeRect(cx + 0.2, baseY - 69, 2.6, 11);

  // Lower faceplate breathing slits
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.3;
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const vx = cx + i * 3.8;
    ctx.beginPath();
    ctx.moveTo(vx, baseY - 59);
    ctx.lineTo(vx, baseY - 56.5);
    ctx.stroke();
  }

  // 6. Towering Spiky Brass-Studded Bastion Shield (Swordigo-inspired)
  const sx = cx + 9;
  const sy = baseY - 63;
  const sw = 26;
  const sh = 55;

  // Perimeter iron/steel spikes jutting out from shield edges
  drawSpike(ctx, sx + sw * 0.5, sy + 1, sx + sw * 0.5, sy - 8, 3.2, brassGrad);
  drawSpike(ctx, sx + sw - 1, sy + 11, sx + sw + 8, sy + 9, 3.2, brassGrad);
  drawSpike(ctx, sx + sw, sy + 27, sx + sw + 9, sy + 27, 3.5, brassGrad);
  drawSpike(ctx, sx + sw - 1, sy + 42, sx + sw + 8, sy + 44, 3.2, brassGrad);
  drawSpike(ctx, sx + sw * 0.5, sy + sh - 2, sx + sw * 0.5, sy + sh + 6, 3.0, brassGrad);

  // Outer hammered-brass bastion frame
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 2.2;
  ctx.fillStyle = brassGrad;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 6);
  ctx.quadraticCurveTo(sx + sw * 0.5, sy - 3, sx + sw, sy + 6);
  ctx.lineTo(sx + sw, sy + sh - 10);
  ctx.quadraticCurveTo(sx + sw * 0.5, sy + sh + 1, sx, sy + sh - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner dark-iron fortress plate
  const shieldIron = ctx.createLinearGradient(sx + 3, sy + 4, sx + sw - 3, sy + sh - 6);
  shieldIron.addColorStop(0, '#334155');
  shieldIron.addColorStop(0.5, '#1e293b');
  shieldIron.addColorStop(1, '#0f172a');
  ctx.fillStyle = shieldIron;
  ctx.beginPath();
  ctx.moveTo(sx + 4, sy + 9);
  ctx.quadraticCurveTo(sx + sw * 0.5, sy + 2, sx + sw - 4, sy + 9);
  ctx.lineTo(sx + sw - 4, sy + sh - 12);
  ctx.quadraticCurveTo(sx + sw * 0.5, sy + sh - 3, sx + 4, sy + sh - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hammered-brass cross-ribs
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.5, sy + 7);
  ctx.lineTo(sx + sw * 0.5, sy + sh - 8);
  ctx.moveTo(sx + 5, sy + sh * 0.48);
  ctx.lineTo(sx + sw - 5, sy + sh * 0.48);
  ctx.stroke();

  // Central hammered-brass boss with protruding front spike
  const bossX = sx + sw * 0.5;
  const bossY = sy + sh * 0.48;
  const bossGrad = ctx.createRadialGradient(bossX - 1, bossY - 1, 1, bossX, bossY, 7);
  bossGrad.addColorStop(0, '#fef08a');
  bossGrad.addColorStop(0.5, '#f59e0b');
  bossGrad.addColorStop(1, '#92400e');
  ctx.fillStyle = bossGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(bossX, bossY, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Central boss spike
  drawSpike(ctx, bossX + 1, bossY, bossX + 10, bossY - 1, 2.8, brassGrad);

  // Brass studs/rivets along shield perimeter
  const studs: Array<[number, number]> = [
    [sx + 6, sy + 11],
    [sx + sw * 0.5, sy + 6],
    [sx + sw - 6, sy + 11],
    [sx + 6, sy + 27],
    [sx + sw - 6, sy + 27],
    [sx + 6, sy + 41],
    [sx + sw - 6, sy + 41],
    [sx + sw * 0.5, sy + sh - 8],
  ];
  ctx.fillStyle = '#fde68a';
  for (const [rx, ry] of studs) {
    ctx.beginPath();
    ctx.arc(rx, ry, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rim light along right edge of shield & greathelm
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sx + sw - 1.5, sy + 8);
  ctx.lineTo(sx + sw - 1.5, sy + sh - 12);
  ctx.stroke();

  tex.refresh();
}
