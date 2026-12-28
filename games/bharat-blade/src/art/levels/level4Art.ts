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

/**
 * Registers the Level 4 (Gulmarg Pine Ridge) signature enemy texture:
 * 'enemy_lvl4' (62x74) — Swordigo-inspired Pine Magus / Sorcerer with a tall
 * pointed dark-emerald hood, shadowy void face with two bright glowing emerald
 * eyes, flowing tattered robe, floating glowing magic orb, and ornate runic staff-bow.
 */
export function registerLevel4Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl4')) return;

  const w = 62;
  const h = 74;
  const tex = scene.textures.createCanvas('enemy_lvl4', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 26;
  const baseY = 70;
  const outline = '#04120e';

  // Hovering arcane ground shadow & subtle emerald aura
  ctx.fillStyle = 'rgba(4, 18, 14, 0.48)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 1, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const groundAura = ctx.createRadialGradient(cx, baseY, 1, cx, baseY, 14);
  groundAura.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
  groundAura.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = groundAura;
  ctx.beginPath();
  ctx.ellipse(cx, baseY, 14, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing tattered back-cape / lower robe tail
  const backRobeGrad = ctx.createLinearGradient(cx - 18, baseY - 46, cx + 10, baseY - 4);
  backRobeGrad.addColorStop(0, '#042f22');
  backRobeGrad.addColorStop(1, '#021610');
  ctx.fillStyle = backRobeGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 8, baseY - 44);
  ctx.quadraticCurveTo(cx - 18, baseY - 28, cx - 19, baseY - 10);
  ctx.lineTo(cx - 14, baseY - 14);
  ctx.lineTo(cx - 11, baseY - 6);
  ctx.lineTo(cx - 6, baseY - 12);
  ctx.lineTo(cx - 1, baseY - 5);
  ctx.lineTo(cx + 4, baseY - 11);
  ctx.lineTo(cx + 10, baseY - 6);
  ctx.lineTo(cx + 12, baseY - 16);
  ctx.lineTo(cx + 8, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main flowing tattered Sorcerer robe
  const robeGrad = ctx.createLinearGradient(cx - 12, baseY - 48, cx + 12, baseY - 8);
  robeGrad.addColorStop(0, '#0f563e');
  robeGrad.addColorStop(0.5, '#073d2b');
  robeGrad.addColorStop(1, '#031f16');
  ctx.fillStyle = robeGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 9, baseY - 46);
  ctx.lineTo(cx + 9, baseY - 46);
  ctx.quadraticCurveTo(cx + 13, baseY - 28, cx + 14, baseY - 12);
  ctx.lineTo(cx + 9, baseY - 16);
  ctx.lineTo(cx + 6, baseY - 8);
  ctx.lineTo(cx + 1, baseY - 14);
  ctx.lineTo(cx - 4, baseY - 7);
  ctx.lineTo(cx - 8, baseY - 14);
  ctx.lineTo(cx - 14, baseY - 9);
  ctx.quadraticCurveTo(cx - 13, baseY - 28, cx - 9, baseY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center arcane stole & runic trim
  const stoleGrad = ctx.createLinearGradient(cx - 2, baseY - 44, cx + 5, baseY - 12);
  stoleGrad.addColorStop(0, '#0b4733');
  stoleGrad.addColorStop(1, '#042419');
  ctx.fillStyle = stoleGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 2, baseY - 44);
  ctx.lineTo(cx + 5, baseY - 44);
  ctx.lineTo(cx + 6, baseY - 14);
  ctx.lineTo(cx + 1.5, baseY - 10);
  ctx.lineTo(cx - 3, baseY - 15);
  ctx.closePath();
  ctx.fill();

  // Glowing emerald runes stitched down the stole
  ctx.fillStyle = '#34d399';
  for (const ry of [baseY - 27, baseY - 21, baseY - 15]) {
    ctx.beginPath();
    ctx.moveTo(cx + 1.5, ry - 2);
    ctx.lineTo(cx + 3.5, ry);
    ctx.lineTo(cx + 1.5, ry + 2);
    ctx.lineTo(cx - 0.5, ry);
    ctx.closePath();
    ctx.fill();
  }

  // Tattered pine-emerald shoulder mantle
  const mantleGrad = ctx.createLinearGradient(cx - 14, baseY - 48, cx + 13, baseY - 34);
  mantleGrad.addColorStop(0, '#12664a');
  mantleGrad.addColorStop(1, '#053324');
  ctx.fillStyle = mantleGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 46);
  ctx.quadraticCurveTo(cx, baseY - 50, cx + 11, baseY - 45);
  ctx.lineTo(cx + 14, baseY - 37);
  ctx.lineTo(cx + 8, baseY - 39);
  ctx.lineTo(cx + 4, baseY - 35);
  ctx.lineTo(cx - 1, baseY - 39);
  ctx.lineTo(cx - 6, baseY - 34);
  ctx.lineTo(cx - 14, baseY - 37);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Emerald rim lighting along robe & mantle right edge
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx + 10.5, baseY - 44);
  ctx.lineTo(cx + 13, baseY - 38);
  ctx.moveTo(cx + 10.5, baseY - 32);
  ctx.quadraticCurveTo(cx + 12.5, baseY - 22, cx + 13, baseY - 14);
  ctx.stroke();

  // Arcane sash belt with glowing emerald clasp
  ctx.fillStyle = '#031d15';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.2;
  drawRoundedRect(ctx, cx - 9, baseY - 33, 18, 4, 1.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6ee7b7';
  ctx.beginPath();
  ctx.moveTo(cx + 1.5, baseY - 33.5);
  ctx.lineTo(cx + 4.5, baseY - 31);
  ctx.lineTo(cx + 1.5, baseY - 28.5);
  ctx.lineTo(cx - 1.5, baseY - 31);
  ctx.closePath();
  ctx.fill();

  // Left outstretched sleeve & hand summoning the floating magic orb
  ctx.fillStyle = '#063d2b';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY - 41);
  ctx.lineTo(cx - 19, baseY - 35);
  ctx.lineTo(cx - 17, baseY - 30);
  ctx.lineTo(cx - 8, baseY - 35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Floating glowing magic orb above the outstretched hand
  const orbX = cx - 17;
  const orbY = baseY - 43;
  const orbAura = ctx.createRadialGradient(orbX, orbY, 1, orbX, orbY, 10);
  orbAura.addColorStop(0, 'rgba(236, 253, 245, 0.95)');
  orbAura.addColorStop(0.3, 'rgba(52, 211, 153, 0.85)');
  orbAura.addColorStop(0.65, 'rgba(16, 185, 129, 0.35)');
  orbAura.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = orbAura;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 10, 0, Math.PI * 2);
  ctx.fill();

  // Swirling arcane orbit ring around the orb
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(orbX, orbY, 6.5, 2.5, -0.45, 0, Math.PI * 2);
  ctx.stroke();

  // Bright orb core
  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.arc(orbX, orbY, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Tall pointed dark-emerald/pine Swordigo Magus hood
  const hoodGrad = ctx.createLinearGradient(cx - 14, baseY - 70, cx + 12, baseY - 44);
  hoodGrad.addColorStop(0, '#136e50');
  hoodGrad.addColorStop(0.45, '#084732');
  hoodGrad.addColorStop(1, '#032016');
  ctx.fillStyle = hoodGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 46);
  ctx.quadraticCurveTo(cx - 13, baseY - 61, cx - 10, baseY - 68);
  // Crooked tall pointed tip sweeping back-left
  ctx.quadraticCurveTo(cx - 3, baseY - 69, cx + 2, baseY - 64);
  ctx.quadraticCurveTo(cx + 11, baseY - 58, cx + 11, baseY - 46);
  ctx.quadraticCurveTo(cx, baseY - 43, cx - 13, baseY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood crease & emerald rim highlight
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 8, baseY - 66);
  ctx.quadraticCurveTo(cx + 4, baseY - 62, cx + 9.5, baseY - 49);
  ctx.stroke();

  // Deep pitch-black hood void obscuring the face
  ctx.fillStyle = '#020806';
  ctx.strokeStyle = '#063d2b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 4, baseY - 58);
  ctx.quadraticCurveTo(cx + 4, baseY - 60, cx + 8.5, baseY - 53);
  ctx.quadraticCurveTo(cx + 7.5, baseY - 45, cx + 1, baseY - 45);
  ctx.quadraticCurveTo(cx - 5, baseY - 47, cx - 4, baseY - 58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two bright glowing emerald eyes peering from the dark void
  const eyesGlow = ctx.createRadialGradient(cx + 3, baseY - 52, 0.5, cx + 3, baseY - 52, 7);
  eyesGlow.addColorStop(0, 'rgba(110, 231, 183, 0.85)');
  eyesGlow.addColorStop(0.5, 'rgba(16, 185, 129, 0.35)');
  eyesGlow.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = eyesGlow;
  ctx.beginPath();
  ctx.arc(cx + 3, baseY - 52, 7, 0, Math.PI * 2);
  ctx.fill();

  // Sharp glowing emerald eye shapes with bright cores
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.moveTo(cx - 0.8, baseY - 53);
  ctx.lineTo(cx + 2.2, baseY - 52);
  ctx.lineTo(cx + 1.6, baseY - 50.6);
  ctx.lineTo(cx - 0.8, baseY - 51.4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + 6.8, baseY - 53);
  ctx.lineTo(cx + 3.8, baseY - 52);
  ctx.lineTo(cx + 4.4, baseY - 50.6);
  ctx.lineTo(cx + 6.8, baseY - 51.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ecfdf5';
  ctx.fillRect(cx + 0.2, baseY - 52.2, 1.3, 1.1);
  ctx.fillRect(cx + 4.6, baseY - 52.2, 1.3, 1.1);

  // Forward gloved hand holding the ornate runic staff-bow
  ctx.fillStyle = '#07422f';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.3;
  drawRoundedRect(ctx, cx + 5, baseY - 39, 10, 4.8, 2);
  ctx.fill();
  ctx.stroke();

  // Ornate glowing runic staff-bow
  const staffX = cx + 13;

  // Vertical dark-timber & bronze staff shaft
  ctx.strokeStyle = outline;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 63);
  ctx.lineTo(staffX, baseY - 12);
  ctx.stroke();

  ctx.strokeStyle = '#4a2b14';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 62);
  ctx.lineTo(staffX, baseY - 13);
  ctx.stroke();

  // Swept ornate bow-limbs curving forward from the staff
  ctx.strokeStyle = outline;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 57);
  ctx.quadraticCurveTo(staffX + 13, baseY - 37.5, staffX, baseY - 18);
  ctx.stroke();

  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 57);
  ctx.quadraticCurveTo(staffX + 12.5, baseY - 37.5, staffX, baseY - 18);
  ctx.stroke();

  // Glowing emerald-cyan runic veins along the bow limbs
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(staffX + 1, baseY - 55);
  ctx.quadraticCurveTo(staffX + 12.2, baseY - 37.5, staffX + 1, baseY - 20);
  ctx.stroke();

  // Ornate glowing runic spear-finial at top of staff
  const finialGlow = ctx.createRadialGradient(staffX, baseY - 64, 0.5, staffX, baseY - 64, 6.5);
  finialGlow.addColorStop(0, 'rgba(167, 243, 208, 0.95)');
  finialGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.45)');
  finialGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = finialGlow;
  ctx.beginPath();
  ctx.arc(staffX, baseY - 64, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6ee7b7';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 69);
  ctx.lineTo(staffX + 3.2, baseY - 63);
  ctx.lineTo(staffX, baseY - 59);
  ctx.lineTo(staffX - 3.2, baseY - 63);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous arcane bowstring
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(staffX, baseY - 57);
  ctx.lineTo(staffX - 5, baseY - 37.5);
  ctx.lineTo(staffX, baseY - 18);
  ctx.stroke();

  // Nocked glowing arcane bolt
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(staffX - 5, baseY - 37.5);
  ctx.lineTo(staffX + 16, baseY - 37.5);
  ctx.stroke();

  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.moveTo(staffX + 20, baseY - 37.5);
  ctx.lineTo(staffX + 13.5, baseY - 40.5);
  ctx.lineTo(staffX + 15, baseY - 37.5);
  ctx.lineTo(staffX + 13.5, baseY - 34.5);
  ctx.closePath();
  ctx.fill();

  tex.refresh();
}
