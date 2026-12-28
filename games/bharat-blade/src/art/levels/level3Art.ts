import Phaser from 'phaser';

function drawMalignantSpot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
): void {
  const glow = ctx.createRadialGradient(x, y, 0.2, x, y, r * 2.5);
  glow.addColorStop(0, 'rgba(245, 208, 254, 0.95)');
  glow.addColorStop(0.45, 'rgba(192, 132, 252, 0.55)');
  glow.addColorStop(1, 'rgba(126, 34, 206, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e879f9';
  ctx.strokeStyle = '#3b0764';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fdf4ff';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y - r * 0.25, Math.max(0.6, r * 0.4), 0, Math.PI * 2);
  ctx.fill();
}

function drawRunicHookBlade(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  dir: -1 | 1
): void {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.scale(dir, 1);

  // Subtle violet blade aura
  const aura = ctx.createRadialGradient(8, -13, 2, 8, -13, 16);
  aura.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
  aura.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(8, -13, 16, 0, Math.PI * 2);
  ctx.fill();

  // Jagged shadow-iron hilt & guard
  ctx.fillStyle = '#1b0c2e';
  ctx.strokeStyle = '#06020c';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.lineTo(2, -3);
  ctx.lineTo(1.6, 6);
  ctx.lineTo(-1.6, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4c1d95';
  ctx.beginPath();
  ctx.moveTo(-5, -4);
  ctx.lineTo(5.5, -5.5);
  ctx.lineTo(3.5, -2.5);
  ctx.lineTo(-3.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wicked curved corruptor hook-blade
  const bladeGrad = ctx.createLinearGradient(0, -4, 15, -25);
  bladeGrad.addColorStop(0, '#1e1035');
  bladeGrad.addColorStop(0.45, '#581c87');
  bladeGrad.addColorStop(0.8, '#a855f7');
  bladeGrad.addColorStop(1, '#f3e8ff');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = '#07020e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-1, -4.5);
  ctx.quadraticCurveTo(4, -18, 14.5, -25);
  ctx.quadraticCurveTo(10.5, -16, 15.5, -13.5);
  ctx.quadraticCurveTo(8, -11.5, 3, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing runic edge & etched runes
  ctx.strokeStyle = '#f5d0fe';
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(0.2, -5.8);
  ctx.quadraticCurveTo(5.2, -17.2, 13.6, -23.6);
  ctx.stroke();

  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(3.8, -9.2);
  ctx.lineTo(6.2, -10.8);
  ctx.moveTo(5.8, -12.6);
  ctx.lineTo(8.5, -14.2);
  ctx.moveTo(7.8, -15.8);
  ctx.lineTo(10.4, -17.4);
  ctx.stroke();

  ctx.restore();
}

function drawClawedLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: -1 | 1
): void {
  const legGrad = ctx.createLinearGradient(x - 4, y - 18, x + 4, y);
  legGrad.addColorStop(0, '#2e1065');
  legGrad.addColorStop(0.55, '#17082e');
  legGrad.addColorStop(1, '#090314');

  ctx.fillStyle = legGrad;
  ctx.strokeStyle = '#06020c';
  ctx.lineWidth = 1.4;

  // Digitigrade shadow-beast leg
  ctx.beginPath();
  ctx.moveTo(x - 4.5, y - 17);
  ctx.lineTo(x + 4.5, y - 17);
  ctx.quadraticCurveTo(x + dir * 5.5, y - 9, x + dir * 2.2, y - 4);
  ctx.lineTo(x + dir * 6.5, y + 1);
  ctx.lineTo(x + dir * 2, y + 0.5);
  ctx.lineTo(x + dir * 0.5, y + 2.2);
  ctx.lineTo(x - dir * 2.5, y + 0.5);
  ctx.lineTo(x - dir * 5.5, y + 1.5);
  ctx.quadraticCurveTo(x - dir * 3.5, y - 6, x - 4.5, y - 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Violet rim highlight on shin
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(x + dir * 2.5, y - 14);
  ctx.quadraticCurveTo(x + dir * 4.2, y - 8.5, x + dir * 1.8, y - 4);
  ctx.stroke();
}

export function registerLevel3Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl3')) return;

  const w = 64;
  const h = 76;
  const tex = scene.textures.createCanvas('enemy_lvl3', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2;
  const baseY = h - 5;

  // 1. Jagged dark-purple smoky aura behind the creature
  const auraGlow = ctx.createRadialGradient(cx, baseY - 34, 6, cx, baseY - 34, 30);
  auraGlow.addColorStop(0, 'rgba(147, 51, 234, 0.45)');
  auraGlow.addColorStop(0.6, 'rgba(88, 28, 135, 0.25)');
  auraGlow.addColorStop(1, 'rgba(20, 8, 36, 0)');
  ctx.fillStyle = auraGlow;
  ctx.beginPath();
  ctx.arc(cx, baseY - 34, 30, 0, Math.PI * 2);
  ctx.fill();

  const smokeGrad = ctx.createLinearGradient(cx, baseY - 68, cx, baseY - 10);
  smokeGrad.addColorStop(0, 'rgba(126, 34, 206, 0.65)');
  smokeGrad.addColorStop(0.5, 'rgba(59, 7, 100, 0.78)');
  smokeGrad.addColorStop(1, 'rgba(15, 5, 29, 0.25)');
  ctx.fillStyle = smokeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY - 62);
  ctx.lineTo(cx - 4, baseY - 68);
  ctx.lineTo(cx + 2, baseY - 63);
  ctx.lineTo(cx + 9, baseY - 67);
  ctx.lineTo(cx + 15, baseY - 56);
  ctx.lineTo(cx + 24, baseY - 52);
  ctx.lineTo(cx + 20, baseY - 40);
  ctx.lineTo(cx + 27, baseY - 31);
  ctx.lineTo(cx + 19, baseY - 22);
  ctx.lineTo(cx + 22, baseY - 12);
  ctx.lineTo(cx + 10, baseY - 17);
  ctx.lineTo(cx, baseY - 11);
  ctx.lineTo(cx - 10, baseY - 17);
  ctx.lineTo(cx - 22, baseY - 12);
  ctx.lineTo(cx - 19, baseY - 22);
  ctx.lineTo(cx - 27, baseY - 31);
  ctx.lineTo(cx - 20, baseY - 40);
  ctx.lineTo(cx - 24, baseY - 52);
  ctx.lineTo(cx - 15, baseY - 56);
  ctx.closePath();
  ctx.fill();

  // 2. Clawed digitigrade shadow legs
  drawClawedLeg(ctx, cx - 9, baseY, -1);
  drawClawedLeg(ctx, cx + 9, baseY, 1);

  // 3. Twin glowing runic hook-blades
  drawRunicHookBlade(ctx, cx - 19, baseY - 26, -1);
  drawRunicHookBlade(ctx, cx + 19, baseY - 26, 1);

  // 4. Hunched, menacing shadow-beast torso & spiky dorsal ridge
  const bodyGrad = ctx.createLinearGradient(cx - 18, baseY - 60, cx + 18, baseY - 14);
  bodyGrad.addColorStop(0, '#3b165e');
  bodyGrad.addColorStop(0.45, '#1b0b30');
  bodyGrad.addColorStop(1, '#090312');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#06020b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 55);
  ctx.lineTo(cx - 5, baseY - 62);
  ctx.lineTo(cx, baseY - 57);
  ctx.lineTo(cx + 5, baseY - 62);
  ctx.lineTo(cx + 12, baseY - 55);
  ctx.quadraticCurveTo(cx + 22, baseY - 44, cx + 20, baseY - 27);
  ctx.lineTo(cx + 13, baseY - 29);
  ctx.lineTo(cx + 10, baseY - 16);
  ctx.lineTo(cx, baseY - 13);
  ctx.lineTo(cx - 10, baseY - 16);
  ctx.lineTo(cx - 13, baseY - 29);
  ctx.lineTo(cx - 20, baseY - 27);
  ctx.quadraticCurveTo(cx - 22, baseY - 44, cx - 12, baseY - 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Violet rim-lighting on hunched shoulders
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - 18, baseY - 38);
  ctx.quadraticCurveTo(cx - 17, baseY - 51, cx - 7, baseY - 58);
  ctx.moveTo(cx + 18, baseY - 38);
  ctx.quadraticCurveTo(cx + 17, baseY - 51, cx + 7, baseY - 58);
  ctx.stroke();

  // 5. Glowing malignant violet spots across hunched shoulders & chest
  drawMalignantSpot(ctx, cx - 12, baseY - 44, 2.2);
  drawMalignantSpot(ctx, cx + 12, baseY - 44, 2.2);
  drawMalignantSpot(ctx, cx - 7, baseY - 31, 1.8);
  drawMalignantSpot(ctx, cx + 8, baseY - 28, 1.6);
  drawMalignantSpot(ctx, cx, baseY - 22, 2.0);

  // 6. Sunken, forward-hunched horned shadow head
  const headGrad = ctx.createLinearGradient(cx, baseY - 59, cx, baseY - 36);
  headGrad.addColorStop(0, '#2e1065');
  headGrad.addColorStop(0.55, '#130624');
  headGrad.addColorStop(1, '#07020e');
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = '#05010a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Jagged left & right shadow horns
  ctx.moveTo(cx - 12, baseY - 49);
  ctx.lineTo(cx - 15, baseY - 59);
  ctx.lineTo(cx - 6, baseY - 53);
  ctx.lineTo(cx, baseY - 55);
  ctx.lineTo(cx + 6, baseY - 53);
  ctx.lineTo(cx + 15, baseY - 59);
  ctx.lineTo(cx + 12, baseY - 49);
  ctx.quadraticCurveTo(cx + 11, baseY - 38, cx, baseY - 36);
  ctx.quadraticCurveTo(cx - 11, baseY - 38, cx - 12, baseY - 49);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brow rim-light & central forehead malignant node
  ctx.strokeStyle = '#d8b4fe';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 56);
  ctx.lineTo(cx - 7, baseY - 52);
  ctx.moveTo(cx + 13, baseY - 56);
  ctx.lineTo(cx + 7, baseY - 52);
  ctx.stroke();

  drawMalignantSpot(ctx, cx, baseY - 50, 1.4);

  // 7. Piercing glowing violet eyes
  const drawEye = (ex: number, ey: number, dir: -1 | 1): void => {
    const glow = ctx.createRadialGradient(ex, ey, 0.4, ex, ey, 6);
    glow.addColorStop(0, 'rgba(245, 208, 254, 0.95)');
    glow.addColorStop(0.45, 'rgba(192, 132, 252, 0.5)');
    glow.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ex, ey, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fdf4ff';
    ctx.beginPath();
    ctx.moveTo(ex + dir * 3.6, ey - 1.8);
    ctx.lineTo(ex - dir * 2.8, ey + 0.6);
    ctx.lineTo(ex + dir * 1.4, ey + 1.6);
    ctx.closePath();
    ctx.fill();
  };

  drawEye(cx - 4.4, baseY - 44.5, -1);
  drawEye(cx + 4.4, baseY - 44.5, 1);

  // Jagged shadowy maw/fangs
  ctx.fillStyle = '#c084fc';
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, baseY - 40);
  ctx.lineTo(cx - 3, baseY - 38.2);
  ctx.lineTo(cx - 1.5, baseY - 40);
  ctx.lineTo(cx, baseY - 38);
  ctx.lineTo(cx + 1.5, baseY - 40);
  ctx.lineTo(cx + 3, baseY - 38.2);
  ctx.lineTo(cx + 4.5, baseY - 40);
  ctx.closePath();
  ctx.fill();

  tex.refresh();
}
