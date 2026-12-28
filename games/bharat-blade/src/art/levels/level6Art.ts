import Phaser from 'phaser';

/**
 * Registers Level 6 (Dal Lake Causeway) custom enemy art:
 * 'enemy_lvl6' (64x76) — Ethereal Dal-Mage inspired by Swordigo's floating mages:
 * floating tattered saffron-maroon sorcerer robe with smoky bottom wisps,
 * glowing amber lantern-orb head with slit eyes, and a glowing runic oar-staff.
 */
export function registerLevel6Art(scene: Phaser.Scene): void {
  if (scene.textures.exists('enemy_lvl6')) return;

  const w = 64;
  const h = 76;
  const tex = scene.textures.createCanvas('enemy_lvl6', w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  // Soft ethereal hover shadow on the ground
  const shadowGrad = ctx.createRadialGradient(30, 71, 2, 30, 71, 15);
  shadowGrad.addColorStop(0, 'rgba(14, 5, 12, 0.5)');
  shadowGrad.addColorStop(0.6, 'rgba(76, 17, 30, 0.22)');
  shadowGrad.addColorStop(1, 'rgba(14, 5, 12, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(30, 71, 15, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Smoky bottom wisps trailing beneath the floating robe
  const wispSpecs: ReadonlyArray<{
    x0: number;
    y0: number;
    cx: number;
    cy: number;
    x1: number;
    y1: number;
    width: number;
    alpha: number;
  }> = [
    { x0: 21, y0: 53, cx: 16, cy: 61, x1: 20, y1: 68, width: 4.5, alpha: 0.55 },
    { x0: 27, y0: 55, cx: 29, cy: 63, x1: 25, y1: 70, width: 5.2, alpha: 0.65 },
    { x0: 34, y0: 54, cx: 36, cy: 62, x1: 33, y1: 69, width: 4.8, alpha: 0.6 },
    { x0: 40, y0: 52, cx: 44, cy: 60, x1: 39, y1: 66, width: 3.8, alpha: 0.48 },
  ];

  for (const wisp of wispSpecs) {
    const wispGrad = ctx.createLinearGradient(wisp.x0, wisp.y0, wisp.x1, wisp.y1);
    wispGrad.addColorStop(0, `rgba(92, 18, 34, ${wisp.alpha})`);
    wispGrad.addColorStop(0.55, `rgba(180, 83, 9, ${wisp.alpha * 0.65})`);
    wispGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.strokeStyle = wispGrad;
    ctx.lineWidth = wisp.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wisp.x0, wisp.y0);
    ctx.quadraticCurveTo(wisp.cx, wisp.cy, wisp.x1, wisp.y1);
    ctx.stroke();
  }

  // Drifting arcane ember motes in the lower mist
  const motes: ReadonlyArray<[number, number, number, string]> = [
    [19, 64, 1.3, 'rgba(253, 224, 71, 0.75)'],
    [29, 66, 1.6, 'rgba(251, 146, 60, 0.8)'],
    [37, 63, 1.2, 'rgba(254, 240, 138, 0.7)'],
    [43, 59, 1.0, 'rgba(251, 146, 60, 0.6)'],
  ];
  for (const [mx, my, mr, mColor] of motes) {
    ctx.fillStyle = mColor;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing runic oar-staff (behind front sleeve, angled diagonally)
  ctx.save();
  ctx.translate(35, 39);
  ctx.rotate(-0.56);

  // Ambient arcane glow around the runic oar-head
  const oarGlow = ctx.createRadialGradient(25, 0, 2, 25, 0, 15);
  oarGlow.addColorStop(0, 'rgba(254, 243, 199, 0.85)');
  oarGlow.addColorStop(0.45, 'rgba(245, 158, 11, 0.45)');
  oarGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = oarGlow;
  ctx.beginPath();
  ctx.arc(25, 0, 15, 0, Math.PI * 2);
  ctx.fill();

  // Staff shaft outline
  ctx.fillStyle = '#0f0509';
  ctx.beginPath();
  ctx.roundRect(-27, -2.5, 45, 5, 2.2);
  ctx.fill();

  // Carved darkwood & bronze staff shaft
  const shaftGrad = ctx.createLinearGradient(-26, -2, 17, 2);
  shaftGrad.addColorStop(0, '#27120c');
  shaftGrad.addColorStop(0.5, '#5b3320');
  shaftGrad.addColorStop(1, '#3d2014');
  ctx.fillStyle = shaftGrad;
  ctx.beginPath();
  ctx.roundRect(-26, -1.6, 43, 3.2, 1.5);
  ctx.fill();

  // Bottom staff cap
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.roundRect(-27.5, -2.1, 3.2, 4.2, 1);
  ctx.fill();

  // Ornate Kashmiri oar-blade staff head (outline)
  ctx.fillStyle = '#11060b';
  ctx.beginPath();
  ctx.moveTo(14, -2.8);
  ctx.lineTo(22, -7.2);
  ctx.quadraticCurveTo(31, -6.5, 34, 0);
  ctx.quadraticCurveTo(31, 6.5, 22, 7.2);
  ctx.lineTo(14, 2.8);
  ctx.closePath();
  ctx.fill();

  // Oar-blade body gradient
  const oarGrad = ctx.createLinearGradient(15, -6, 33, 6);
  oarGrad.addColorStop(0, '#4a1d1f');
  oarGrad.addColorStop(0.45, '#9a3412');
  oarGrad.addColorStop(0.85, '#d97706');
  oarGrad.addColorStop(1, '#fde68a');
  ctx.fillStyle = oarGrad;
  ctx.beginPath();
  ctx.moveTo(15.2, -2);
  ctx.lineTo(22.2, -5.8);
  ctx.quadraticCurveTo(29.8, -5.2, 32.5, 0);
  ctx.quadraticCurveTo(29.8, 5.2, 22.2, 5.8);
  ctx.lineTo(15.2, 2);
  ctx.closePath();
  ctx.fill();

  // Glowing runic sigil etched on the oar-blade
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(29.5, 0);
  ctx.moveTo(23.5, -3);
  ctx.lineTo(26.5, 0);
  ctx.lineTo(23.5, 3);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(27.8, 0, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Brass collar & floating saffron tassel beneath oar-head
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(13, -3, 2.8, 6, 1);
  ctx.fill();

  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.moveTo(14, 2.8);
  ctx.lineTo(11, 9.5);
  ctx.lineTo(14.5, 8);
  ctx.lineTo(16, 2.8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Floating tattered saffron-maroon sorcerer robe (outer silhouette)
  ctx.fillStyle = '#11060b';
  ctx.beginPath();
  ctx.moveTo(18, 28);
  ctx.quadraticCurveTo(30, 23, 42, 28.5);
  ctx.lineTo(46, 51);
  ctx.lineTo(41, 58);
  ctx.lineTo(37, 51.5);
  ctx.lineTo(33.5, 60.5);
  ctx.lineTo(29.5, 53);
  ctx.lineTo(25.5, 61);
  ctx.lineTo(21.5, 52.5);
  ctx.lineTo(17, 57.5);
  ctx.lineTo(14.5, 50);
  ctx.closePath();
  ctx.fill();

  // Robe main gradient (deep maroon to burning saffron hem)
  const robeGrad = ctx.createLinearGradient(16, 26, 44, 59);
  robeGrad.addColorStop(0, '#3f0d19');
  robeGrad.addColorStop(0.48, '#7f1d2c');
  robeGrad.addColorStop(0.8, '#b45309');
  robeGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(19.5, 29);
  ctx.quadraticCurveTo(30, 24.8, 40.5, 29.5);
  ctx.lineTo(44.2, 50.5);
  ctx.lineTo(40.2, 56.2);
  ctx.lineTo(36.8, 50);
  ctx.lineTo(33.2, 58.2);
  ctx.lineTo(29.5, 51.2);
  ctx.lineTo(25.5, 58.8);
  ctx.lineTo(21.5, 51);
  ctx.lineTo(17.8, 55.5);
  ctx.lineTo(16, 49.5);
  ctx.closePath();
  ctx.fill();

  // Vertical arcane robe folds for depth
  ctx.strokeStyle = 'rgba(20, 6, 12, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(25, 34);
  ctx.quadraticCurveTo(23.5, 44, 22, 52);
  ctx.moveTo(35, 34);
  ctx.quadraticCurveTo(36.5, 44, 37, 51);
  ctx.stroke();

  // Dark hollow cowl/collar void
  ctx.fillStyle = '#090307';
  ctx.beginPath();
  ctx.ellipse(30, 28.5, 8.2, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Saffron-gold Kashmiri mantle / shoulder shawl with tilla trim
  const shawlGrad = ctx.createLinearGradient(17, 27, 43, 39);
  shawlGrad.addColorStop(0, '#9a3412');
  shawlGrad.addColorStop(0.5, '#d97706');
  shawlGrad.addColorStop(1, '#fbbf24');
  ctx.fillStyle = shawlGrad;
  ctx.beginPath();
  ctx.moveTo(17.5, 29.5);
  ctx.quadraticCurveTo(30, 36.5, 42.2, 29.8);
  ctx.lineTo(43.2, 35.2);
  ctx.quadraticCurveTo(30, 41.5, 16.8, 35);
  ctx.closePath();
  ctx.fill();

  // Tilla gold embroidery trim along shawl edge
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(17.5, 34.4);
  ctx.quadraticCurveTo(30, 40.5, 42.5, 34.6);
  ctx.stroke();

  // Runic waist sash
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(20, 43.5);
  ctx.quadraticCurveTo(30, 46, 40.5, 43);
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(30, 44.8, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Flowing front mage sleeve & spectral hand near staff
  ctx.fillStyle = '#11060b';
  ctx.beginPath();
  ctx.moveTo(19, 32);
  ctx.lineTo(27.5, 37);
  ctx.lineTo(26, 45);
  ctx.lineTo(17, 41);
  ctx.closePath();
  ctx.fill();

  const sleeveGrad = ctx.createLinearGradient(18, 33, 27, 44);
  sleeveGrad.addColorStop(0, '#5e1424');
  sleeveGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = sleeveGrad;
  ctx.beginPath();
  ctx.moveTo(19.6, 33);
  ctx.lineTo(26.5, 37.5);
  ctx.lineTo(25.2, 43.8);
  ctx.lineTo(18.2, 40.2);
  ctx.closePath();
  ctx.fill();

  // Spectral dark-wrapped hands gripping/channeling the staff
  ctx.fillStyle = '#12070c';
  ctx.beginPath();
  ctx.arc(26.5, 41.5, 3.1, 0, Math.PI * 2);
  ctx.arc(37.5, 37.2, 2.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(26.5, 41.5, 1.6, 0, Math.PI * 2);
  ctx.arc(37.5, 37.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Glowing amber aura around the lantern-orb head
  const headGlow = ctx.createRadialGradient(30, 17.5, 2, 30, 17.5, 17);
  headGlow.addColorStop(0, 'rgba(254, 249, 195, 0.9)');
  headGlow.addColorStop(0.45, 'rgba(251, 146, 60, 0.5)');
  headGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = headGlow;
  ctx.beginPath();
  ctx.arc(30, 17.5, 17, 0, Math.PI * 2);
  ctx.fill();

  // Lantern-orb head outer outline
  ctx.fillStyle = '#140709';
  ctx.beginPath();
  ctx.arc(30, 17.5, 9.6, 0, Math.PI * 2);
  ctx.fill();

  // Glowing amber lantern-orb core
  const orbGrad = ctx.createRadialGradient(28.5, 15.5, 1.5, 30, 17.5, 8.6);
  orbGrad.addColorStop(0, '#fefce8');
  orbGrad.addColorStop(0.4, '#fbbf24');
  orbGrad.addColorStop(0.78, '#ea580c');
  orbGrad.addColorStop(1, '#7c2d12');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(30, 17.5, 8.3, 0, Math.PI * 2);
  ctx.fill();

  // Delicate dark bronze lantern-cage meridian ribs around the orb
  ctx.strokeStyle = 'rgba(42, 16, 12, 0.75)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(30, 17.5, 4.4, 8.1, 0, 0, Math.PI * 2);
  ctx.moveTo(21.8, 17.5);
  ctx.lineTo(38.2, 17.5);
  ctx.stroke();

  // Floating brass lantern crown/finial above the orb
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(30, 6.2, 2.1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(25.5, 9.5);
  ctx.lineTo(30, 7.6);
  ctx.lineTo(34.5, 9.5);
  ctx.closePath();
  ctx.fill();

  // Sharp glowing slit eyes (Swordigo mage signature)
  ctx.fillStyle = '#1f0809';
  ctx.beginPath();
  ctx.ellipse(26.6, 17.4, 2.3, 1.1, 0.22, 0, Math.PI * 2);
  ctx.ellipse(33.4, 17.4, 2.3, 1.1, -0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.ellipse(26.7, 17.4, 1.7, 0.65, 0.22, 0, Math.PI * 2);
  ctx.ellipse(33.3, 17.4, 1.7, 0.65, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Warm amber rim-light along right robe silhouette
  ctx.strokeStyle = 'rgba(253, 186, 116, 0.65)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(40.5, 29.8);
  ctx.lineTo(44, 50);
  ctx.stroke();

  tex.refresh();
}
