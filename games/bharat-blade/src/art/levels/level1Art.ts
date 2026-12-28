import type Phaser from 'phaser';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawGlowSpot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha = 0.9
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(x, y, 0.2, x, y, r * 2.2);
  grad.addColorStop(0, '#e0f2fe');
  grad.addColorStop(0.45, '#38bdf8');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Registers the Level 1 (Pahalgam Outskirts) signature enemy texture:
 * 'enemy_lvl1' (62x74) — Corrupted Pahalgam Snow-Scout.
 * Swordigo-inspired chunky 2.5D stylized fantasy silhouette with bold outlines,
 * bright specular rim-lighting, oversized shadowed hood with glowing ice-blue eyes,
 * corrupted dark-purple/slate Pheran with glowing frost-spots, and a jagged
 * glowing blue-edged Kashmiri dagger.
 */
export function registerLevel1Art(scene: Phaser.Scene): void {
  const key = 'enemy_lvl1';
  if (scene.textures.exists(key)) return;

  const w = 62;
  const h = 74;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 30;
  const baseY = 70;
  const outline = '#060711';

  // Ground contact shadow
  ctx.fillStyle = 'rgba(4, 6, 16, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx + 1, baseY + 1, 17, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tattered back cloak tail (left/rear silhouette)
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = outline;
  const cloakGrad = ctx.createLinearGradient(cx - 20, baseY - 46, cx - 10, baseY - 10);
  cloakGrad.addColorStop(0, '#2e1b4b');
  cloakGrad.addColorStop(1, '#0f0d1c');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 11, baseY - 44);
  ctx.quadraticCurveTo(cx - 21, baseY - 28, cx - 22, baseY - 13);
  ctx.lineTo(cx - 15, baseY - 16);
  ctx.lineTo(cx - 11, baseY - 11);
  ctx.lineTo(cx - 7, baseY - 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim highlight on back cloak edge
  ctx.save();
  ctx.strokeStyle = '#7dd3fc';
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 41);
  ctx.quadraticCurveTo(cx - 19.5, baseY - 28, cx - 20.5, baseY - 15);
  ctx.stroke();
  ctx.restore();

  // Chunky armored snow-boots
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = outline;
  const bootGrad = ctx.createLinearGradient(cx - 12, baseY - 20, cx + 12, baseY);
  bootGrad.addColorStop(0, '#334155');
  bootGrad.addColorStop(0.5, '#1e293b');
  bootGrad.addColorStop(1, '#090d1a');
  ctx.fillStyle = bootGrad;

  drawRoundedRect(ctx, cx - 12, baseY - 19, 9, 17, 3);
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(ctx, cx + 3, baseY - 19, 9, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Boot frost-rimmed cuffs & toe speculars
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 11, baseY - 17, 7, 2.5);
  ctx.fillRect(cx + 4, baseY - 17, 7, 2.5);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(cx - 10, baseY - 5, 5, 1.6);
  ctx.fillRect(cx + 5, baseY - 5, 5, 1.6);

  // Corrupted dark-purple/slate Pheran (chunky flared tunic)
  const pheranGrad = ctx.createLinearGradient(cx - 16, baseY - 48, cx + 16, baseY - 10);
  pheranGrad.addColorStop(0, '#4c2c6e');
  pheranGrad.addColorStop(0.45, '#2b2042');
  pheranGrad.addColorStop(1, '#121324');
  ctx.fillStyle = pheranGrad;
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = outline;
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 44);
  ctx.lineTo(cx + 13, baseY - 44);
  ctx.quadraticCurveTo(cx + 18, baseY - 27, cx + 17, baseY - 12);
  ctx.lineTo(cx + 10, baseY - 14);
  ctx.lineTo(cx + 4, baseY - 10);
  ctx.lineTo(cx - 2, baseY - 13.5);
  ctx.lineTo(cx - 9, baseY - 10.5);
  ctx.lineTo(cx - 16, baseY - 13);
  ctx.quadraticCurveTo(cx - 16, baseY - 28, cx - 13, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular rim-light along Pheran left edge & central fold
  ctx.save();
  ctx.strokeStyle = '#a5b4fc';
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 41);
  ctx.quadraticCurveTo(cx - 14.5, baseY - 27, cx - 14.5, baseY - 15);
  ctx.stroke();
  ctx.restore();

  // Corrupted glowing frost-spots across the Pheran
  drawGlowSpot(ctx, cx - 8, baseY - 21, 2.3, 0.92);
  drawGlowSpot(ctx, cx + 7, baseY - 19, 2.0, 0.88);
  drawGlowSpot(ctx, cx - 3, baseY - 35, 1.8, 0.82);
  drawGlowSpot(ctx, cx + 10, baseY - 33, 1.6, 0.78);

  // Heavy leather belt & corrupted rune buckle
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = outline;
  ctx.fillStyle = '#18182b';
  drawRoundedRect(ctx, cx - 14, baseY - 29, 28, 5.5, 2);
  ctx.fill();
  ctx.stroke();

  const claspGrad = ctx.createLinearGradient(cx - 4, baseY - 30, cx + 4, baseY - 23);
  claspGrad.addColorStop(0, '#7dd3fc');
  claspGrad.addColorStop(0.5, '#3b82f6');
  claspGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = claspGrad;
  drawRoundedRect(ctx, cx - 3.5, baseY - 30, 7, 7, 1.5);
  ctx.fill();
  ctx.stroke();

  // Rear clawed gauntlet (left side)
  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, cx - 17, baseY - 38, 7.5, 8.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Frost-crusted shoulder mantle (broad, chunky fantasy collar)
  const mantleGrad = ctx.createLinearGradient(cx - 17, baseY - 49, cx + 17, baseY - 37);
  mantleGrad.addColorStop(0, '#94a3b8');
  mantleGrad.addColorStop(0.35, '#475569');
  mantleGrad.addColorStop(1, '#1e293b');
  ctx.fillStyle = mantleGrad;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(cx - 17, baseY - 42);
  ctx.quadraticCurveTo(cx - 16, baseY - 49, cx, baseY - 48);
  ctx.quadraticCurveTo(cx + 16, baseY - 49, cx + 17, baseY - 41);
  ctx.quadraticCurveTo(cx + 10, baseY - 37, cx, baseY - 38);
  ctx.quadraticCurveTo(cx - 10, baseY - 37, cx - 17, baseY - 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bright icy rim-lighting on shoulder mantle
  ctx.save();
  ctx.strokeStyle = '#e0f2fe';
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 15, baseY - 43.5);
  ctx.quadraticCurveTo(cx - 6, baseY - 47.5, cx + 6, baseY - 46.5);
  ctx.stroke();
  ctx.restore();

  // Oversized Swordigo-style shadowed hood (chunky, peaked & forward-leaning)
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = outline;
  const hoodGrad = ctx.createLinearGradient(cx - 15, baseY - 70, cx + 15, baseY - 42);
  hoodGrad.addColorStop(0, '#5b3682');
  hoodGrad.addColorStop(0.42, '#2c1e44');
  hoodGrad.addColorStop(1, '#101222');
  ctx.fillStyle = hoodGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 15, baseY - 43);
  ctx.quadraticCurveTo(cx - 19, baseY - 58, cx - 9, baseY - 68);
  ctx.quadraticCurveTo(cx + 1, baseY - 73, cx + 12, baseY - 65);
  ctx.quadraticCurveTo(cx + 18, baseY - 56, cx + 14, baseY - 43);
  ctx.quadraticCurveTo(cx + 2, baseY - 40, cx - 15, baseY - 43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp specular rim-light along hood crown
  ctx.save();
  ctx.strokeStyle = '#bae6fd';
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 14.5, baseY - 53);
  ctx.quadraticCurveTo(cx - 12, baseY - 66, cx + 3, baseY - 68.5);
  ctx.stroke();
  ctx.restore();

  // Deep void-black hood interior (Swordigo minion face shadow)
  ctx.fillStyle = '#04040a';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.moveTo(cx - 9, baseY - 44);
  ctx.quadraticCurveTo(cx - 11, baseY - 58, cx + 1, baseY - 62);
  ctx.quadraticCurveTo(cx + 12, baseY - 60, cx + 11.5, baseY - 45);
  ctx.quadraticCurveTo(cx + 2, baseY - 42, cx - 9, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle frost-spots on hood side
  drawGlowSpot(ctx, cx - 12, baseY - 51, 1.4, 0.75);

  // Two intense glowing ice-blue Swordigo-style eyes
  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 8;

  // Left eye (angled fierce diamond/slit)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, baseY - 55);
  ctx.lineTo(cx + 0.5, baseY - 52.5);
  ctx.lineTo(cx - 1.5, baseY - 50);
  ctx.lineTo(cx - 5.5, baseY - 51.5);
  ctx.closePath();
  ctx.fill();

  // Right eye
  ctx.beginPath();
  ctx.moveTo(cx + 9.5, baseY - 55);
  ctx.lineTo(cx + 4.5, baseY - 52.5);
  ctx.lineTo(cx + 6.5, baseY - 50);
  ctx.lineTo(cx + 10.5, baseY - 51.5);
  ctx.closePath();
  ctx.fill();

  // White-hot eye cores
  ctx.fillStyle = '#f0f9ff';
  ctx.beginPath();
  ctx.ellipse(cx - 2.6, baseY - 52.4, 1.6, 1.0, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 7.6, baseY - 52.4, 1.6, 1.0, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front gloved forearm & hand gripping the Kashmiri dagger
  ctx.lineWidth = 2.0;
  ctx.strokeStyle = outline;
  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, cx + 6, baseY - 37, 8.5, 7.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Jagged glowing blue-edged Kashmiri dagger
  ctx.save();
  ctx.translate(cx + 12, baseY - 33);
  ctx.rotate(-0.38);

  // Ornate tarnished-gold & iron crossguard
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = outline;
  const hiltGrad = ctx.createLinearGradient(-3, -5, 3, 5);
  hiltGrad.addColorStop(0, '#fbbf24');
  hiltGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hiltGrad;
  drawRoundedRect(ctx, -2.5, -5.5, 4.5, 11, 1.5);
  ctx.fill();
  ctx.stroke();

  // Pommel gem
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(-4.5, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Jagged curved steel blade
  const bladeGrad = ctx.createLinearGradient(2, -7, 21, 4);
  bladeGrad.addColorStop(0, '#475569');
  bladeGrad.addColorStop(0.5, '#cbd5e1');
  bladeGrad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(2, -3);
  ctx.quadraticCurveTo(11, -8.5, 21, -2.5);
  // Jagged serrated lower edge
  ctx.lineTo(16, 1);
  ctx.lineTo(14.5, -0.8);
  ctx.lineTo(11.5, 2.2);
  ctx.lineTo(9.5, 0.2);
  ctx.lineTo(6.5, 2.8);
  ctx.lineTo(2, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vivid glowing ice-blue corrupted cutting edge
  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 7;
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(2.5, -3);
  ctx.quadraticCurveTo(11, -8.2, 20.5, -2.5);
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(19, -2.8, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  tex.refresh();
}
