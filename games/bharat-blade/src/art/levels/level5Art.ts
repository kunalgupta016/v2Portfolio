import Phaser from 'phaser';

/**
 * Registers the Level 5 (Sonamarg Ice Shaft) signature enemy texture:
 * 'enemy_lvl5' (66x78) — Glacial Executioner (inspired by Zudara the Executioner).
 */
export function registerLevel5Art(scene: Phaser.Scene): void {
  const key = 'enemy_lvl5';
  if (scene.textures.exists(key)) return;

  const w = 66;
  const h = 78;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;

  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, w, h);

  const cx = 28;
  const baseY = 75;

  // 1. Subtle glacial-frost aura behind the executioner
  const auraGrad = ctx.createRadialGradient(cx, baseY - 36, 4, cx, baseY - 36, 30);
  auraGrad.addColorStop(0, 'rgba(103, 232, 249, 0.22)');
  auraGrad.addColorStop(0.6, 'rgba(30, 64, 175, 0.12)');
  auraGrad.addColorStop(1, 'rgba(8, 18, 33, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(cx, baseY - 36, 30, 0, Math.PI * 2);
  ctx.fill();

  // 2. Dark Executioner Cape / Back-cloak
  const cloakGrad = ctx.createLinearGradient(cx, baseY - 52, cx, baseY - 6);
  cloakGrad.addColorStop(0, '#0f172a');
  cloakGrad.addColorStop(0.6, '#1e293b');
  cloakGrad.addColorStop(1, '#081221');
  ctx.fillStyle = cloakGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 14, baseY - 48);
  ctx.lineTo(cx + 14, baseY - 48);
  ctx.lineTo(cx + 18, baseY - 10);
  ctx.lineTo(cx + 11, baseY - 14);
  ctx.lineTo(cx + 4, baseY - 8);
  ctx.lineTo(cx - 4, baseY - 13);
  ctx.lineTo(cx - 11, baseY - 8);
  ctx.lineTo(cx - 18, baseY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Heavy Glacial-Iron Greaves & Sabatons
  const greaveGrad = ctx.createLinearGradient(cx - 12, baseY - 22, cx + 12, baseY);
  greaveGrad.addColorStop(0, '#64748b');
  greaveGrad.addColorStop(0.45, '#1e293b');
  greaveGrad.addColorStop(1, '#09111e');
  ctx.fillStyle = greaveGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.5;

  // Left leg + sabaton
  ctx.beginPath();
  ctx.roundRect(cx - 12, baseY - 21, 9, 19, 2);
  ctx.fill();
  ctx.stroke();
  // Right leg + sabaton
  ctx.beginPath();
  ctx.roundRect(cx + 3, baseY - 21, 9, 19, 2);
  ctx.fill();
  ctx.stroke();

  // Iced knee-guards
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#081221';
  ctx.lineWidth = 1.1;
  for (const kx of [cx - 7.5, cx + 7.5]) {
    ctx.beginPath();
    ctx.moveTo(kx, baseY - 22);
    ctx.lineTo(kx + 4, baseY - 17);
    ctx.lineTo(kx, baseY - 13);
    ctx.lineTo(kx - 4, baseY - 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 4. Armored Tassets & Executioner's Tabard
  const armorGrad = ctx.createLinearGradient(cx - 14, baseY - 50, cx + 14, baseY - 20);
  armorGrad.addColorStop(0, '#94a3b8');
  armorGrad.addColorStop(0.35, '#334155');
  armorGrad.addColorStop(0.8, '#0f172a');
  armorGrad.addColorStop(1, '#081221');

  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.6;

  // Left & Right Hip Tassets
  ctx.beginPath();
  ctx.moveTo(cx - 13, baseY - 27);
  ctx.lineTo(cx - 5, baseY - 27);
  ctx.lineTo(cx - 6, baseY - 15);
  ctx.lineTo(cx - 15, baseY - 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 5, baseY - 27);
  ctx.lineTo(cx + 13, baseY - 27);
  ctx.lineTo(cx + 15, baseY - 17);
  ctx.lineTo(cx + 6, baseY - 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central Executioner Tabard (deep frost-indigo with cyan trim)
  const tabardGrad = ctx.createLinearGradient(cx, baseY - 27, cx, baseY - 10);
  tabardGrad.addColorStop(0, '#1e3a5f');
  tabardGrad.addColorStop(1, '#081221');
  ctx.fillStyle = tabardGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 5, baseY - 27);
  ctx.lineTo(cx + 5, baseY - 27);
  ctx.lineTo(cx + 6, baseY - 11);
  ctx.lineTo(cx, baseY - 8);
  ctx.lineTo(cx - 6, baseY - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Frost rim on tabard
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx - 4.5, baseY - 12);
  ctx.lineTo(cx, baseY - 9.5);
  ctx.lineTo(cx + 4.5, baseY - 12);
  ctx.stroke();

  // 5. Broad Glacial-Iron Cuirass (Chestplate)
  ctx.fillStyle = armorGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 14, baseY - 48);
  ctx.lineTo(cx + 14, baseY - 48);
  ctx.lineTo(cx + 12, baseY - 27);
  ctx.lineTo(cx, baseY - 24);
  ctx.lineTo(cx - 12, baseY - 27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glacial-cyan chest seam & ice-core clasp
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.7)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - 11, baseY - 45);
  ctx.lineTo(cx, baseY - 37);
  ctx.lineTo(cx + 11, baseY - 45);
  ctx.stroke();

  // Heavy Belt & Glowing Cyan Rune Buckle
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.3;
  ctx.fillRect(cx - 13, baseY - 29, 26, 4.5);
  ctx.strokeRect(cx - 13, baseY - 29, 26, 4.5);

  ctx.save();
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#a5f3fc';
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 30.5);
  ctx.lineTo(cx + 4, baseY - 26.75);
  ctx.lineTo(cx, baseY - 23);
  ctx.lineTo(cx - 4, baseY - 26.75);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 6. Left Armored Arm & Gauntlet
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(cx - 18, baseY - 42, 6, 15, 2);
  ctx.fill();
  ctx.stroke();

  // Left clawed gauntlet
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(cx - 19, baseY - 29, 7, 7, 2);
  ctx.fill();
  ctx.stroke();

  // Right Armored Arm (holding the halberd)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(cx + 12, baseY - 42, 6, 13, 2);
  ctx.fill();
  ctx.stroke();

  // 7. Massive Spiked Ice-Armored Pauldrons
  const pauldronGrad = ctx.createLinearGradient(cx - 22, baseY - 56, cx + 22, baseY - 38);
  pauldronGrad.addColorStop(0, '#cbd5e1');
  pauldronGrad.addColorStop(0.4, '#334155');
  pauldronGrad.addColorStop(1, '#0f172a');

  const spikeGrad = ctx.createLinearGradient(cx, baseY - 60, cx, baseY - 44);
  spikeGrad.addColorStop(0, '#ffffff');
  spikeGrad.addColorStop(0.45, '#67e8f9');
  spikeGrad.addColorStop(1, '#0284c7');

  // Ice spikes behind/above pauldrons
  ctx.fillStyle = spikeGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.3;

  // Left pauldron spikes
  ctx.beginPath();
  ctx.moveTo(cx - 12, baseY - 49);
  ctx.lineTo(cx - 17, baseY - 60);
  ctx.lineTo(cx - 14, baseY - 50);
  ctx.lineTo(cx - 22, baseY - 56);
  ctx.lineTo(cx - 18, baseY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right pauldron spikes
  ctx.beginPath();
  ctx.moveTo(cx + 12, baseY - 49);
  ctx.lineTo(cx + 17, baseY - 60);
  ctx.lineTo(cx + 14, baseY - 50);
  ctx.lineTo(cx + 22, baseY - 56);
  ctx.lineTo(cx + 18, baseY - 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main layered Pauldron Plates
  ctx.fillStyle = pauldronGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.6;

  // Left Pauldron
  ctx.beginPath();
  ctx.moveTo(cx - 8, baseY - 48);
  ctx.quadraticCurveTo(cx - 18, baseY - 53, cx - 22, baseY - 43);
  ctx.lineTo(cx - 19, baseY - 37);
  ctx.lineTo(cx - 9, baseY - 41);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right Pauldron
  ctx.beginPath();
  ctx.moveTo(cx + 8, baseY - 48);
  ctx.quadraticCurveTo(cx + 18, baseY - 53, cx + 22, baseY - 43);
  ctx.lineTo(cx + 19, baseY - 37);
  ctx.lineTo(cx + 9, baseY - 41);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp frost rim lighting on pauldrons
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY - 47.5);
  ctx.quadraticCurveTo(cx - 17, baseY - 51, cx - 20.5, baseY - 44);
  ctx.moveTo(cx + 10, baseY - 47.5);
  ctx.quadraticCurveTo(cx + 17, baseY - 51, cx + 20.5, baseY - 44);
  ctx.stroke();

  // 8. Imposing Horned Glacial-Iron Helm & Glowing White-Cyan Eyes
  // Curved Executioner Horns (sweeping outward and upward)
  const hornGrad = ctx.createLinearGradient(cx, baseY - 72, cx, baseY - 55);
  hornGrad.addColorStop(0, '#e0f2fe');
  hornGrad.addColorStop(0.4, '#64748b');
  hornGrad.addColorStop(1, '#0f172a');
  ctx.fillStyle = hornGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.4;

  // Left Horn
  ctx.beginPath();
  ctx.moveTo(cx - 7, baseY - 58);
  ctx.quadraticCurveTo(cx - 17, baseY - 60, cx - 18, baseY - 71);
  ctx.quadraticCurveTo(cx - 12, baseY - 63, cx - 5, baseY - 61);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right Horn
  ctx.beginPath();
  ctx.moveTo(cx + 7, baseY - 58);
  ctx.quadraticCurveTo(cx + 17, baseY - 60, cx + 18, baseY - 71);
  ctx.quadraticCurveTo(cx + 12, baseY - 63, cx + 5, baseY - 61);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Angular Glacial-Iron Helm Dome & Cheek Guards
  const helmGrad = ctx.createLinearGradient(cx - 9, baseY - 66, cx + 9, baseY - 47);
  helmGrad.addColorStop(0, '#94a3b8');
  helmGrad.addColorStop(0.45, '#334155');
  helmGrad.addColorStop(1, '#09111e');
  ctx.fillStyle = helmGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.moveTo(cx, baseY - 66);
  ctx.lineTo(cx + 8, baseY - 61);
  ctx.lineTo(cx + 9, baseY - 50);
  ctx.lineTo(cx + 4, baseY - 46);
  ctx.lineTo(cx - 4, baseY - 46);
  ctx.lineTo(cx - 9, baseY - 50);
  ctx.lineTo(cx - 8, baseY - 61);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central helm crest ridge
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 65);
  ctx.lineTo(cx, baseY - 55);
  ctx.stroke();

  // Deep shadowed T-visor slit
  ctx.fillStyle = '#030712';
  ctx.beginPath();
  ctx.moveTo(cx - 6.5, baseY - 56.5);
  ctx.lineTo(cx + 6.5, baseY - 56.5);
  ctx.lineTo(cx + 5.5, baseY - 52.5);
  ctx.lineTo(cx + 1.5, baseY - 52.5);
  ctx.lineTo(cx + 1.2, baseY - 47.5);
  ctx.lineTo(cx - 1.2, baseY - 47.5);
  ctx.lineTo(cx - 1.5, baseY - 52.5);
  ctx.lineTo(cx - 5.5, baseY - 52.5);
  ctx.closePath();
  ctx.fill();

  // Glowing white-cyan eyes inside the dark visor
  ctx.save();
  ctx.shadowColor = '#67e8f9';
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx - 3.2, baseY - 54.5, 2.0, 1.1, -0.18, 0, Math.PI * 2);
  ctx.ellipse(cx + 3.2, baseY - 54.5, 2.0, 1.1, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 9. Heavy Jagged Crystal Executioner Halberd
  ctx.save();
  ctx.translate(cx + 16, baseY - 34);
  ctx.rotate(0.12);

  // Thick iron-bound halberd shaft
  const shaftGrad = ctx.createLinearGradient(-2.5, -30, 2.5, 28);
  shaftGrad.addColorStop(0, '#64748b');
  shaftGrad.addColorStop(0.25, '#1e293b');
  shaftGrad.addColorStop(1, '#050b14');
  ctx.fillStyle = shaftGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-2.2, -29, 4.4, 58, 1.5);
  ctx.fill();
  ctx.stroke();

  // Iron grip rings & bottom pommel spike
  ctx.fillStyle = '#475569';
  ctx.fillRect(-3, -6, 6, 3);
  ctx.fillRect(-3, 6, 6, 3);
  ctx.beginPath();
  ctx.moveTo(-2, 29);
  ctx.lineTo(2, 29);
  ctx.lineTo(0, 35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Armored gauntlet gripping the shaft
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-4, -2.5, 7.5, 6.5, 2);
  ctx.fill();
  ctx.stroke();

  // Jagged Crystal Spear Tip + Heavy Executioner Axe Head
  const crystalGrad = ctx.createLinearGradient(-5, -39, 16, -12);
  crystalGrad.addColorStop(0, '#ffffff');
  crystalGrad.addColorStop(0.35, '#67e8f9');
  crystalGrad.addColorStop(0.75, '#0284c7');
  crystalGrad.addColorStop(1, '#0f2942');

  ctx.fillStyle = crystalGrad;
  ctx.strokeStyle = '#050b14';
  ctx.lineWidth = 1.4;

  // Top jagged crystal spear point
  ctx.beginPath();
  ctx.moveTo(0, -39);
  ctx.lineTo(4, -27);
  ctx.lineTo(-4, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Back hook-spike (opposite the axe blade)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-2, -25);
  ctx.lineTo(-8, -28);
  ctx.lineTo(-5, -21);
  ctx.lineTo(-2, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Massive Jagged Crystal Executioner Cleaver Blade
  ctx.fillStyle = crystalGrad;
  ctx.beginPath();
  ctx.moveTo(2, -28);
  ctx.lineTo(13, -32);
  ctx.lineTo(16, -24);
  ctx.lineTo(13, -21);
  ctx.lineTo(16, -15);
  ctx.lineTo(10, -10);
  ctx.lineTo(2, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Razor-bright frost-cyan edge highlights on the executioner blade
  ctx.strokeStyle = '#f0f9ff';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(12.5, -31);
  ctx.lineTo(15, -24);
  ctx.lineTo(12.2, -21);
  ctx.lineTo(15, -15.5);
  ctx.lineTo(9.8, -11);
  ctx.stroke();

  ctx.restore();

  tex.refresh();
}
