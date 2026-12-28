import Phaser from 'phaser';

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

function drawCorruptionVein(
  ctx: CanvasRenderingContext2D,
  points: ReadonlyArray<readonly [number, number]>,
  width: number
): void {
  if (points.length < 2) return;

  const trace = (): void => {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
  ctx.lineWidth = width + 2.2;
  trace();
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = width + 0.6;
  trace();
  ctx.stroke();

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = Math.max(0.7, width * 0.55);
  trace();
  ctx.stroke();
}

function drawEclipseWing(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  dir: -1 | 1
): void {
  const sx = (dx: number): number => originX + dx * dir;

  // Dark eclipse wing membrane
  const memGrad = ctx.createLinearGradient(
    sx(0),
    originY - 24,
    sx(32),
    originY + 20
  );
  memGrad.addColorStop(0, '#3b0718');
  memGrad.addColorStop(0.45, '#1a0610');
  memGrad.addColorStop(1, '#07050a');

  ctx.fillStyle = memGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sx(2), originY - 2);
  ctx.lineTo(sx(14), originY - 22);
  ctx.lineTo(sx(28), originY - 28);
  ctx.lineTo(sx(33), originY - 12);
  ctx.lineTo(sx(27), originY - 14);
  ctx.lineTo(sx(30), originY + 3);
  ctx.lineTo(sx(22), originY - 2);
  ctx.lineTo(sx(23), originY + 14);
  ctx.lineTo(sx(14), originY + 7);
  ctx.lineTo(sx(12), originY + 18);
  ctx.lineTo(sx(3), originY + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wing bone ribs & upper talon
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sx(2), originY - 2);
  ctx.lineTo(sx(14), originY - 22);
  ctx.lineTo(sx(28), originY - 28);
  ctx.moveTo(sx(14), originY - 21);
  ctx.lineTo(sx(27), originY - 14);
  ctx.moveTo(sx(14), originY - 21);
  ctx.lineTo(sx(22), originY - 2);
  ctx.moveTo(sx(14), originY - 21);
  ctx.lineTo(sx(14), originY + 7);
  ctx.stroke();

  // Crimson-gold eclipse rim along upper wing ridge
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(sx(4), originY - 4);
  ctx.lineTo(sx(14), originY - 21);
  ctx.lineTo(sx(27), originY - 27);
  ctx.stroke();

  // Glowing wing-joint node
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(sx(14), originY - 21, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Registers custom Level 9 (Pir Panjal Ascent) art textures:
 * - 'enemy_lvl9': Winged Corruptor Lord (80x88)
 */
export function registerLevel9Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl9')) return;

  const w = 80;
  const h = 88;
  const tex = scene.textures.createCanvas('enemy_lvl9', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 36;
  const baseY = 85;

  // Subtle shadow-eclipse aura behind the Corruptor Lord
  const backAura = ctx.createRadialGradient(cx, baseY - 46, 4, cx, baseY - 46, 34);
  backAura.addColorStop(0, 'rgba(185, 28, 28, 0.32)');
  backAura.addColorStop(0.6, 'rgba(88, 28, 135, 0.14)');
  backAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = backAura;
  ctx.beginPath();
  ctx.arc(cx, baseY - 46, 34, 0, Math.PI * 2);
  ctx.fill();

  // Jagged bat-like eclipse wings behind armor
  drawEclipseWing(ctx, cx - 6, baseY - 48, -1);
  drawEclipseWing(ctx, cx + 6, baseY - 48, 1);

  // Tattered shadow-knight lower war-skirt / cloak
  const cloakGrad = ctx.createLinearGradient(cx - 16, baseY - 32, cx + 16, baseY - 4);
  cloakGrad.addColorStop(0, '#2b0912');
  cloakGrad.addColorStop(0.6, '#12050a');
  cloakGrad.addColorStop(1, '#060509');
  ctx.fillStyle = cloakGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 15, baseY - 28);
  ctx.lineTo(cx - 21, baseY - 7);
  ctx.lineTo(cx - 13, baseY - 12);
  ctx.lineTo(cx - 7, baseY - 5);
  ctx.lineTo(cx, baseY - 11);
  ctx.lineTo(cx + 8, baseY - 5);
  ctx.lineTo(cx + 18, baseY - 9);
  ctx.lineTo(cx + 14, baseY - 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy obsidian greaves & spiked sabatons
  const legGrad = ctx.createLinearGradient(cx - 15, baseY - 26, cx + 15, baseY);
  legGrad.addColorStop(0, '#33333d');
  legGrad.addColorStop(0.45, '#14141a');
  legGrad.addColorStop(1, '#060609');
  ctx.fillStyle = legGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.9;

  drawRoundedRect(ctx, cx - 15, baseY - 25, 11.5, 23, 3);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, cx + 3.5, baseY - 25, 11.5, 23, 3);
  ctx.fill();
  ctx.stroke();

  // Corruption veins on greaves & knee-plates
  drawCorruptionVein(
    ctx,
    [
      [cx - 10, baseY - 21],
      [cx - 8, baseY - 15],
      [cx - 11, baseY - 9],
    ],
    1.1
  );
  drawCorruptionVein(
    ctx,
    [
      [cx + 9, baseY - 21],
      [cx + 11, baseY - 15],
      [cx + 8, baseY - 9],
    ],
    1.1
  );

  // Broad obsidian breastplate
  const armorGrad = ctx.createLinearGradient(cx - 20, baseY - 62, cx + 20, baseY - 24);
  armorGrad.addColorStop(0, '#3f3f4a');
  armorGrad.addColorStop(0.35, '#18181f');
  armorGrad.addColorStop(1, '#07070b');
  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 19, baseY - 56);
  ctx.lineTo(cx - 10, baseY - 63);
  ctx.lineTo(cx + 10, baseY - 63);
  ctx.lineTo(cx + 19, baseY - 56);
  ctx.lineTo(cx + 15, baseY - 24);
  ctx.lineTo(cx, baseY - 21);
  ctx.lineTo(cx - 15, baseY - 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crimson-gold corruption veins branching across chestplate
  drawCorruptionVein(
    ctx,
    [
      [cx, baseY - 43],
      [cx - 7, baseY - 49],
      [cx - 14, baseY - 54],
    ],
    1.3
  );
  drawCorruptionVein(
    ctx,
    [
      [cx, baseY - 43],
      [cx + 7, baseY - 49],
      [cx + 14, baseY - 54],
    ],
    1.3
  );
  drawCorruptionVein(
    ctx,
    [
      [cx, baseY - 43],
      [cx - 5, baseY - 34],
      [cx - 9, baseY - 28],
    ],
    1.1
  );
  drawCorruptionVein(
    ctx,
    [
      [cx, baseY - 43],
      [cx + 5, baseY - 34],
      [cx + 9, baseY - 28],
    ],
    1.1
  );

  // Central eclipse corruption core on chest
  const coreX = cx;
  const coreY = baseY - 43;
  const coreGlow = ctx.createRadialGradient(coreX, coreY, 1, coreX, coreY, 9);
  coreGlow.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
  coreGlow.addColorStop(0.45, 'rgba(239, 68, 68, 0.75)');
  coreGlow.addColorStop(1, 'rgba(185, 28, 28, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(coreX, coreY, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#050508';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(coreX, coreY, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Armored waist belt & crimson buckle
  ctx.fillStyle = '#450a0a';
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, cx - 16, baseY - 28, 32, 5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(cx - 3.5, baseY - 27.5, 7, 4);

  // Spiked obsidian pauldrons with corruption trim
  const drawPauldron = (dir: -1 | 1): void => {
    const sx = (dx: number): number => cx + dx * dir;
    ctx.fillStyle = '#18181f';
    ctx.strokeStyle = '#040407';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sx(8), baseY - 58);
    ctx.lineTo(sx(18), baseY - 66);
    ctx.lineTo(sx(27), baseY - 58);
    ctx.lineTo(sx(22), baseY - 46);
    ctx.lineTo(sx(13), baseY - 49);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawCorruptionVein(
      ctx,
      [
        [sx(12), baseY - 55],
        [sx(18), baseY - 61],
        [sx(24), baseY - 56],
      ],
      1.0
    );
  };
  drawPauldron(-1);
  drawPauldron(1);

  // Horned shadow-knight helm
  const helmGrad = ctx.createLinearGradient(cx - 10, baseY - 79, cx + 10, baseY - 58);
  helmGrad.addColorStop(0, '#3f3f4a');
  helmGrad.addColorStop(0.5, '#18181f');
  helmGrad.addColorStop(1, '#07070b');
  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY - 60);
  ctx.lineTo(cx - 11, baseY - 72);
  ctx.lineTo(cx, baseY - 79);
  ctx.lineTo(cx + 11, baseY - 72);
  ctx.lineTo(cx + 10, baseY - 60);
  ctx.lineTo(cx, baseY - 57);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Helm brow ridge
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - 8, baseY - 71);
  ctx.lineTo(cx, baseY - 68);
  ctx.lineTo(cx + 8, baseY - 71);
  ctx.stroke();

  // Sweeping jagged demon-knight horns
  const drawHorn = (dir: -1 | 1): void => {
    const sx = (dx: number): number => cx + dx * dir;
    ctx.fillStyle = '#09090d';
    ctx.strokeStyle = '#040407';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx(8), baseY - 71);
    ctx.quadraticCurveTo(sx(19), baseY - 76, sx(22), baseY - 84);
    ctx.quadraticCurveTo(sx(14), baseY - 80, sx(6), baseY - 75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sx(20), baseY - 82);
    ctx.quadraticCurveTo(sx(14), baseY - 78, sx(8), baseY - 74);
    ctx.stroke();
  };
  drawHorn(-1);
  drawHorn(1);

  // Piercing crimson-gold eyes
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(cx - 7, baseY - 69);
  ctx.lineTo(cx - 2, baseY - 67.5);
  ctx.lineTo(cx - 3, baseY - 65.5);
  ctx.lineTo(cx - 7, baseY - 66.5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 7, baseY - 69);
  ctx.lineTo(cx + 2, baseY - 67.5);
  ctx.lineTo(cx + 3, baseY - 65.5);
  ctx.lineTo(cx + 7, baseY - 66.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(cx - 5.2, baseY - 68, 2.2, 1.4);
  ctx.fillRect(cx + 3.2, baseY - 68, 2.2, 1.4);

  // Back & front gauntlets
  ctx.fillStyle = '#18181f';
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.7;
  drawRoundedRect(ctx, cx - 25, baseY - 46, 9, 14, 3);
  ctx.fill();
  ctx.stroke();

  drawRoundedRect(ctx, cx + 14, baseY - 46, 10, 14, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(cx + 14, baseY - 44, 10, 2.8);

  // Blazing crimson runic greatsword
  ctx.save();
  ctx.translate(cx + 21, baseY - 38);
  ctx.rotate(-0.44);

  // Pommel & grip
  ctx.fillStyle = '#18181f';
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.5;
  ctx.fillRect(-2.5, 2, 5, 11);
  ctx.strokeRect(-2.5, 2, 5, 11);

  // Spiked obsidian-crimson crossguard
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(-11, -1);
  ctx.lineTo(-4, 1);
  ctx.lineTo(4, 1);
  ctx.lineTo(11, -1);
  ctx.lineTo(7, 4.5);
  ctx.lineTo(-7, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 2, 2, 0, Math.PI * 2);
  ctx.fill();

  // Outer blazing crimson aura
  const bladeAura = ctx.createLinearGradient(0, -47, 0, 0);
  bladeAura.addColorStop(0, 'rgba(253, 224, 71, 0.65)');
  bladeAura.addColorStop(0.45, 'rgba(239, 68, 68, 0.52)');
  bladeAura.addColorStop(1, 'rgba(185, 28, 28, 0.18)');
  ctx.fillStyle = bladeAura;
  ctx.beginPath();
  ctx.moveTo(-7.5, 0);
  ctx.lineTo(-6, -37);
  ctx.lineTo(0, -48);
  ctx.lineTo(6, -37);
  ctx.lineTo(7.5, 0);
  ctx.closePath();
  ctx.fill();

  // Runic greatsword blade
  const bladeGrad = ctx.createLinearGradient(-4.5, 0, 4.5, -44);
  bladeGrad.addColorStop(0, '#18181b');
  bladeGrad.addColorStop(0.38, '#991b1b');
  bladeGrad.addColorStop(0.75, '#ef4444');
  bladeGrad.addColorStop(1, '#fef08a');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = '#040407';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-4.8, 0);
  ctx.lineTo(-4, -35);
  ctx.lineTo(0, -45);
  ctx.lineTo(4, -35);
  ctx.lineTo(4.8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing runic glyphs along the blade fuller
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -37);
  ctx.moveTo(-2, -10);
  ctx.lineTo(2, -13);
  ctx.moveTo(-2, -19);
  ctx.lineTo(2, -22);
  ctx.moveTo(-2, -28);
  ctx.lineTo(2, -31);
  ctx.stroke();

  ctx.restore();

  tex.refresh();
}
