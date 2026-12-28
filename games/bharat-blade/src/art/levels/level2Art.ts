import Phaser from 'phaser';

function roundedRectPath(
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

/**
 * Registers the Level 2 signature enemy texture ('enemy_lvl2'):
 * Tainted River-Knight — inspired by Swordigo's Tainted Knights, featuring a
 * chunky stylized armored silhouette with bold outlines, heavy shoulder
 * pauldrons, rusted dull-teal/iron helm with a glowing cyan visor slit, and
 * a glowing cyan runic trident-spear.
 */
export function registerLevel2Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl2')) return;

  const w = 64;
  const h = 76;
  const tex = scene.textures.createCanvas('enemy_lvl2', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 30;
  const baseY = 72;
  const ink = '#040b14';

  // ── 1. Ground shadow ──────────────────────────────────────────────────────
  ctx.fillStyle = 'rgba(2, 10, 20, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1, 17, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── 2. Chunky armored greaves & sabatons ──────────────────────────────────
  const legGrad = ctx.createLinearGradient(cx - 12, baseY - 22, cx + 12, baseY);
  legGrad.addColorStop(0, '#2c4a52');
  legGrad.addColorStop(0.55, '#1a2e35');
  legGrad.addColorStop(1, '#0c161d');

  ctx.fillStyle = legGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;

  // Back leg (left)
  roundedRectPath(ctx, cx - 12, baseY - 21, 8.5, 19, 2.5);
  ctx.fill();
  ctx.stroke();

  // Front leg (right)
  roundedRectPath(ctx, cx + 3.5, baseY - 21, 8.5, 19, 2.5);
  ctx.fill();
  ctx.stroke();

  // Sabaton toe plates
  roundedRectPath(ctx, cx - 13, baseY - 6, 9.5, 5.5, 2);
  ctx.fill();
  ctx.stroke();

  roundedRectPath(ctx, cx + 3.5, baseY - 6, 10, 5.5, 2);
  ctx.fill();
  ctx.stroke();

  // Knee-cop armor plates
  ctx.fillStyle = '#3b5c63';
  ctx.lineWidth = 1.6;
  roundedRectPath(ctx, cx - 11.5, baseY - 19, 7.5, 6, 2);
  ctx.fill();
  ctx.stroke();
  roundedRectPath(ctx, cx + 4, baseY - 19, 7.5, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Subtle rust scuffing on greaves
  ctx.fillStyle = 'rgba(146, 64, 14, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx - 8, baseY - 10, 2.2, 1.4, 0.2, 0, Math.PI * 2);
  ctx.ellipse(cx + 8, baseY - 11, 2.4, 1.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // ── 3. Tattered war-tabard & heavy armored cuirass ────────────────────────
  // Short dark-teal tattered tabard behind/between legs
  const tabardGrad = ctx.createLinearGradient(cx - 10, baseY - 28, cx + 10, baseY - 11);
  tabardGrad.addColorStop(0, '#0f3b3e');
  tabardGrad.addColorStop(1, '#04161a');
  ctx.fillStyle = tabardGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY - 26);
  ctx.lineTo(cx + 10, baseY - 26);
  ctx.lineTo(cx + 11, baseY - 13);
  ctx.lineTo(cx + 4, baseY - 10);
  ctx.lineTo(cx, baseY - 15);
  ctx.lineTo(cx - 5, baseY - 10);
  ctx.lineTo(cx - 11, baseY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Broad, chunky breastplate
  const chestGrad = ctx.createLinearGradient(cx - 14, baseY - 48, cx + 14, baseY - 24);
  chestGrad.addColorStop(0, '#36585e');
  chestGrad.addColorStop(0.5, '#1e353b');
  chestGrad.addColorStop(1, '#0d1b21');

  ctx.fillStyle = chestGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 14, baseY - 46);
  ctx.lineTo(cx + 14, baseY - 46);
  ctx.lineTo(cx + 12, baseY - 26);
  ctx.quadraticCurveTo(cx, baseY - 22, cx - 12, baseY - 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Beveled chest ridge & rust patch
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 44);
  ctx.lineTo(cx, baseY - 26);
  ctx.stroke();

  ctx.fillStyle = 'rgba(120, 53, 15, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx - 7, baseY - 33, 3.2, 2.2, 0.3, 0, Math.PI * 2);
  ctx.ellipse(cx + 6, baseY - 38, 2.8, 1.8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cyan runic chest sigil
  ctx.save();
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 5;
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 41);
  ctx.lineTo(cx - 3.5, baseY - 35);
  ctx.lineTo(cx, baseY - 29);
  ctx.lineTo(cx + 3.5, baseY - 35);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Heavy riveted waist belt
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  roundedRectPath(ctx, cx - 12.5, baseY - 27, 25, 4.5, 1.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  roundedRectPath(ctx, cx - 3, baseY - 27.5, 6, 5.5, 1.2);
  ctx.fill();
  ctx.stroke();

  // ── 4. Glowing cyan runic trident-spear (held diagonally forward) ─────────
  ctx.save();
  const spearStartX = cx - 15;
  const spearStartY = baseY - 8;
  const spearEndX = cx + 19;
  const spearEndY = baseY - 54;

  // Bold outer ink shaft
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(spearStartX, spearStartY);
  ctx.lineTo(spearEndX, spearEndY);
  ctx.stroke();

  // Dark-iron shaft core
  const shaftGrad = ctx.createLinearGradient(spearStartX, spearStartY, spearEndX, spearEndY);
  shaftGrad.addColorStop(0, '#1e293b');
  shaftGrad.addColorStop(0.5, '#334155');
  shaftGrad.addColorStop(1, '#64748b');
  ctx.strokeStyle = shaftGrad;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(spearStartX, spearStartY);
  ctx.lineTo(spearEndX, spearEndY);
  ctx.stroke();

  // Glowing cyan runic bands along shaft
  ctx.save();
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 4;
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.6;
  for (const t of [0.32, 0.56, 0.78]) {
    const rx = spearStartX + (spearEndX - spearStartX) * t;
    const ry = spearStartY + (spearEndY - spearStartY) * t;
    ctx.beginPath();
    ctx.moveTo(rx - 2, ry - 1.5);
    ctx.lineTo(rx + 2, ry + 1.5);
    ctx.stroke();
  }
  ctx.restore();

  // Trident head in local spear-tip space
  ctx.translate(spearEndX, spearEndY);
  ctx.rotate(Math.atan2(spearEndY - spearStartY, spearEndX - spearStartX));

  // Rusted-iron / brass runic collar
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  roundedRectPath(ctx, -3.5, -4.5, 6, 9, 1.5);
  ctx.fill();
  ctx.stroke();

  // Glowing cyan trident prongs
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 9;

  const tridentGrad = ctx.createLinearGradient(0, 0, 17, 0);
  tridentGrad.addColorStop(0, '#0891b2');
  tridentGrad.addColorStop(0.55, '#22d3ee');
  tridentGrad.addColorStop(1, '#ecfeff');

  ctx.fillStyle = tridentGrad;
  ctx.strokeStyle = '#083344';
  ctx.lineWidth = 1.3;

  // Center runic spearhead
  ctx.beginPath();
  ctx.moveTo(1.5, -2.5);
  ctx.lineTo(16.5, 0);
  ctx.lineTo(1.5, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper curved prong
  ctx.beginPath();
  ctx.moveTo(0.5, -3);
  ctx.quadraticCurveTo(4, -9.5, 13, -6.5);
  ctx.quadraticCurveTo(7, -5, 3, -1.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower curved prong
  ctx.beginPath();
  ctx.moveTo(0.5, 3);
  ctx.quadraticCurveTo(4, 9.5, 13, 6.5);
  ctx.quadraticCurveTo(7, 5, 3, 1.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // ── 5. Chunky armored gauntlets gripping spear ────────────────────────────
  ctx.fillStyle = '#28454c';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  // Back hand
  roundedRectPath(ctx, cx - 10, baseY - 29, 7, 7, 2.5);
  ctx.fill();
  ctx.stroke();
  // Front hand
  roundedRectPath(ctx, cx + 6, baseY - 41, 7.5, 7, 2.5);
  ctx.fill();
  ctx.stroke();

  // ── 6. Heavy Swordigo-style shoulder pauldrons ────────────────────────────
  const pauldronGradL = ctx.createLinearGradient(cx - 21, baseY - 53, cx - 4, baseY - 35);
  pauldronGradL.addColorStop(0, '#466d73');
  pauldronGradL.addColorStop(0.55, '#223b42');
  pauldronGradL.addColorStop(1, '#0d1920');

  // Left (leading) heavy pauldron
  ctx.fillStyle = pauldronGradL;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 20, baseY - 37);
  ctx.quadraticCurveTo(cx - 21, baseY - 53, cx - 8, baseY - 52);
  ctx.lineTo(cx - 2, baseY - 43);
  ctx.quadraticCurveTo(cx - 10, baseY - 34, cx - 20, baseY - 37);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered lower pauldron lames
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 41);
  ctx.quadraticCurveTo(cx - 10, baseY - 39, cx - 4, baseY - 42);
  ctx.stroke();

  // Cyan rim highlight on left pauldron
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 44);
  ctx.quadraticCurveTo(cx - 16, baseY - 51, cx - 8, baseY - 50.5);
  ctx.stroke();

  // Rust & rivets on left pauldron
  ctx.fillStyle = 'rgba(146, 64, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx - 13, baseY - 45, 2.6, 1.7, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx - 15, baseY - 39.5, 1.2, 0, Math.PI * 2);
  ctx.arc(cx - 9, baseY - 39.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Right (trailing) heavy pauldron
  const pauldronGradR = ctx.createLinearGradient(cx + 3, baseY - 51, cx + 19, baseY - 36);
  pauldronGradR.addColorStop(0, '#3a5d63');
  pauldronGradR.addColorStop(0.6, '#1c3238');
  pauldronGradR.addColorStop(1, '#0b161c');

  ctx.fillStyle = pauldronGradR;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx + 3, baseY - 43);
  ctx.lineTo(cx + 9, baseY - 51);
  ctx.quadraticCurveTo(cx + 20, baseY - 51, cx + 19, baseY - 37);
  ctx.quadraticCurveTo(cx + 10, baseY - 35, cx + 3, baseY - 43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(cx + 10, baseY - 39.5, 1.2, 0, Math.PI * 2);
  ctx.arc(cx + 15, baseY - 39.5, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // ── 7. Rusted dull-teal/iron helm with glowing cyan visor slit ────────────
  const helmGrad = ctx.createLinearGradient(cx - 11, baseY - 70, cx + 11, baseY - 46);
  helmGrad.addColorStop(0, '#496e73');
  helmGrad.addColorStop(0.45, '#243c42');
  helmGrad.addColorStop(1, '#0c161c');

  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(cx - 11, baseY - 47);
  ctx.lineTo(cx - 11.5, baseY - 60);
  ctx.quadraticCurveTo(cx - 11, baseY - 70, cx, baseY - 70);
  ctx.quadraticCurveTo(cx + 11.5, baseY - 70, cx + 12, baseY - 60);
  ctx.lineTo(cx + 11, baseY - 47);
  ctx.quadraticCurveTo(cx, baseY - 43, cx - 11, baseY - 47);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rust corrosion patches on helm
  ctx.fillStyle = 'rgba(146, 64, 14, 0.52)';
  ctx.beginPath();
  ctx.ellipse(cx - 6, baseY - 63, 3, 1.8, -0.3, 0, Math.PI * 2);
  ctx.ellipse(cx + 7, baseY - 51, 2.5, 1.6, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Top-left cyan rim highlight on helm dome
  ctx.strokeStyle = 'rgba(165, 243, 252, 0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 9.5, baseY - 61);
  ctx.quadraticCurveTo(cx - 8, baseY - 68, cx + 1, baseY - 68.5);
  ctx.stroke();

  // Angled brow ridge
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 9, baseY - 58.5);
  ctx.lineTo(cx + 1, baseY - 56.5);
  ctx.lineTo(cx + 10, baseY - 58.5);
  ctx.stroke();

  // Recessed dark visor slit
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 7.5, baseY - 56.5);
  ctx.lineTo(cx + 8.5, baseY - 56.5);
  ctx.lineTo(cx + 7.5, baseY - 52);
  ctx.lineTo(cx - 6.5, baseY - 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan visor slit energy
  ctx.save();
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(cx - 6, baseY - 55.2);
  ctx.lineTo(cx + 7, baseY - 55.2);
  ctx.lineTo(cx + 6.2, baseY - 53);
  ctx.lineTo(cx - 5.2, baseY - 53);
  ctx.closePath();
  ctx.fill();

  // Bright cyan-white inner core
  ctx.fillStyle = '#ecfeff';
  ctx.fillRect(cx - 4, baseY - 54.6, 9, 1.1);
  ctx.restore();

  // Breathing grille slits below visor
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.3;
  for (const dx of [-3.5, 0, 3.5]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx + 0.5, baseY - 50.5);
    ctx.lineTo(cx + dx + 0.5, baseY - 47);
    ctx.stroke();
  }

  tex.refresh();
}
