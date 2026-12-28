import Phaser from 'phaser';
import { registerLevel1Art } from './levels/level1Art';
import { registerLevel2Art } from './levels/level2Art';
import { registerLevel3Art } from './levels/level3Art';
import { registerLevel4Art } from './levels/level4Art';
import { registerLevel5Art } from './levels/level5Art';
import { registerLevel6Art } from './levels/level6Art';
import { registerLevel7Art } from './levels/level7Art';
import { registerLevel8Art } from './levels/level8Art';
import { registerLevel9Art } from './levels/level9Art';
import { registerLevel10Art } from './levels/level10Art';

type DrawFn = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

function makeTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: DrawFn
): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);
  draw(ctx, w, h);
  tex.refresh();
}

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

interface VeerPose {
  bobY: number;
  legSpread: number;
  leanX: number;
  scarfWave: number;
  swordAngle: number;
  swordForward: number;
  rollSpin?: boolean;
  crouch?: boolean;
}

/**
 * Draws Veer — Indian Himalayan Warrior in saffron Pagri turban with brass kalgi,
 * indigo & maroon Kashmiri wool Pheran with gold Tilla embroidery, flowing saffron
 * kamarband sash, round brass Dhal shield, and broad Indian Khanda/Talwar blade.
 */
function drawVeer(ctx: CanvasRenderingContext2D, pose: VeerPose): void {
  if (pose.rollSpin) {
    const cx = 32;
    const cy = 40;
    ctx.save();
    ctx.translate(cx, cy);

    // Flowing saffron-crimson sash trail
    const trailGrad = ctx.createLinearGradient(-28, -10, 8, 6);
    trailGrad.addColorStop(0, 'rgba(249, 115, 22, 0.12)');
    trailGrad.addColorStop(0.55, '#ea580c');
    trailGrad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = trailGrad;
    ctx.beginPath();
    ctx.ellipse(-11, -6, 19, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Curled indigo Pheran ball with crisp dark outline
    ctx.fillStyle = '#090912';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    const bodyGrad = ctx.createRadialGradient(-5, -6, 2, 0, 0, 16);
    bodyGrad.addColorStop(0, '#3730a3');
    bodyGrad.addColorStop(0.55, '#1e2952');
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();

    // Saffron turban wrap flash
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-2, -3, 12, 3.3, 5.7);
    ctx.stroke();

    // Brass Dhal shield rim flash
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(2, 2, 11, -0.5, 1.4);
    ctx.stroke();

    // Frosty rim highlight
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, -2.5, -0.4);
    ctx.stroke();

    ctx.restore();
    return;
  }

  const cx = 32 + pose.leanX;
  const baseY = 72 + pose.bobY;
  const crouchShift = pose.crouch ? 4 : 0;

  ctx.save();

  // Flowing saffron & gold-trimmed kamarband waist sash trailing behind
  const sashGrad = ctx.createLinearGradient(cx - 26, baseY - 38, cx - 2, baseY - 22);
  sashGrad.addColorStop(0, '#c2410c');
  sashGrad.addColorStop(0.55, '#f97316');
  sashGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = sashGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 5, baseY - 30 + crouchShift);
  ctx.quadraticCurveTo(
    cx - 19,
    baseY - 36 + pose.scarfWave * 0.7,
    cx - 28,
    baseY - 22 + pose.scarfWave
  );
  ctx.quadraticCurveTo(
    cx - 20,
    baseY - 17 + pose.scarfWave * 0.6,
    cx - 4,
    baseY - 23 + crouchShift
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold zari border on sash
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - 7, baseY - 27 + crouchShift);
  ctx.quadraticCurveTo(
    cx - 18,
    baseY - 30 + pose.scarfWave * 0.7,
    cx - 25,
    baseY - 22 + pose.scarfWave
  );
  ctx.stroke();

  // Back leg & snow-dusted leather jutti boot
  const backLegX = cx - 4 - pose.legSpread * 0.65;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, backLegX - 4, baseY - 22, 8, 17, 3);
  ctx.fill();
  ctx.stroke();

  // Back boot
  ctx.fillStyle = '#451a03';
  drawRoundedRect(ctx, backLegX - 5, baseY - 7, 10, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Front leg & boot
  const frontLegX = cx + 4 + pose.legSpread * 0.75;
  ctx.fillStyle = '#334155';
  drawRoundedRect(ctx, frontLegX - 4, baseY - 22, 8, 17, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  drawRoundedRect(ctx, frontLegX - 4, baseY - 7, 11, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Kashmiri wool Pheran tunic (rich dark indigo + deep maroon chest & hem)
  const pheranTop = baseY - 46 + crouchShift;
  const pheranGrad = ctx.createLinearGradient(cx - 12, pheranTop, cx + 12, baseY - 14);
  pheranGrad.addColorStop(0, '#312e81');
  pheranGrad.addColorStop(0.5, '#1e2952');
  pheranGrad.addColorStop(1, '#0f172a');

  ctx.fillStyle = pheranGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 10, pheranTop + 2);
  ctx.lineTo(cx + 10, pheranTop + 2);
  ctx.lineTo(cx + 13, baseY - 14);
  ctx.quadraticCurveTo(cx, baseY - 11, cx - 13, baseY - 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Deep maroon Kashmiri shawl-collar & central Tilla embroidery panel
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(cx - 8, pheranTop + 2);
  ctx.lineTo(cx + 8, pheranTop + 2);
  ctx.lineTo(cx + 4, pheranTop + 17);
  ctx.lineTo(cx - 4, pheranTop + 17);
  ctx.closePath();
  ctx.fill();

  // Gold Tilla embroidery trim along collar and bottom hem
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 7, pheranTop + 3);
  ctx.lineTo(cx, pheranTop + 15);
  ctx.lineTo(cx + 7, pheranTop + 3);
  ctx.moveTo(cx - 12, baseY - 16);
  ctx.lineTo(cx + 12, baseY - 16);
  ctx.stroke();

  // Frost-dusted fur trim on shoulders
  ctx.fillStyle = '#e2e8f0';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx - 9, pheranTop + 3, 5, 3, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx + 9, pheranTop + 3, 5, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Saffron waist belt (Kamarband)
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, cx - 11, baseY - 29 + crouchShift, 22, 5, 2);
  ctx.fill();
  ctx.stroke();

  // Brass belt clasp
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(cx + 2, baseY - 26.5 + crouchShift, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Off-arm carrying small round hammered brass Dhal (Indian shield)
  const shieldX = cx - 9;
  const shieldY = pheranTop + 13;
  ctx.fillStyle = '#090912';
  ctx.beginPath();
  ctx.arc(shieldX, shieldY, 8.5, 0, Math.PI * 2);
  ctx.fill();

  const dhalGrad = ctx.createRadialGradient(shieldX - 2, shieldY - 2, 1, shieldX, shieldY, 7.5);
  dhalGrad.addColorStop(0, '#fde047');
  dhalGrad.addColorStop(0.6, '#d97706');
  dhalGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = dhalGrad;
  ctx.beginPath();
  ctx.arc(shieldX, shieldY, 7.2, 0, Math.PI * 2);
  ctx.fill();

  // 4 brass shield studs & central boss
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(shieldX, shieldY, 2, 0, Math.PI * 2);
  ctx.arc(shieldX - 3.5, shieldY - 2, 0.9, 0, Math.PI * 2);
  ctx.arc(shieldX + 3.5, shieldY - 2, 0.9, 0, Math.PI * 2);
  ctx.arc(shieldX - 3.5, shieldY + 2, 0.9, 0, Math.PI * 2);
  ctx.arc(shieldX + 3.5, shieldY + 2, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Head & Face (warm bronze Indian complexion)
  const headY = pheranTop - 8;
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx + 1, headY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Determined eye & saffron Tilak on forehead
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(cx + 4, headY - 1, 3.5, 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx + 5.5, headY - 1, 1.5, 2);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(cx + 5.5, headY - 5, 1.6, 3);

  // Dark beard/jawline accent
  ctx.fillStyle = '#1e1b18';
  ctx.beginPath();
  ctx.arc(cx + 2, headY + 4, 5.5, 0.1, Math.PI - 0.1);
  ctx.fill();

  // Saffron-Orange Indian Pagri (Turban) with layered folds & brass Kalgi crest
  const pagriGrad = ctx.createLinearGradient(cx - 10, headY - 15, cx + 10, headY - 2);
  pagriGrad.addColorStop(0, '#f59e0b');
  pagriGrad.addColorStop(0.5, '#ea580c');
  pagriGrad.addColorStop(1, '#9a3412');
  ctx.fillStyle = pagriGrad;
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(cx, headY - 7, 11, 7.5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Turban diagonal folds
  ctx.strokeStyle = '#fdba74';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 8, headY - 8);
  ctx.quadraticCurveTo(cx, headY - 12, cx + 8, headY - 5);
  ctx.moveTo(cx - 7, headY - 4);
  ctx.quadraticCurveTo(cx + 1, headY - 8, cx + 9, headY - 9);
  ctx.stroke();

  // Brass Kalgi (royal feather plume crest) at front of Pagri
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx + 4, headY - 12);
  ctx.quadraticCurveTo(cx + 10, headY - 20, cx + 2, headY - 22);
  ctx.quadraticCurveTo(cx + 1, headY - 16, cx + 4, headY - 12);
  ctx.fill();
  ctx.stroke();

  // Sword Arm & Broad Indian Khanda / Rajput Talwar
  const handX = cx + 7 + pose.swordForward;
  const handY = pheranTop + 14;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(pose.swordAngle);

  // Brass Indian basket/knuckle-guard hilt
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#090912';
  ctx.lineWidth = 1.3;
  drawRoundedRect(ctx, -2, -5, 4, 10, 1.5);
  ctx.fill();
  ctx.stroke();

  // Knuckle bow
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  // Broad Khanda / curved Rajput Talwar blade
  const bladeGrad = ctx.createLinearGradient(2, -3, 27, 2);
  bladeGrad.addColorStop(0, '#cbd5e1');
  bladeGrad.addColorStop(0.55, '#f8fafc');
  bladeGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = bladeGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, -2.5);
  ctx.quadraticCurveTo(15, -3.5, 27, -5.5); // Broad flaring Khanda/Talwar tip
  ctx.lineTo(29, -1.5);
  ctx.quadraticCurveTo(16, 2, 2, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp fuller/highlight line
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(5, -0.5);
  ctx.lineTo(25, -2.5);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export function generateGameTextures(scene: Phaser.Scene): void {
  // ── 1. VEER (HERO) TEXTURES (64x76) ───────────────────────────────────────
  makeTexture(scene, 'player_idle_0', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 0,
      legSpread: 2,
      leanX: 0,
      scarfWave: 0,
      swordAngle: -0.25,
      swordForward: 0,
    })
  );
  makeTexture(scene, 'player_idle_1', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 1.5,
      legSpread: 2,
      leanX: 0,
      scarfWave: 2.5,
      swordAngle: -0.2,
      swordForward: 0,
    })
  );

  makeTexture(scene, 'player_run_0', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: -1,
      legSpread: 7,
      leanX: 2,
      scarfWave: -2,
      swordAngle: 0.25,
      swordForward: 1,
    })
  );
  makeTexture(scene, 'player_run_1', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 1,
      legSpread: 2,
      leanX: 2.5,
      scarfWave: 1,
      swordAngle: 0.35,
      swordForward: 0,
    })
  );
  makeTexture(scene, 'player_run_2', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: -1,
      legSpread: -6,
      leanX: 2,
      scarfWave: 3,
      swordAngle: 0.15,
      swordForward: 2,
    })
  );
  makeTexture(scene, 'player_run_3', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 1,
      legSpread: 1,
      leanX: 2.5,
      scarfWave: -1,
      swordAngle: 0.3,
      swordForward: 0,
    })
  );

  makeTexture(scene, 'player_jump', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: -3,
      legSpread: 4,
      leanX: 1,
      scarfWave: 5,
      swordAngle: -0.75,
      swordForward: 1,
    })
  );
  makeTexture(scene, 'player_fall', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 0,
      legSpread: 5,
      leanX: -1,
      scarfWave: -6,
      swordAngle: -1.1,
      swordForward: 0,
    })
  );
  makeTexture(scene, 'player_roll', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 0,
      legSpread: 0,
      leanX: 0,
      scarfWave: 0,
      swordAngle: 0,
      swordForward: 0,
      rollSpin: true,
    })
  );

  makeTexture(scene, 'player_attack_0', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 1,
      legSpread: 5,
      leanX: 3,
      scarfWave: -2,
      swordAngle: -1.35,
      swordForward: -2,
      crouch: true,
    })
  );
  makeTexture(scene, 'player_attack_1', 64, 76, (ctx) => {
    drawVeer(ctx, {
      bobY: 0,
      legSpread: 8,
      leanX: 5,
      scarfWave: -4,
      swordAngle: 0.15,
      swordForward: 5,
    });
    // Crisp golden-frost swing trail
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(40, 38, 21, -0.9, 0.55);
    ctx.stroke();
  });
  makeTexture(scene, 'player_attack_2', 64, 76, (ctx) =>
    drawVeer(ctx, {
      bobY: 1,
      legSpread: 6,
      leanX: 3,
      scarfWave: 2,
      swordAngle: 0.85,
      swordForward: 3,
    })
  );

  // ── 2. PROJECTILES & VFX ──────────────────────────────────────────────────
  makeTexture(scene, 'chakram', 36, 36, (ctx) => {
    const cx = 18;
    const cy = 18;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    // Outer steel-frost ring
    const ringGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 15);
    ringGrad.addColorStop(0, '#d97706');
    ringGrad.addColorStop(0.55, '#fbbf24');
    ringGrad.addColorStop(0.85, '#f8fafc');
    ringGrad.addColorStop(1, '#38bdf8');
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Inner lotus-petal notches
    ctx.fillStyle = '#fde047';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  makeTexture(scene, 'arrow', 28, 10, (ctx) => {
    // Wooden shaft
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 1;
    ctx.fillRect(4, 4, 17, 2.2);
    ctx.strokeRect(4, 4, 17, 2.2);

    // White feather fletching
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(1, 2);
    ctx.lineTo(7, 4);
    ctx.lineTo(1, 8);
    ctx.closePath();
    ctx.fill();

    // Glowing ice-blue arrowhead
    ctx.fillStyle = '#7dd3fc';
    ctx.strokeStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.moveTo(27, 5);
    ctx.lineTo(19, 1);
    ctx.lineTo(21, 5);
    ctx.lineTo(19, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  makeTexture(scene, 'slash_arc', 84, 64, (ctx) => {
    const grad = ctx.createLinearGradient(10, 8, 76, 56);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
    grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.92)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0.95)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(18, 8);
    ctx.quadraticCurveTo(80, 22, 70, 56);
    ctx.quadraticCurveTo(56, 30, 12, 16);
    ctx.closePath();
    ctx.fill();
  });

  // ── 3. PARTICLES & PICKUPS ────────────────────────────────────────────────
  makeTexture(scene, 'particle_leaf', 14, 14, (ctx) => {
    // Crisp 6-pointed Kashmiri snowflake crystal
    const cx = 7;
    const cy = 7;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      const dx = Math.cos(a) * 5.2;
      const dy = Math.sin(a) * 5.2;
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  makeTexture(scene, 'particle_spark', 10, 10, (ctx) => {
    const grad = ctx.createRadialGradient(5, 5, 0.5, 5, 5, 4.8);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#fde047');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(5, 5, 4.8, 0, Math.PI * 2);
    ctx.fill();
  });

  makeTexture(scene, 'particle_blood', 10, 10, (ctx) => {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(5, 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(3.8, 3.8, 1.2, 0, Math.PI * 2);
    ctx.fill();
  });

  makeTexture(scene, 'gold_coin', 18, 18, (ctx) => {
    ctx.fillStyle = '#090912';
    ctx.beginPath();
    ctx.arc(9, 9, 8, 0, Math.PI * 2);
    ctx.fill();

    const grad = ctx.createRadialGradient(6, 6, 1, 9, 9, 7);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.6, '#f59e0b');
    grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(9, 9, 6.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(9, 9, 4.2, 0, Math.PI * 2);
    ctx.stroke();
  });

  makeTexture(scene, 'soul_orb', 18, 18, (ctx) => {
    const grad = ctx.createRadialGradient(9, 9, 1, 9, 9, 8.5);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#67e8f9');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(9, 9, 8.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // ── 4. ENEMIES (100% SNOWY KASHMIR, INDIA) ────────────────────────────────

  // Small Villain 1: Snow-Daku / Kashmiri Winter Raider (60x72)
  makeTexture(scene, 'enemy_sepoy', 60, 72, (ctx) => {
    const cx = 30;
    const baseY = 68;

    // Legs & snow boots
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, cx - 10, baseY - 18, 7, 15, 2);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 3, baseY - 18, 7, 15, 2);
    ctx.fill();
    ctx.stroke();

    // Thick fur-lined Kashmiri wool Pheran (charcoal-slate & frost)
    const pheranGrad = ctx.createLinearGradient(cx - 12, baseY - 46, cx + 12, baseY - 14);
    pheranGrad.addColorStop(0, '#475569');
    pheranGrad.addColorStop(0.6, '#334155');
    pheranGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = pheranGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 44);
    ctx.lineTo(cx + 11, baseY - 44);
    ctx.lineTo(cx + 14, baseY - 14);
    ctx.lineTo(cx - 14, baseY - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick fur-lined collar & shoulders with snow dust
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 43, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Frost-rimmed woolen scarf over mouth
    ctx.fillStyle = '#7f1d1d';
    drawRoundedRect(ctx, cx - 8, baseY - 52, 16, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Head & glowing icy-blue eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, baseY - 54, 7, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + 1, baseY - 55, 3, 2);
    ctx.fillRect(cx - 4, baseY - 55, 3, 2);

    // Traditional dark Karakul fur cap (Kashmiri lambskin cap)
    const capGrad = ctx.createLinearGradient(cx - 9, baseY - 68, cx + 9, baseY - 55);
    capGrad.addColorStop(0, '#334155');
    capGrad.addColorStop(1, '#090912');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 9, baseY - 56);
    ctx.lineTo(cx - 7, baseY - 67);
    ctx.quadraticCurveTo(cx, baseY - 69, cx + 7, baseY - 67);
    ctx.lineTo(cx + 9, baseY - 56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow dust on top of Karakul cap
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 67, 6, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Curved Kashmiri Khanjar dagger in hand
    ctx.save();
    ctx.translate(cx + 10, baseY - 32);
    ctx.rotate(-0.3);
    // Brass hilt
    ctx.fillStyle = '#d97706';
    drawRoundedRect(ctx, -2, -3, 4, 7, 1);
    ctx.fill();
    ctx.stroke();
    // S-curved Khanjar blade
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(2, -2);
    ctx.quadraticCurveTo(10, -6, 17, -1);
    ctx.quadraticCurveTo(10, 2, 2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Small Villain 2: Himalayan Snow-Cloak Huntsman (58x72)
  makeTexture(scene, 'enemy_archer', 58, 72, (ctx) => {
    const cx = 29;
    const baseY = 68;

    // Snow-camo boots
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, cx - 9, baseY - 17, 6, 14, 2);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 3, baseY - 17, 6, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Thick white-grey snow-camo wool cloak
    const cloakGrad = ctx.createLinearGradient(cx - 14, baseY - 50, cx + 14, baseY - 14);
    cloakGrad.addColorStop(0, '#f1f5f9');
    cloakGrad.addColorStop(0.55, '#cbd5e1');
    cloakGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - 48);
    ctx.lineTo(cx + 10, baseY - 48);
    ctx.lineTo(cx + 15, baseY - 15);
    ctx.quadraticCurveTo(cx, baseY - 11, cx - 15, baseY - 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fur-lined snow hood
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, baseY - 54, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shadowed face inside hood
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx + 2, baseY - 53, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Piercing frost-cyan eyes
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(cx + 2, baseY - 54, 3, 2);

    // Wooden Himalayan recurve bow
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 52);
    ctx.quadraticCurveTo(cx + 22, baseY - 36, cx + 10, baseY - 20);
    ctx.stroke();

    // Bowstring
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 52);
    ctx.lineTo(cx + 6, baseY - 36);
    ctx.lineTo(cx + 10, baseY - 20);
    ctx.stroke();

    // Glowing ice-blue nocked arrow
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + 6, baseY - 37, 17, 2);
    ctx.beginPath();
    ctx.moveTo(cx + 26, baseY - 36);
    ctx.lineTo(cx + 21, baseY - 39);
    ctx.lineTo(cx + 21, baseY - 33);
    ctx.closePath();
    ctx.fill();
  });

  // Small Villain 3: Himalayan Ice-Boulder Golem (80x88)
  makeTexture(scene, 'enemy_brute', 80, 88, (ctx) => {
    const cx = 40;
    const baseY = 84;

    // Craggy boulder legs
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx - 18, baseY - 24, 14, 22, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 4, baseY - 24, 14, 22, 4);
    ctx.fill();
    ctx.stroke();

    // Massive craggy rock torso
    const rockGrad = ctx.createLinearGradient(cx - 24, baseY - 68, cx + 24, baseY - 20);
    rockGrad.addColorStop(0, '#64748b');
    rockGrad.addColorStop(0.5, '#475569');
    rockGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 24, baseY - 60);
    ctx.lineTo(cx - 10, baseY - 72);
    ctx.lineTo(cx + 12, baseY - 70);
    ctx.lineTo(cx + 25, baseY - 56);
    ctx.lineTo(cx + 20, baseY - 22);
    ctx.lineTo(cx - 20, baseY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick snow cap draped over shoulders & head
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 25, baseY - 58);
    ctx.quadraticCurveTo(cx - 12, baseY - 78, cx, baseY - 74);
    ctx.quadraticCurveTo(cx + 14, baseY - 76, cx + 25, baseY - 55);
    ctx.quadraticCurveTo(cx + 12, baseY - 58, cx, baseY - 62);
    ctx.quadraticCurveTo(cx - 12, baseY - 58, cx - 25, baseY - 58);
    ctx.fill();
    ctx.stroke();

    // Glowing blue glacial-ice crystals on shoulders
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY - 66);
    ctx.lineTo(cx - 24, baseY - 82);
    ctx.lineTo(cx - 10, baseY - 70);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 14, baseY - 68);
    ctx.lineTo(cx + 22, baseY - 83);
    ctx.lineTo(cx + 22, baseY - 64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing glacial frost core in chest
    const coreGrad = ctx.createRadialGradient(cx, baseY - 44, 1, cx, baseY - 44, 11);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.45, '#38bdf8');
    coreGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, baseY - 44, 11, 0, Math.PI * 2);
    ctx.fill();

    // Ice-fissure eyes
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(cx - 8, baseY - 60, 5, 3);
    ctx.fillRect(cx + 3, baseY - 60, 5, 3);

    // Massive icy fists
    ctx.fillStyle = '#7dd3fc';
    drawRoundedRect(ctx, cx - 34, baseY - 42, 14, 18, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 20, baseY - 42, 14, 18, 4);
    ctx.fill();
    ctx.stroke();
  });

  // Variant 1: Frost-Wraith Assassin (60x72) — mid/late Kashmir stages
  makeTexture(scene, 'enemy_sepoy_frost', 60, 72, (ctx) => {
    const cx = 30;
    const baseY = 68;

    // Dark frost-wrapped boots & legs
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#050a14';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, cx - 10, baseY - 18, 6.5, 15, 2);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 3.5, baseY - 18, 6.5, 15, 2);
    ctx.fill();
    ctx.stroke();

    // Flowing deep midnight-cyan hooded Kashmiri cloak
    const cloakGrad = ctx.createLinearGradient(cx - 14, baseY - 50, cx + 14, baseY - 12);
    cloakGrad.addColorStop(0, '#0e7490');
    cloakGrad.addColorStop(0.45, '#083344');
    cloakGrad.addColorStop(1, '#04141f');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 46);
    ctx.lineTo(cx + 11, baseY - 46);
    ctx.lineTo(cx + 16, baseY - 14);
    ctx.lineTo(cx + 7, baseY - 11);
    ctx.lineTo(cx, baseY - 15);
    ctx.lineTo(cx - 7, baseY - 11);
    ctx.lineTo(cx - 16, baseY - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Midnight-cyan sash & frost-trim hem
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 26);
    ctx.quadraticCurveTo(cx, baseY - 23, cx + 11, baseY - 26);
    ctx.stroke();

    // Frost-rimmed shoulders (jagged rime-ice pauldrons)
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#050a14';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 17, baseY - 40);
    ctx.lineTo(cx - 11, baseY - 49);
    ctx.lineTo(cx - 4, baseY - 43);
    ctx.lineTo(cx + 4, baseY - 43);
    ctx.lineTo(cx + 11, baseY - 49);
    ctx.lineTo(cx + 17, baseY - 40);
    ctx.quadraticCurveTo(cx, baseY - 38, cx - 17, baseY - 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Deep midnight-cyan assassin hood
    const hoodGrad = ctx.createLinearGradient(cx - 11, baseY - 68, cx + 11, baseY - 44);
    hoodGrad.addColorStop(0, '#155e75');
    hoodGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = hoodGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 46);
    ctx.quadraticCurveTo(cx - 12, baseY - 65, cx, baseY - 68);
    ctx.quadraticCurveTo(cx + 12, baseY - 65, cx + 11, baseY - 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Frost rim on hood crest
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY - 56);
    ctx.quadraticCurveTo(cx, baseY - 66, cx + 8, baseY - 56);
    ctx.stroke();

    // Icy pale mask inside hood
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#050a14';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 6.5, baseY - 57);
    ctx.lineTo(cx + 6.5, baseY - 57);
    ctx.lineTo(cx + 5, baseY - 47);
    ctx.lineTo(cx, baseY - 44);
    ctx.lineTo(cx - 5, baseY - 47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright glowing turquoise eyes
    const eyeGlow = ctx.createRadialGradient(cx, baseY - 53, 1, cx, baseY - 53, 9);
    eyeGlow.addColorStop(0, 'rgba(45, 212, 191, 0.55)');
    eyeGlow.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = eyeGlow;
    ctx.beginPath();
    ctx.arc(cx, baseY - 53, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(cx - 4.5, baseY - 54.5, 3.2, 2.2);
    ctx.fillRect(cx + 1.3, baseY - 54.5, 3.2, 2.2);

    // Dual curved ice-crystal daggers
    const drawIceDagger = (tx: number, ty: number, angle: number, flipY: number): void => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle);
      ctx.scale(1, flipY);
      // Dark frost-wrapped hilt
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#050a14';
      ctx.lineWidth = 1.4;
      drawRoundedRect(ctx, -3, -2.5, 5, 5, 1);
      ctx.fill();
      ctx.stroke();
      // Faceted ice-crystal curved blade
      const bladeGrad = ctx.createLinearGradient(2, -5, 18, 3);
      bladeGrad.addColorStop(0, '#06b6d4');
      bladeGrad.addColorStop(0.5, '#67e8f9');
      bladeGrad.addColorStop(1, '#f0f9ff');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(2, -2);
      ctx.quadraticCurveTo(10, -7, 19, -1);
      ctx.quadraticCurveTo(11, 3, 2, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // Back-hand ice dagger (angled down-back) & front-hand ice dagger (angled forward)
    drawIceDagger(cx - 12, baseY - 30, 2.55, -1);
    drawIceDagger(cx + 12, baseY - 32, -0.32, 1);
  });

  // Variant 2: Kala-Graha Shadow Marksman (58x72) — mid/late Kashmir stages
  makeTexture(scene, 'enemy_archer_eclipse', 58, 72, (ctx) => {
    const cx = 29;
    const baseY = 68;

    // Dark indigo-obsidian boots
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, cx - 9, baseY - 17, 6, 14, 2);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 3, baseY - 17, 6, 14, 2);
    ctx.fill();
    ctx.stroke();

    // Dark crimson-indigo hooded shawl
    const shawlGrad = ctx.createLinearGradient(cx - 14, baseY - 50, cx + 14, baseY - 12);
    shawlGrad.addColorStop(0, '#6b102c');
    shawlGrad.addColorStop(0.5, '#3b0764');
    shawlGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = shawlGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 48);
    ctx.lineTo(cx + 11, baseY - 48);
    ctx.lineTo(cx + 16, baseY - 15);
    ctx.quadraticCurveTo(cx, baseY - 10, cx - 16, baseY - 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold zari trim along shawl hem & front edge
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 14, baseY - 16);
    ctx.quadraticCurveTo(cx, baseY - 12, cx + 14, baseY - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 9, baseY - 44);
    ctx.lineTo(cx, baseY - 32);
    ctx.lineTo(cx + 9, baseY - 44);
    ctx.stroke();

    // Crimson-indigo hood with gold border
    const hoodGrad = ctx.createLinearGradient(cx - 11, baseY - 66, cx + 11, baseY - 44);
    hoodGrad.addColorStop(0, '#881337');
    hoodGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = hoodGrad;
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, baseY - 54, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, baseY - 54, 10.2, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    // Deep shadowed face inside hood
    ctx.fillStyle = '#090512';
    ctx.beginPath();
    ctx.arc(cx + 2, baseY - 53, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing amber eyes
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx + 1, baseY - 54.5, 3.2, 2.2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx + 4.5, baseY - 54.5, 1.8, 2);

    // Dark obsidian & ember-glowing recurve bow
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 53);
    ctx.quadraticCurveTo(cx + 23, baseY - 36, cx + 10, baseY - 19);
    ctx.stroke();

    ctx.strokeStyle = '#27272a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 53);
    ctx.quadraticCurveTo(cx + 23, baseY - 36, cx + 10, baseY - 19);
    ctx.stroke();

    // Glowing ember veins along bow limbs
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx + 11, baseY - 51);
    ctx.quadraticCurveTo(cx + 19, baseY - 42, cx + 16, baseY - 36);
    ctx.quadraticCurveTo(cx + 19, baseY - 30, cx + 11, baseY - 21);
    ctx.stroke();

    // Ember-lit bowstring
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 53);
    ctx.lineTo(cx + 6, baseY - 36);
    ctx.lineTo(cx + 10, baseY - 19);
    ctx.stroke();

    // Nocked dark-obsidian arrow with glowing ember arrowhead
    ctx.fillStyle = '#18181b';
    ctx.fillRect(cx + 6, baseY - 37, 15, 2);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(cx + 26, baseY - 36);
    ctx.lineTo(cx + 20, baseY - 39.5);
    ctx.lineTo(cx + 20, baseY - 32.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx + 21, baseY - 36.8, 2.5, 1.6);
  });

  // Variant 3: Eclipse Obsidian Warden (80x88) — late Kashmir stages
  makeTexture(scene, 'enemy_brute_obsidian', 80, 88, (ctx) => {
    const cx = 40;
    const baseY = 84;

    // Massive volcanic obsidian legs with brass shin bands
    ctx.fillStyle = '#18181b';
    ctx.strokeStyle = '#050508';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx - 18, baseY - 24, 14, 22, 4);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 4, baseY - 24, 14, 22, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - 18, baseY - 14, 14, 3.5);
    ctx.fillRect(cx + 4, baseY - 14, 14, 3.5);

    // Massive dark volcanic obsidian torso
    const obsGrad = ctx.createLinearGradient(cx - 24, baseY - 72, cx + 24, baseY - 20);
    obsGrad.addColorStop(0, '#3f3f46');
    obsGrad.addColorStop(0.45, '#18181b');
    obsGrad.addColorStop(1, '#09090b');
    ctx.fillStyle = obsGrad;
    ctx.strokeStyle = '#050508';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 24, baseY - 60);
    ctx.lineTo(cx - 12, baseY - 75);
    ctx.lineTo(cx + 12, baseY - 74);
    ctx.lineTo(cx + 24, baseY - 58);
    ctx.lineTo(cx + 20, baseY - 22);
    ctx.lineTo(cx - 20, baseY - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass-banded waist belt & shoulder plates
    ctx.fillStyle = '#d97706';
    drawRoundedRect(ctx, cx - 21, baseY - 28, 42, 5.5, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(cx - 25, baseY - 56);
    ctx.lineTo(cx - 13, baseY - 68);
    ctx.lineTo(cx - 7, baseY - 61);
    ctx.lineTo(cx - 20, baseY - 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 25, baseY - 56);
    ctx.lineTo(cx + 13, baseY - 68);
    ctx.lineTo(cx + 7, baseY - 61);
    ctx.lineTo(cx + 20, baseY - 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing crimson-gold Kala-Graha cracks across chest
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY - 56);
    ctx.lineTo(cx - 3, baseY - 46);
    ctx.lineTo(cx + 4, baseY - 49);
    ctx.lineTo(cx + 13, baseY - 38);
    ctx.moveTo(cx - 3, baseY - 46);
    ctx.lineTo(cx - 8, baseY - 34);
    ctx.moveTo(cx + 4, baseY - 49);
    ctx.lineTo(cx + 10, baseY - 58);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx - 11, baseY - 55);
    ctx.lineTo(cx - 3, baseY - 46);
    ctx.lineTo(cx + 4, baseY - 49);
    ctx.lineTo(cx + 12, baseY - 39);
    ctx.moveTo(cx - 3, baseY - 46);
    ctx.lineTo(cx - 7, baseY - 35);
    ctx.stroke();

    // Glowing crimson-gold Kala-Graha eye slits
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 9, baseY - 64, 6, 3.2);
    ctx.fillRect(cx + 3, baseY - 64, 6, 3.2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 7, baseY - 63.5, 3, 2);
    ctx.fillRect(cx + 4, baseY - 63.5, 3, 2);

    // Back obsidian fist
    ctx.fillStyle = '#27272a';
    drawRoundedRect(ctx, cx - 34, baseY - 43, 13, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cx - 34, baseY - 42, 13, 3.5);

    // Heavy brass-rimmed spiked shield on front arm
    const shieldX = cx + 22;
    const shieldY = baseY - 36;
    // Brass spikes around shield perimeter
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#050508';
    ctx.lineWidth = 1.4;
    const spikeDirs: Array<[number, number]> = [
      [0, -1],
      [0.85, -0.55],
      [1, 0],
      [0.85, 0.55],
      [0, 1],
    ];
    for (const [dx, dy] of spikeDirs) {
      ctx.beginPath();
      ctx.moveTo(shieldX + dx * 11 - dy * 3, shieldY + dy * 17 + dx * 3);
      ctx.lineTo(shieldX + dx * 18, shieldY + dy * 24);
      ctx.lineTo(shieldX + dx * 11 + dy * 3, shieldY + dy * 17 - dx * 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Brass-rimmed obsidian shield body
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(shieldX, shieldY, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(shieldX, shieldY, 9, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Central brass & crimson boss on shield
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(shieldX + 1, shieldY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(shieldX + 1, shieldY, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Main Boss: Barf-Danav Shishira — Himalayan Snow-Demon King (144x156)
  makeTexture(scene, 'enemy_yaksha', 144, 156, (ctx) => {
    const cx = 72;
    const baseY = 150;

    // Towering furred legs & ice-crusted claws
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 2.4;
    drawRoundedRect(ctx, cx - 30, baseY - 42, 22, 38, 6);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, cx + 8, baseY - 42, 22, 38, 6);
    ctx.fill();
    ctx.stroke();

    // Broad white-furred & glacial-blue torso
    const furGrad = ctx.createLinearGradient(cx - 42, baseY - 118, cx + 42, baseY - 35);
    furGrad.addColorStop(0, '#f8fafc');
    furGrad.addColorStop(0.55, '#cbd5e1');
    furGrad.addColorStop(1, '#64748b');
    ctx.fillStyle = furGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 42, baseY - 100);
    ctx.quadraticCurveTo(cx, baseY - 122, cx + 42, baseY - 100);
    ctx.lineTo(cx + 34, baseY - 36);
    ctx.lineTo(cx - 34, baseY - 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glacial-ice shoulder plates & frost spikes
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(cx - 44, baseY - 96);
    ctx.lineTo(cx - 56, baseY - 122);
    ctx.lineTo(cx - 28, baseY - 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 44, baseY - 96);
    ctx.lineTo(cx + 56, baseY - 122);
    ctx.lineTo(cx + 28, baseY - 108);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Saffron-crimson Indian royal waist cloth
    ctx.fillStyle = '#991b1b';
    drawRoundedRect(ctx, cx - 34, baseY - 46, 68, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 32, baseY - 44, 64, 10);

    // Fierce Yeti/Yaksha head
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, baseY - 108, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shaggy white fur mane around face
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(cx, baseY - 106, 25, 0.2, Math.PI - 0.2);
    ctx.fill();

    // Re-draw inner face over mane
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(cx, baseY - 108, 16, 0, Math.PI * 2);
    ctx.fill();

    // Glowing turquoise demon eyes
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.ellipse(cx - 6, baseY - 110, 4, 2.5, 0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, baseY - 110, 4, 2.5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Ivory tusks
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(cx - 8, baseY - 98);
    ctx.lineTo(cx - 11, baseY - 105);
    ctx.lineTo(cx - 4, baseY - 98);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 8, baseY - 98);
    ctx.lineTo(cx + 11, baseY - 105);
    ctx.lineTo(cx + 4, baseY - 98);
    ctx.closePath();
    ctx.fill();

    // Hammered Indian copper/brass Mukut (Crown)
    const crownGrad = ctx.createLinearGradient(cx - 18, baseY - 144, cx + 18, baseY - 120);
    crownGrad.addColorStop(0, '#fde047');
    crownGrad.addColorStop(0.5, '#d97706');
    crownGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = crownGrad;
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 18, baseY - 122);
    ctx.lineTo(cx - 14, baseY - 138);
    ctx.lineTo(cx - 6, baseY - 132);
    ctx.lineTo(cx, baseY - 146);
    ctx.lineTo(cx + 6, baseY - 132);
    ctx.lineTo(cx + 14, baseY - 138);
    ctx.lineTo(cx + 18, baseY - 122);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown turquoise gem
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(cx, baseY - 130, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Giant Ice-Boulder Gada (Indian Mace) held on right side
    ctx.save();
    ctx.translate(cx + 42, baseY - 68);
    ctx.rotate(0.25);

    // Deodar & brass handle
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -4, -36, 8, 66, 2);
    ctx.fill();
    ctx.stroke();

    // Heavy glacial-ice boulder mace head with brass bands
    const gadaGrad = ctx.createRadialGradient(-4, -46, 4, 0, -46, 22);
    gadaGrad.addColorStop(0, '#e0f2fe');
    gadaGrad.addColorStop(0.55, '#38bdf8');
    gadaGrad.addColorStop(1, '#0369a1');
    ctx.fillStyle = gadaGrad;
    ctx.beginPath();
    ctx.arc(0, -46, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brass ribs on Gada
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -46, 21, -0.4, 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -46, 21, Math.PI - 0.4, Math.PI + 0.4);
    ctx.stroke();
    ctx.restore();
  });

  // ── 5. SNOWY KASHMIR WORLD TILES ──────────────────────────────────────────

  // 'tile_stone' (64x64): Himalayan slate rock + thick crisp snow cap + icicles
  makeTexture(scene, 'tile_stone', 64, 64, (ctx) => {
    // Dark Himalayan slate base
    const rockGrad = ctx.createLinearGradient(0, 10, 0, 64);
    rockGrad.addColorStop(0, '#334155');
    rockGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = rockGrad;
    ctx.fillRect(0, 0, 64, 64);

    // Subtle stone block seams
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(2, 18, 28, 22);
    ctx.strokeRect(32, 18, 30, 22);
    ctx.strokeRect(14, 40, 36, 22);

    // Thick white-blue snow layer on top
    const snowGrad = ctx.createLinearGradient(0, 0, 0, 16);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(0.65, '#e0f2fe');
    snowGrad.addColorStop(1, '#93c5fd');
    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(64, 0);
    ctx.lineTo(64, 13);
    ctx.quadraticCurveTo(52, 17, 40, 12);
    ctx.quadraticCurveTo(28, 16, 16, 12);
    ctx.quadraticCurveTo(8, 16, 0, 13);
    ctx.closePath();
    ctx.fill();

    // Tiny hanging icicles along snow lip
    ctx.fillStyle = '#bae6fd';
    const icicles = [8, 22, 38, 54];
    for (const ix of icicles) {
      ctx.beginPath();
      ctx.moveTo(ix - 2.5, 13);
      ctx.lineTo(ix + 2.5, 13);
      ctx.lineTo(ix, 21);
      ctx.closePath();
      ctx.fill();
    }
  });

  // 'tile_timber' (64x32): Deodar cedar beam with thick snow blanket on top
  makeTexture(scene, 'tile_timber', 64, 32, (ctx) => {
    const woodGrad = ctx.createLinearGradient(0, 8, 0, 32);
    woodGrad.addColorStop(0, '#78350f');
    woodGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 8, 64, 24);

    // Wood grain & iron bolts
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(64, 18);
    ctx.moveTo(0, 25);
    ctx.lineTo(64, 25);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(8, 20, 2.2, 0, Math.PI * 2);
    ctx.arc(56, 20, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Thick snow blanket on top
    const snowGrad = ctx.createLinearGradient(0, 0, 0, 11);
    snowGrad.addColorStop(0, '#ffffff');
    snowGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(64, 0);
    ctx.lineTo(64, 9);
    ctx.quadraticCurveTo(48, 12, 32, 8);
    ctx.quadraticCurveTo(16, 12, 0, 9);
    ctx.closePath();
    ctx.fill();
  });

  // 'tile_bridge' (64x20): Snow-dusted cedar rope bridge planks
  makeTexture(scene, 'tile_bridge', 64, 20, (ctx) => {
    // Rope rails
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.lineTo(64, 15);
    ctx.stroke();

    // Cedar planks with snow caps
    for (let x = 2; x < 64; x += 16) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x, 6, 13, 10);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x, 2, 13, 4.5);
    }
  });

  // 'tile_wall' (64x64): Frost-covered Himalayan rock & timber wall
  makeTexture(scene, 'tile_wall', 64, 64, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 64, 64);

    // Timber side bracing
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, 10, 64);
    ctx.fillRect(54, 0, 10, 64);

    // Frost-dusted stone blocks
    ctx.fillStyle = '#334155';
    ctx.fillRect(12, 4, 40, 26);
    ctx.fillRect(12, 34, 40, 26);

    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.fillRect(12, 4, 40, 5);
    ctx.fillRect(12, 34, 40, 5);
  });

  // 'hazard_spikes' (32x24): Razor-sharp translucent glacial ice spikes
  makeTexture(scene, 'hazard_spikes', 32, 24, (ctx) => {
    const spikes = [6, 16, 26];
    for (const sx of spikes) {
      const grad = ctx.createLinearGradient(sx - 5, 2, sx + 5, 24);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, '#7dd3fc');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx - 5, 24);
      ctx.lineTo(sx, 2);
      ctx.lineTo(sx + 5, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });

  // ── 6. SNOWY KASHMIR PROPS & DECOR ────────────────────────────────────────

  // 'decor_shrine' (150x190): Authentic snow-covered Kashmiri wooden mountain cottage / Pahalgam chalet
  makeTexture(scene, 'decor_shrine', 150, 190, (ctx) => {
    // Stone & snow-dusted foundation
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.fillRect(22, 164, 106, 26);
    ctx.strokeRect(22, 164, 106, 26);

    // Stone chimney on the right side
    ctx.fillStyle = '#475569';
    ctx.fillRect(104, 34, 18, 66);
    ctx.strokeRect(104, 34, 18, 66);
    // Snow cap on chimney
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(102, 30, 22, 6);

    // Warm Deodar cedar cottage body
    const wallGrad = ctx.createLinearGradient(26, 92, 124, 164);
    wallGrad.addColorStop(0, '#78350f');
    wallGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(26, 92, 98, 72);
    ctx.strokeRect(26, 92, 98, 72);

    // Wooden door
    ctx.fillStyle = '#291509';
    drawRoundedRect(ctx, 38, 122, 24, 42, 3);
    ctx.fill();
    ctx.stroke();

    // Warm glowing Pinjrakari (Kashmiri wooden lattice) window
    const winGrad = ctx.createRadialGradient(92, 130, 2, 92, 130, 24);
    winGrad.addColorStop(0, '#fef08a');
    winGrad.addColorStop(0.6, '#f59e0b');
    winGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = winGrad;
    ctx.fillRect(76, 114, 32, 30);
    ctx.strokeRect(76, 114, 32, 30);

    // Pinjrakari lattice grid
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(92, 114);
    ctx.lineTo(92, 144);
    ctx.moveTo(76, 129);
    ctx.lineTo(108, 129);
    ctx.moveTo(76, 114);
    ctx.lineTo(108, 144);
    ctx.moveTo(108, 114);
    ctx.lineTo(76, 144);
    ctx.stroke();

    // Single steep snow-laden A-frame pitched roof (NO pagoda tiers!)
    ctx.fillStyle = '#5c280b';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 98);
    ctx.lineTo(75, 20);
    ctx.lineTo(140, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick overhanging white-blue snow blanket on A-frame roof
    const roofSnow = ctx.createLinearGradient(75, 16, 75, 98);
    roofSnow.addColorStop(0, '#ffffff');
    roofSnow.addColorStop(0.7, '#e0f2fe');
    roofSnow.addColorStop(1, '#93c5fd');
    ctx.fillStyle = roofSnow;
    ctx.beginPath();
    ctx.moveTo(6, 98);
    ctx.lineTo(75, 15);
    ctx.lineTo(144, 98);
    ctx.quadraticCurveTo(126, 104, 110, 94);
    ctx.quadraticCurveTo(92, 102, 75, 90);
    ctx.quadraticCurveTo(58, 102, 40, 94);
    ctx.quadraticCurveTo(22, 104, 6, 98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tiny icicles along the eaves
    ctx.fillStyle = '#bae6fd';
    for (let ix = 18; ix <= 132; ix += 18) {
      ctx.beginPath();
      ctx.moveTo(ix - 2, 98);
      ctx.lineTo(ix + 2, 98);
      ctx.lineTo(ix, 107);
      ctx.closePath();
      ctx.fill();
    }
  });

  // 'decor_chinar' (180x200): Snow-laden Himalayan Deodar Pine tree
  makeTexture(scene, 'decor_chinar', 180, 200, (ctx) => {
    const cx = 90;

    // Dark-bark Deodar trunk
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#090912';
    ctx.lineWidth = 1.8;
    ctx.fillRect(cx - 9, 120, 18, 80);
    ctx.strokeRect(cx - 9, 120, 18, 80);

    // Tiered evergreen cedar boughs heavy with thick white-blue snow
    const tiers = [
      { y: 145, w: 68, h: 40 },
      { y: 110, w: 56, h: 38 },
      { y: 76, w: 44, h: 36 },
      { y: 44, w: 30, h: 32 },
    ];

    for (const tier of tiers) {
      // Deep Himalayan pine green
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = '#022c22';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, tier.y - tier.h);
      ctx.lineTo(cx + tier.w, tier.y);
      ctx.quadraticCurveTo(cx, tier.y + 8, cx - tier.w, tier.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Heavy snow blanket on bough
      const snowGrad = ctx.createLinearGradient(cx, tier.y - tier.h, cx, tier.y);
      snowGrad.addColorStop(0, '#ffffff');
      snowGrad.addColorStop(1, '#bae6fd');
      ctx.fillStyle = snowGrad;
      ctx.beginPath();
      ctx.moveTo(cx, tier.y - tier.h);
      ctx.lineTo(cx + tier.w * 0.85, tier.y - tier.h * 0.22);
      ctx.quadraticCurveTo(cx + tier.w * 0.4, tier.y - tier.h * 0.08, cx, tier.y - tier.h * 0.25);
      ctx.quadraticCurveTo(
        cx - tier.w * 0.4,
        tier.y - tier.h * 0.08,
        cx - tier.w * 0.85,
        tier.y - tier.h * 0.22
      );
      ctx.closePath();
      ctx.fill();
    }
  });

  // 'decor_lantern' (32x52): Himalayan wrought-iron & brass post lantern with snow cap
  makeTexture(scene, 'decor_lantern', 32, 52, (ctx) => {
    const cx = 16;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - 2.5, 24, 5, 28);
    ctx.fillRect(cx - 7, 48, 14, 4);

    // Warm saffron-amber glow
    const glow = ctx.createRadialGradient(cx, 17, 1, cx, 17, 12);
    glow.addColorStop(0, '#fef08a');
    glow.addColorStop(0.5, '#f59e0b');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 17, 12, 0, Math.PI * 2);
    ctx.fill();

    // Brass lantern housing
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(cx - 5, 11, 10, 13);

    // Snow-capped peaked top
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - 8, 11);
    ctx.lineTo(cx, 3);
    ctx.lineTo(cx + 8, 11);
    ctx.closePath();
    ctx.fill();
  });

  // 'decor_banner' (36x80): Kashmiri saffron-maroon pennant with golden sun motif
  makeTexture(scene, 'decor_banner', 36, 80, (ctx) => {
    // Snow-dusted wooden pole
    ctx.fillStyle = '#78350f';
    ctx.fillRect(6, 6, 4, 74);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(8, 5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Crossbar
    ctx.fillStyle = '#451a03';
    ctx.fillRect(6, 12, 24, 3);

    // Saffron-maroon pennant
    const banGrad = ctx.createLinearGradient(10, 15, 28, 62);
    banGrad.addColorStop(0, '#991b1b');
    banGrad.addColorStop(1, '#ea580c');
    ctx.fillStyle = banGrad;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(10, 15);
    ctx.lineTo(28, 15);
    ctx.lineTo(28, 58);
    ctx.lineTo(19, 48);
    ctx.lineTo(10, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden sun motif
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(19, 32, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 'decor_milestone' (52x68): Carved Himalayan slate milestone stele with snow cap
  makeTexture(scene, 'decor_milestone', 52, 68, (ctx) => {
    const cx = 26;
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cx - 14, 14, 28, 54, 6);
    ctx.fill();
    ctx.stroke();

    // Carved inner border
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cx - 10, 22, 20, 38);

    // Thick snow cap on top of milestone
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(cx, 14, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Register unique per-level Kashmiri enemy variants (Levels 1-10)
  registerLevel1Art(scene);
  registerLevel2Art(scene);
  registerLevel3Art(scene);
  registerLevel4Art(scene);
  registerLevel5Art(scene);
  registerLevel6Art(scene);
  registerLevel7Art(scene);
  registerLevel8Art(scene);
  registerLevel9Art(scene);
  registerLevel10Art(scene);
}
