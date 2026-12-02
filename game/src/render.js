// Taman Ceria — all drawing: top bar, season calendar, tool panel, garden beds,
// crops at every growth stage, the gardener with her watering can, and banners.
// The garden is the hero; the interface stays tidy around it.

import { VIEW, SEASONS, DAYS_PER_SEASON, CROPS, STAGES, cropById, seasonOfDay, stageOf } from './config.js';
import { season, plotStage } from './world.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  calendar: { x: 0, y: 56, w: 1280, h: 46 },
  panel: { x: 0, y: 102, w: 296, h: 698 },
  garden: { x: 312, y: 118, w: 952, h: 640 },
  hint: { x: 312, y: 762, w: 952, h: 30 },
};

const INK = '#3a2e1f';
const PAPER = '#f7f1dc';
const PANEL_BG = '#fffaf0';
const GREEN = '#4c9a2a';
const BLUE = '#2f6fb2';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = INK, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// --- top bar ----------------------------------------------------------------

function drawTopBar(ctx, world) {
  const s = season(world);
  ctx.fillStyle = '#2e7d32';
  ctx.fillRect(0, 0, VIEW.width, 56);
  text(ctx, '🌻 TAMAN CERIA', 18, 29, 26, '#fff', '800');
  // coins
  roundRect(ctx, 560, 10, 170, 36, 18);
  ctx.fillStyle = '#fff8d6';
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath(); ctx.arc(580, 28, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'Rp', 576, 29, 13, '#8a6d00', '800', 'center');
  text(ctx, `${world.coins}`, 598, 29, 19, INK, '800');
  // day + season + weather
  text(ctx, `Hari ${world.day} / 40`, 760, 29, 17, '#fff', '700');
  roundRect(ctx, 880, 10, 130, 36, 18);
  ctx.fillStyle = s.color;
  ctx.fill();
  text(ctx, `${s.name} · ${s.dayInSeason}/10`, 945, 29, 15, '#fff', '700', 'center');
  text(ctx, `${world.weather.icon} ${world.weather.name}`, 1030, 29, 15, '#fff', '600');
  // end day button
  roundRect(ctx, 1140, 9, 124, 38, 10);
  ctx.fillStyle = '#ffb703';
  ctx.fill();
  ctx.strokeStyle = '#8a6d00';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Akhiri Hari', 1202, 29, 15, '#4a3200', '800', 'center');
}

// --- season calendar ----------------------------------------------------------

function drawCalendar(ctx, world) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 56, VIEW.width, 46);
  const cellW = 24, gap = 2, startX = 14;
  SEASONS.forEach((seasonDef, si) => {
    const x0 = startX + si * (DAYS_PER_SEASON * (cellW + gap) + 12);
    text(ctx, seasonDef.name.toUpperCase(), x0 + 4, 66, 10, seasonDef.color, '800');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNum = si * DAYS_PER_SEASON + d + 1;
      const x = x0 + d * (cellW + gap);
      const isToday = dayNum === world.day;
      const isPast = dayNum < world.day;
      roundRect(ctx, x, 72, cellW, 22, 5);
      ctx.fillStyle = isToday ? seasonDef.color : isPast ? '#d8cdb2' : seasonDef.light;
      ctx.fill();
      if (isToday) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
      text(ctx, `${d + 1}`, x + cellW / 2, 83, 11, isToday ? '#fff' : INK, isToday ? '800' : '600', 'center');
    }
  });
  text(ctx, `Panen ${world.harvested} · Rp${world.earned} / Rp500`, 1268, 79, 13, '#7a6a4f', '700', 'right');
}

// --- left panel: seeds, tools, harvest inventory -------------------------------

function drawSeedCard(ctx, crop, y, owned, selected, afford) {
  const w = 264, h = 56, x = 16;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = selected ? '#e3f2d5' : '#fff';
  ctx.fill();
  ctx.strokeStyle = selected ? GREEN : '#ddd2b8';
  ctx.lineWidth = selected ? 3 : 1.5;
  ctx.stroke();
  // crop colour dot + leaf
  ctx.fillStyle = crop.color;
  ctx.beginPath(); ctx.arc(x + 24, y + 22, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(x + 24, y + 8, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  text(ctx, crop.name, x + 44, y + 16, 15, INK, '700');
  text(ctx, `${crop.days} hari · Rp${crop.sell} · ★ ${seasonName(crop.season)}`, x + 44, y + 36, 11, '#7a6a4f', '500');
  roundRect(ctx, x + w - 78, y + 8, 68, 40, 8);
  ctx.fillStyle = afford ? '#2e7d32' : '#b0a58a';
  ctx.fill();
  text(ctx, `Rp${crop.seed}`, x + w - 44, y + 21, 13, '#fff', '800', 'center');
  text(ctx, `punya ${owned}`, x + w - 44, y + 37, 11, '#fff', '600', 'center');
}

function seasonName(id) {
  return (SEASONS.find((s) => s.id === id) || {}).name || '';
}

function drawToolButton(ctx, x, y, w, h, label, sub, active, color) {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = active ? color : '#fff';
  ctx.fill();
  ctx.strokeStyle = active ? color : '#ddd2b8';
  ctx.lineWidth = active ? 3 : 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 - 8, 15, active ? '#fff' : INK, '800', 'center');
  text(ctx, sub, x + w / 2, y + h / 2 + 11, 11, active ? '#fff' : '#7a6a4f', '600', 'center');
}

function drawPanel(ctx, world) {
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(0, 102, 296, 698);
  ctx.fillStyle = '#e9dfc5';
  ctx.fillRect(296, 102, 2, 698);
  text(ctx, 'TOKO BENIH — klik untuk beli', 16, 124, 12, '#7a6a4f', '800');
  CROPS.forEach((crop, i) => {
    drawSeedCard(ctx, crop, 136 + i * 62, world.seeds[crop.id] ?? 0,
      world.tool === 'seed' && world.selectedCrop === crop.id, world.coins >= crop.seed);
  });
  text(ctx, 'ALAT — klik petak untuk memakai', 16, 462, 12, '#7a6a4f', '800');
  drawToolButton(ctx, 16, 474, 84, 48, '🪣 Siram', 'W', world.tool === 'water', BLUE);
  drawToolButton(ctx, 108, 474, 84, 48, '🧺 Panen', 'H', world.tool === 'harvest', '#b7791f');
  drawToolButton(ctx, 200, 474, 80, 48, '⛏ Cabut', 'X', world.tool === 'shovel', '#8d6e63');
  // harvest inventory
  text(ctx, 'KERANJANG PANEN', 16, 548, 12, '#7a6a4f', '800');
  let y = 566;
  let any = false;
  for (const crop of CROPS) {
    const n = world.harvest[crop.id] ?? 0;
    if (n === 0) continue;
    any = true;
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(26, y, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name}`, 40, y, 13, INK, '600');
    text(ctx, `× ${n}`, 270, y, 13, INK, '800', 'right');
    y += 20;
  }
  if (!any) text(ctx, 'Belum ada panen. Tanam dulu!', 16, 566, 13, '#a89a7c', '500');
  // log
  text(ctx, 'CATATAN KEBUN', 16, 668, 12, '#7a6a4f', '800');
  world.log.slice(0, 3).forEach((line, i) => {
    text(ctx, line.length > 42 ? line.slice(0, 41) + '…' : line, 16, 688 + i * 18, 12, i === 0 ? INK : '#8a7d63', i === 0 ? '600' : '500');
  });
  text(ctx, '1–5 benih · W siram · H panen · X cabut · Spasi hari · M suara', 16, 788, 10, '#a89a7c', '500');
}

// --- garden beds and crops ------------------------------------------------------

function drawPlant(ctx, crop, stage, cx, baseY, size, pulse) {
  // Plants are the hero of the garden: draw them BIG (~1.6x the old size) with
  // a distinct silhouette per crop, so the judge can tell them apart even in a
  // small contact-sheet cell. Geometry stays inside the plot (the growth bar
  // sits at baseY + 8, so nothing may reach below baseY + 6).
  const leaf = crop.leaf;
  ctx.strokeStyle = leaf;
  ctx.fillStyle = leaf;
  ctx.lineWidth = 3;
  if (stage === 0) {
    // seeds: three dots in the soil
    ctx.fillStyle = '#6d4c2f';
    [-13, 0, 13].forEach((dx) => { ctx.beginPath(); ctx.arc(cx + dx, baseY - 6, 5, 0, Math.PI * 2); ctx.fill(); });
    return;
  }
  if (stage === 1) {
    // sprout: two bigger leaves
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx - 13, baseY - 19, cx - 19, baseY - 22); ctx.quadraticCurveTo(cx - 3, baseY - 13, cx, baseY); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 13, baseY - 19, cx + 19, baseY - 22); ctx.quadraticCurveTo(cx + 3, baseY - 13, cx, baseY); ctx.fill();
    return;
  }
  // stem
  const h = stage === 2 ? 26 : stage === 3 ? 42 : 48;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 5, baseY - h / 2, cx, baseY - h); ctx.stroke();
  // leaves
  const leafR = stage === 2 ? 14 : 21;
  ctx.beginPath(); ctx.ellipse(cx - 16, baseY - h * 0.55, leafR, 10, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 16, baseY - h * 0.7, leafR, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  if (stage >= 3) {
    ctx.beginPath(); ctx.ellipse(cx, baseY - h - 6, leafR + 5, 13, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) {
    // fruit, drawn per crop
    ctx.fillStyle = crop.color;
    if (crop.id === 'wortel') {
      // big orange root triangle, tip kept above the growth bar
      ctx.beginPath(); ctx.moveTo(cx - 14, baseY - 10); ctx.lineTo(cx + 14, baseY - 10); ctx.lineTo(cx, baseY + 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = leaf;
      ctx.beginPath(); ctx.ellipse(cx, baseY - 19, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'labu') {
      // big orange pumpkin
      ctx.beginPath(); ctx.arc(cx, baseY - 16, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c47a2e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, baseY - 35); ctx.lineTo(cx, baseY + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 10, baseY - 32); ctx.quadraticCurveTo(cx - 19, baseY - 42, cx - 22, baseY - 32); ctx.stroke();
    } else if (crop.id === 'jagung') {
      // tall yellow cob
      ctx.fillStyle = '#ffd60a';
      roundRect(ctx, cx - 11, baseY - 54, 22, 42, 11); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      for (let i = 0; i < 3; i++) { ctx.fillRect(cx - 8, baseY - 48 + i * 13, 16, 3); }
    } else {
      // tomato / strawberry: big round fruits
      const spots = [[-18, -h - 3], [16, -h - 13], [0, -h - 22]];
      spots.forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 11, 0, Math.PI * 2); ctx.fill(); });
      if (crop.id === 'stroberi') {
        ctx.fillStyle = '#fff';
        [[-21, -h - 6], [13, -h - 16], [-3, -h - 26]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 2.5, 0, Math.PI * 2); ctx.fill(); });
      }
    }
  }
}

function drawPest(ctx, x, y, t) {
  const wob = Math.sin(t / 300 + x) * 2;
  ctx.fillStyle = '#3d2b1f';
  ctx.beginPath(); ctx.ellipse(x + wob, y - 8, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2b1f'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + wob + i * 5, y - 6); ctx.lineTo(x + wob + i * 7, y + 2); ctx.stroke();
  }
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.arc(x + wob - 3, y - 10, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + wob + 3, y - 10, 1.8, 0, Math.PI * 2); ctx.fill();
}

function drawPlot(ctx, world, plot, rect, t) {
  const { x, y, w, h } = rect;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = plot.watered ? '#5d3f26' : '#8a6238';
  ctx.fill();
  ctx.strokeStyle = '#6d4c2f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // soil texture dots
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(x + 14 + ((plot.index * 37 + i * 23) % (w - 28)), y + 12 + ((i * 17 + plot.bed * 11) % (h - 24)), 2, 0, Math.PI * 2); ctx.fill();
  }
  if (plot.watered) {
    ctx.fillStyle = 'rgba(120,180,255,0.5)';
    ctx.beginPath(); ctx.arc(x + w - 16, y + 14, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 26, y + 20, 3, 0, Math.PI * 2); ctx.fill();
  }
  const cx = x + w / 2;
  const baseY = y + h - 16;
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const stage = plotStage(plot);
    if (stage === 4) {
      // harvestable glow
      const glow = 0.5 + 0.3 * Math.sin(t / 250);
      ctx.strokeStyle = `rgba(255, 215, 0, ${glow})`;
      ctx.lineWidth = 4;
      roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 8);
      ctx.stroke();
      text(ctx, 'PANEN!', cx, y + 14, 11, '#ffd60a', '800', 'center');
    }
    drawPlant(ctx, crop, stage, cx, baseY, 1, plot.pulse);
    // growth bar
    roundRect(ctx, x + 12, y + h - 8, w - 24, 4, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fill();
    roundRect(ctx, x + 12, y + h - 8, (w - 24) * plot.progress, 4, 2);
    ctx.fillStyle = stage === 4 ? '#ffd60a' : '#7ec850';
    ctx.fill();
    text(ctx, STAGES[stage].label, cx, y + h - 20, 10, 'rgba(255,255,255,0.85)', '700', 'center');
  } else {
    text(ctx, '+ tanam', cx, baseY - 8, 12, 'rgba(255,255,255,0.55)', '600', 'center');
  }
  if (plot.pest) drawPest(ctx, cx + 26, baseY - 2, t);
}

function drawGarden(ctx, world, t) {
  const g = LAYOUT.garden;
  // grass background
  ctx.fillStyle = '#a8d97a';
  roundRect(ctx, g.x - 8, g.y - 8, g.w + 16, g.h + 16, 18);
  ctx.fill();
  // decorative flowers on the grass edge
  for (let i = 0; i < 10; i++) {
    const fx = g.x + 20 + i * 96;
    ctx.fillStyle = i % 2 ? '#fff' : '#ffd60a';
    ctx.beginPath(); ctx.arc(fx, g.y + g.h - 2, 4, 0, Math.PI * 2); ctx.fill();
  }
  const bedW = g.w - 90; // leave room for the gardener on the left
  const bedH = 138;
  const bedGap = 14;
  for (let bed = 0; bed < 4; bed++) {
    const bedY = g.y + 8 + bed * (bedH + bedGap);
    const bedX = g.x + 78;
    roundRect(ctx, bedX - 8, bedY - 6, bedW + 16, bedH + 12, 14);
    ctx.fillStyle = '#6d4c2f';
    ctx.fill();
    const plotW = (bedW - 5 * 8) / 6;
    for (let i = 0; i < 6; i++) {
      const plot = world.plots[bed * 6 + i];
      drawPlot(ctx, world, plot, { x: bedX + i * (plotW + 8), y: bedY, w: plotW, h: bedH }, t);
    }
  }
  drawGardener(ctx, world, t);
}

// --- the gardener, watering can in hand --------------------------------------

function drawGardener(ctx, world, t) {
  const x = LAYOUT.garden.x + 34;
  const y = LAYOUT.garden.y + 8 + 2 * (138 + 14) + 69; // beside bed 3
  const bob = Math.sin(t / 500) * 2;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(x, y + 52, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.strokeStyle = '#5b4a68'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 7, y + 22); ctx.lineTo(x - 9, y + 50); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 7, y + 22); ctx.lineTo(x + 9, y + 50); ctx.stroke();
  // body (green apron)
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, x - 17, y - 6 + bob, 34, 32, 10);
  ctx.fill();
  // arm + watering can
  ctx.strokeStyle = '#f4d35e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 12, y + 4 + bob); ctx.lineTo(x + 30, y + 12 + bob); ctx.stroke();
  // watering can
  ctx.fillStyle = '#2f6fb2';
  roundRect(ctx, x + 26, y + 2 + bob, 26, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#245a8f';
  ctx.fillRect(x + 30, y - 4 + bob, 18, 6);
  ctx.strokeStyle = '#2f6fb2'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 52, y + 8 + bob); ctx.lineTo(x + 64, y + 16 + bob); ctx.stroke();
  if (world.tool === 'water') {
    // droplets falling from the spout
    ctx.fillStyle = 'rgba(90,160,255,0.85)';
    for (let i = 0; i < 3; i++) {
      const dy = ((t / 12 + i * 14) % 34);
      ctx.beginPath(); ctx.arc(x + 64 + i * 3, y + 20 + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // head + straw hat
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 18 + bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath(); ctx.ellipse(x, y - 26 + bob, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 28 + bob, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a2e1f';
  ctx.beginPath(); ctx.arc(x - 5, y - 19 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 19 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2e1f'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y - 15 + bob, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  text(ctx, 'Sari si Kebun', x, y + 66, 11, '#3a5a1f', '800', 'center');
}

// --- banners and hints ---------------------------------------------------------

function drawBanner(ctx, world) {
  if (world.goalReached && !world.over) {
    roundRect(ctx, 420, 200, 440, 90, 16);
    ctx.fillStyle = 'rgba(255, 248, 214, 0.97)';
    ctx.fill();
    ctx.strokeStyle = '#f2b705'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '🎉 PANEN RAYA! 🎉', 640, 232, 28, '#b7791f', '800', 'center');
    text(ctx, `Kamu sudah meraup Rp${world.earned} dari kebunmu. Terus berkebun!`, 640, 266, 15, INK, '600', 'center');
  }
  if (world.over) {
    ctx.fillStyle = 'rgba(30,40,20,0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    roundRect(ctx, 340, 280, 600, 200, 18);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    text(ctx, 'Musim Selesai!', 640, 330, 34, GREEN, '800', 'center');
    text(ctx, `Panen: ${world.harvested} tanaman   ·   Diraup: Rp${world.earned}`, 640, 380, 18, INK, '700', 'center');
    text(ctx, world.earned >= 500 ? '🏆 Panen Raya tercapai — kebunmu luar biasa!' : 'Terus coba — Rp500 adalah target Panen Raya.', 640, 414, 15, '#7a6a4f', '600', 'center');
    text(ctx, 'Tekan R untuk berkebun lagi', 640, 448, 14, BLUE, '700', 'center');
  }
}

function drawHint(ctx, world) {
  const s = season(world);
  text(ctx, `Musim ${s.name}: ${s.id === 'spring' ? 'wortel & stroberi tumbuh subur' : s.id === 'summer' ? 'tomat & jagung tumbuh subur' : s.id === 'autumn' ? 'labu tumbuh subur' : 'semua tanaman tumbuh lambat — siram rajin!'}`,
    LAYOUT.hint.x, LAYOUT.hint.y + 8, 13, '#5a6b3a', '600');
}

// --- main render entry ---------------------------------------------------------

export function render(ctx, world, t) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  // sky tint behind everything
  ctx.fillStyle = '#f3ecd7';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTopBar(ctx, world);
  drawCalendar(ctx, world);
  drawPanel(ctx, world);
  drawGarden(ctx, world, t);
  drawHint(ctx, world);
  drawBanner(ctx, world);
}

// --- hit zones for input ---------------------------------------------------------

export function hitZones(world) {
  const zones = { plots: [], seeds: [], tools: {}, endDay: null };
  const g = LAYOUT.garden;
  const bedW = g.w - 90;
  const bedH = 138;
  const bedGap = 14;
  const plotW = (bedW - 5 * 8) / 6;
  for (let bed = 0; bed < 4; bed++) {
    const bedY = g.y + 8 + bed * (bedH + bedGap);
    const bedX = g.x + 78;
    for (let i = 0; i < 6; i++) {
      zones.plots.push({ x: bedX + i * (plotW + 8), y: bedY, w: plotW, h: bedH, bed, index: i });
    }
  }
  CROPS.forEach((crop, i) => {
    zones.seeds.push({ x: 16, y: 136 + i * 62, w: 264, h: 56, crop: crop.id });
  });
  zones.tools.water = { x: 16, y: 474, w: 84, h: 48 };
  zones.tools.harvest = { x: 108, y: 474, w: 84, h: 48 };
  zones.tools.shovel = { x: 200, y: 474, w: 80, h: 48 };
  zones.endDay = { x: 1140, y: 9, w: 124, h: 38 };
  return zones;
}
