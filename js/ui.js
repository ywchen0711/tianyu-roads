// Everything drawn at screen resolution over the pixel world: the HUD, signs and names, dialogue boxes with portraits
// and calligraphy names, menus, the shop, the 江湖圖, the title screen and the touch controls. Also runs talk scripts.
import { VW, VH, GROUND, clamp, lerp, ease, KAI, SANS, rnd } from './util.js';
import { held, hit, touch, setTouchLayout, lastDevice } from './input.js';
import { G, S, maxHp, maxQi, atk, def, expNext, useItem, persist, heroChar, TOWNS, loadSaved } from './game.js';
import { MAPS, MAP_POS } from './world.js';
import { HEROES } from './cast.js';
import { NPC_CHARS, bossSpec } from './chars.js';
import { portraitOf, npcPortrait, drawHuman, charOf, heroC, folkTop } from './render.js';
import { ITEMS, KEY_ITEMS, TECHS, techName, techDesc, QUESTS, questProgress, objective, SHOPS, SMITH, swordPrice, armorPrice, SWORD_NAMES, ARMOR_NAMES } from './story.js';
import { sfx, isMuted, setMuted } from './audio.js';
import { canvas } from './util.js';

export const UI = { mode: 'loading', dlg: null, shop: null, menu: null, map: null, card: null, cols: null, fade: 0, fadeTo: 0, onFade: null, progress: 0, title: { sel: 0, hero: 0 }, clicks: [], over: null };
let V, view, W = 0, H = 0, s = 1, ox = 0, oy = 0, dpr = 1;
export function bindView(c) { view = c; V = c.getContext('2d'); }
export function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr);
  view.width = W; view.height = H; view.style.width = innerWidth + 'px'; view.style.height = innerHeight + 'px';
  s = Math.min(W / VW, H / VH);
  const si = Math.floor(s); if (si >= 2 && s - si < 0.12) s = si;   // whole pixels when it costs little
  ox = Math.round((W - VW * s) / 2); oy = Math.round((H - VH * s) / 2);
}
export const screen = () => ({ W, H, s, ox, oy, dpr });
const u = (v) => v * s;
const F = (px, w = 400, fam = SANS) => `${w} ${Math.round(px)}px ${fam}`;
const fs = (v, min = 12) => Math.max(min * dpr, u(v));   // a font size: world pixels, but never too small to read

// ---- drawing helpers
function panel(x, y, w, h, a = 0.82) {
  V.fillStyle = `rgba(10,8,12,${a})`; V.fillRect(x, y, w, h);
  V.strokeStyle = 'rgba(200,170,120,0.55)'; V.lineWidth = Math.max(1, dpr); V.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  V.strokeStyle = 'rgba(160,30,30,0.7)'; V.strokeRect(x + 3 * dpr, y + 3 * dpr, w - 6 * dpr, h - 6 * dpr);
}
function text(t, x, y, size, col = '#f0e6d0', o = {}) {
  V.font = F(size, o.bold ? 700 : 400, o.kai ? KAI : SANS); V.textAlign = o.align || 'left'; V.textBaseline = o.base || 'middle';
  if (o.shadow !== false) { V.fillStyle = 'rgba(0,0,0,0.75)'; V.fillText(t, x + Math.max(1, size * 0.06), y + Math.max(1, size * 0.06)); }
  V.fillStyle = col; V.fillText(t, x, y);
}
function wrap(t, maxW, size, kai) {
  V.font = F(size, 400, kai ? KAI : SANS);
  const lines = []; let line = '';
  for (const ch of t) { if (ch === '\n') { lines.push(line); line = ''; continue; } if (V.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else line += ch; }
  if (line) lines.push(line);
  return lines;
}
function bar(x, y, w, h, k, col, bg = 'rgba(0,0,0,0.6)') { V.fillStyle = bg; V.fillRect(x, y, w, h); V.fillStyle = col; V.fillRect(x, y, w * clamp(k), h); V.fillStyle = 'rgba(255,255,255,0.25)'; V.fillRect(x, y, w * clamp(k), Math.max(1, h * 0.3)); V.strokeStyle = 'rgba(0,0,0,0.8)'; V.lineWidth = dpr; V.strokeRect(x, y, w, h); }
function seal(x, y, sz, chars, col = '#b0141f') {
  V.save(); V.translate(x, y); V.rotate(-0.04); V.fillStyle = col; V.fillRect(-sz / 2, -sz / 2, sz, sz);
  V.strokeStyle = '#f2d8c8'; V.lineWidth = Math.max(1, sz * 0.05); V.strokeRect(-sz * 0.42, -sz * 0.42, sz * 0.84, sz * 0.84);
  V.fillStyle = '#f6e6da'; V.textAlign = 'center'; V.textBaseline = 'middle';
  if (chars.length === 1) { V.font = F(sz * 0.62, 700, KAI); V.fillText(chars, 0, sz * 0.03); }
  else { V.font = F(sz * 0.38, 700, KAI); V.fillText(chars[0], 0, -sz * 0.19); V.fillText(chars[1], 0, sz * 0.21); }
  V.restore();
}
function click(x, y, w, h, fn, label = '') { UI.clicks.push({ x, y, w, h, fn, label }); }
function button(label, x, y, w, h, on, fn, o = {}) {
  V.fillStyle = on ? 'rgba(150,20,30,0.85)' : 'rgba(12,10,16,0.72)'; V.fillRect(x, y, w, h);
  V.strokeStyle = on ? 'rgba(255,220,180,0.9)' : 'rgba(200,170,120,0.5)'; V.lineWidth = Math.max(1, dpr); V.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  text(label, x + w / 2, y + h / 2, o.size || h * 0.46, on ? '#fff4e0' : '#e8dcc4', { align: 'center', kai: true, bold: true });
  click(x, y, w, h, fn, label);
}
function drawImg(img, x, y, sc) { V.imageSmoothingEnabled = false; V.drawImage(img, Math.round(x), Math.round(y), Math.round(img.width * sc), Math.round(img.height * sc)); }
const wx = (x) => ox + (x - (G.camDrawn ?? G.cam)) * s, wy = (y) => oy + y * s;

// ---- the world (pixel buffer) blitted, then words over it
export function blit(buf) {
  V.fillStyle = '#000'; V.fillRect(0, 0, W, H);
  V.imageSmoothingEnabled = false;
  V.drawImage(buf, 0, 0, VW, VH, ox, oy, VW * s, VH * s);
}
function drawWorldTexts() {
  drawSigns();
  drawNumbers();
}
function drawSigns() {
  for (const t of G.wtexts || []) {
    const x = wx(t.x), y = wy(t.y), size = u(t.size || 8);
    if (x < -100 || x > W + 100) continue;
    V.font = F(size, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle';
    if (t.vertical) { const n = t.text.length; for (let i = 0; i < n; i++) { V.fillStyle = t.col; V.fillText(t.text[i], x, y + (i - (n - 1) / 2) * size * 1.02); } continue; }
    if (!t.noShadow) { V.fillStyle = 'rgba(0,0,0,0.6)'; V.fillText(t.text, x + size * 0.06, y + size * 0.06); }
    V.fillStyle = t.col; V.fillText(t.text, x, y);
  }
}
function drawNumbers() {
  // damage numbers
  for (const t of G.texts) {
    const k = t.t / 0.9, size = fs(t.text.length > 3 ? 6 : 8, 13);
    V.globalAlpha = 1 - k * k; text(t.text, wx(t.x), wy(t.y), size * (k < 0.15 ? 1.3 - k * 2 : 1), t.col, { align: 'center', bold: true }); V.globalAlpha = 1;
  }
  // names of the folk nearby, and the prompt
  const p = G.p;
  for (const n of G.npcs) if (!n.hidden && (Math.abs(n.x - p.x) < 60 || window.__jhAllNames)) text(n.name, wx(n.x), wy(n.y - (n.hero && NPC_CHARS[n.hero] ? folkTop(NPC_CHARS[n.hero]) : 52)), fs(5.5, 11), '#f4e4c0', { align: 'center', kai: true });
  if (G.prompt && UI.mode === 'play' && !UI.dlg) {
    const r = G.prompt.ref, x = wx(G.prompt.kind === 'npc' ? r.x : r.x + r.doorX), y = wy(G.prompt.kind === 'npc' ? r.y - (r.hero && NPC_CHARS[r.hero] ? folkTop(NPC_CHARS[r.hero]) : 52) - 10 : p.y - 62) + Math.sin(G.time * 5) * u(1);
    const key = touch.on ? '談' : lastDevice === 'pad' ? 'RB' : '↑/E';
    const label = key + '  ' + G.prompt.label, size = fs(6, 12);
    V.font = F(size, 700, KAI); const w = V.measureText(label).width + size;
    V.fillStyle = 'rgba(10,8,12,0.8)'; V.fillRect(x - w / 2, y - size * 0.8, w, size * 1.6); V.strokeStyle = 'rgba(220,180,120,0.7)'; V.strokeRect(x - w / 2, y - size * 0.8, w, size * 1.6);
    text(label, x, y, size, '#ffe6b0', { align: 'center', kai: true, bold: true });
  }
}

// ---- the HUD
function drawHUD() {
  const C = heroChar(), m = Math.max(8 * dpr, u(4)), ph = Math.max(46 * dpr, u(26));
  const pw = ph;
  V.fillStyle = 'rgba(8,6,10,0.65)'; V.fillRect(ox + m, oy + m, pw, ph); V.strokeStyle = 'rgba(200,160,110,0.7)'; V.lineWidth = dpr; V.strokeRect(ox + m, oy + m, pw, ph);
  const por = portraitOf(C, 'hero:' + C.id, 40);
  V.save(); V.beginPath(); V.rect(ox + m, oy + m, pw, ph); V.clip(); drawImg(por, ox + m + pw / 2 - 20 * pw / 34, oy + m - pw * 0.1, pw / 34); V.restore();
  const bx = ox + m + pw + 6 * dpr, bw = Math.max(110 * dpr, u(74)), bh = Math.max(7 * dpr, u(4.2));
  text(C.title + ' ' + C.name, bx, oy + m + bh * 0.9, fs(5.5, 12), '#f4e4c0', { kai: true, bold: true });
  text('Lv ' + S.lv, bx + bw, oy + m + bh * 0.9, fs(5, 11), '#e8d080', { align: 'right' });
  bar(bx, oy + m + bh * 2, bw, bh, S.hp / maxHp(), S.hp / maxHp() < 0.3 ? '#ff3030' : '#c8282e');
  bar(bx, oy + m + bh * 3.4, bw, bh * 0.8, S.qi / maxQi(), '#3a7aff');
  text(Math.ceil(S.hp) + '/' + maxHp(), bx + 3 * dpr, oy + m + bh * 2.5, bh * 0.95, '#fff', { bold: true });
  bar(bx, oy + m + bh * 4.6, bw, Math.max(2, bh * 0.3), S.exp / expNext(), '#e8c040');
  if (G.p) { const gp = G.p; bar(bx, oy + m + bh * 7.0, bw * 0.5, Math.max(2, bh * 0.4), gp.gMeter / 100, gp.broken > 0 ? '#ff5040' : gp.st === 'guard' ? '#e8f0ff' : '#8a9ab8'); text('架', bx + bw * 0.5 + 4 * dpr, oy + m + bh * 7.2, fs(4.5, 10), '#c8d0e0', { kai: true }); }
  text('銀 ' + S.gold + ' 兩　藥 ×' + (S.items.med || 0), bx, oy + m + bh * 5.9, fs(5, 11), '#e8dcc0', { kai: true });
  // place and goal (top right)
  const M = G.map;
  text(M.name, ox + VW * s - m, oy + m + fs(9, 16) * 0.6, fs(9, 18), '#f6eedc', { align: 'right', kai: true, bold: true });
  text(M.sub || '', ox + VW * s - m, oy + m + fs(9, 16) * 1.45, fs(4.5, 11), '#c8b48a', { align: 'right', kai: true });
  const ob = objective();
  if (ob) text('◆ ' + ob, ox + VW * s - m, oy + m + fs(9, 16) * 2.2, fs(5, 11), '#ffe0a0', { align: 'right', kai: true });
  // the boss
  const b = G.boss;
  if (b && G.arena && b.st !== 'defeated' && b.st !== 'kneel' && b.st !== 'leave') {
    const w = u(200), x = ox + (VW * s - w) / 2, y = oy + VH * s - u(16);
    text(b.title + '　' + b.name, x, y - u(5), fs(6.5, 13), '#f6e6d0', { kai: true, bold: true });
    bar(x, y, w, u(4), b.hp / b.maxHp, '#b01828');
  }
  // toasts
  G.toasts.forEach((t, i) => {
    const a = Math.min(1, t.t * 5, (t.dur - t.t) * 3), size = fs(6, 13), y = oy + u(46) + i * size * 1.9;
    V.globalAlpha = a; V.font = F(size, 700, KAI); const w = V.measureText(t.text).width + size * 2;
    V.fillStyle = 'rgba(10,6,8,0.75)'; V.fillRect(W / 2 - w / 2, y - size * 0.8, w, size * 1.6);
    text(t.text, W / 2, y, size, '#ffe8c0', { align: 'center', kai: true, bold: true }); V.globalAlpha = 1;
  });
}

// ---- talk scripts
let onScriptEnd = null;
export function runScript(steps, ctx = {}, onEnd = null) {
  UI.dlg = { queue: steps.slice(), ctx, cur: null, shown: 0, sel: 0, t: 0 };
  onScriptEnd = onEnd;
  nextStep();
}
export const dlgActive = () => !!UI.dlg || !!UI.card;
export function advance() { if (UI.card) { UI.card = null; if (UI.dlg) nextStep(); return; } if (UI.shop) { UI.shop = null; if (UI.dlg) nextStep(); return; } if (UI.dlg) nextStep(); }
function nextStep() {
  const D = UI.dlg; if (!D) return;
  while (D.queue.length) {
    const st = D.queue.shift();
    if (st.do) { st.do(); if (UI.dlg !== D) return; continue; }
    if (st.shop) { openShop(st.shop); D.cur = null; return; }
    if (st.card) { UI.card = { ...st.card, t: 0 }; D.cur = null; return; }
    D.cur = st; D.shown = 0; D.sel = 0; D.t = 0;
    if (st.who || st.narr) sfx.talk();
    return;
  }
  UI.dlg = null;
  const f = onScriptEnd; onScriptEnd = null;
  if (f) f();
}
function speaker(who, ctx) {
  if (who === 'me') { const C = heroChar(); return { name: C.name, por: portraitOf(C, 'hero:' + C.id, 40) }; }
  if (who === 'npc') { const n = ctx.npc; if (!n) return { name: '' }; return { name: n.name, por: n.hero ? portraitOf(NPC_CHARS[n.hero], n.hero, 40) : npcPortrait(n.look, 40) }; }
  if (who.boss) { const B = bossSpec(who.boss); return { name: who.name, por: portraitOf(B, 'boss:' + who.boss, 40), foe: true }; }
  if (who.hero) return { name: who.name, por: portraitOf(NPC_CHARS[who.hero], who.hero, 40) };
  if (who.look) return { name: who.name, por: npcPortrait(who.look, 40) };
  return { name: who.name };
}
const confirmHit = () => hit.atk || hit.talk || hit.ok || hit.jump;
function updDialog(dt) {
  const D = UI.dlg; if (!D || !D.cur) return;
  const st = D.cur; D.t += dt;
  const full = (st.text || st.narr || '').length;
  D.shown = Math.min(full, D.shown + dt * 38);
  const tapped = UI.tapped;
  if (st.choice) {
    if (hit.up) { D.sel = (D.sel + st.choice.length - 1) % st.choice.length; sfx.menu(); }
    if (hit.down) { D.sel = (D.sel + 1) % st.choice.length; sfx.menu(); }
    if (confirmHit()) choose(D.sel);
    return;
  }
  if (confirmHit() || (tapped && !UI.tapUsed)) {
    if (D.shown < full) D.shown = full; else nextStep();
  }
}
function choose(i) {
  const D = UI.dlg, st = D.cur; sfx.select();
  const [, steps] = st.choice[i];
  D.queue = (Array.isArray(steps) ? steps : []).concat(D.queue);
  nextStep();
}
function drawDialog() {
  const D = UI.dlg; if (!D || !D.cur) return;
  const st = D.cur, bw = Math.min(W - 16 * dpr, u(330)), bh = Math.max(96 * dpr, u(58)), bx = (W - bw) / 2, by = Math.min(H - bh - 8 * dpr, oy + VH * s - bh - u(6));
  if (st.narr) {
    const size = fs(8, 16), lines = wrap(st.narr.slice(0, Math.floor(D.shown)), Math.min(W * 0.8, u(300)), size, true);
    const h = Math.max(lines.length, 1) * size * 1.6 + size * 1.6, y = oy + VH * s * 0.42 - h / 2;
    const gr = V.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.2, 'rgba(4,2,4,0.82)'); gr.addColorStop(0.8, 'rgba(4,2,4,0.82)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    V.fillStyle = gr; V.fillRect(0, y, W, h);
    lines.forEach((l, i) => text(l, W / 2, y + size * 1.3 + i * size * 1.6, size, '#f2e8d6', { align: 'center', kai: true }));
    if (D.shown >= st.narr.length) text('▼', W / 2, y + h - size * 0.5, size * 0.6, '#c8a070', { align: 'center' });
    return;
  }
  panel(bx, by, bw, bh, 0.88);
  const sp = st.who ? speaker(st.who, D.ctx) : { name: '' };
  const pz = bh - 14 * dpr;
  let tx = bx + 12 * dpr;
  if (sp.por) {
    V.fillStyle = 'rgba(30,20,24,0.9)'; V.fillRect(bx + 7 * dpr, by + 7 * dpr, pz, pz);
    V.save(); V.beginPath(); V.rect(bx + 7 * dpr, by + 7 * dpr, pz, pz); V.clip();
    drawImg(sp.por, bx + 7 * dpr + pz / 2 - 20 * pz / 30, by + 7 * dpr - pz * 0.12, pz / 30); V.restore();
    V.strokeStyle = 'rgba(200,160,110,0.6)'; V.strokeRect(bx + 7 * dpr, by + 7 * dpr, pz, pz);
    tx = bx + pz + 18 * dpr;
  }
  const size = fs(7, 15);
  if (sp.name) { // the name as a red tag in calligraphy
    V.font = F(size * 1.05, 700, KAI); const nw = V.measureText(sp.name).width + size;
    V.fillStyle = sp.foe ? '#2a2a5a' : '#8a1018'; V.fillRect(tx - 4 * dpr, by - size * 0.7, nw, size * 1.5);
    text(sp.name, tx - 4 * dpr + nw / 2, by + size * 0.05, size * 1.05, '#fff0dc', { align: 'center', kai: true, bold: true });
  }
  if (st.choice) {
    const q = st.text || '';
    if (q) text(q, tx, by + size * 1.4, size, '#f0e6d0', { kai: true });
    const n = st.choice.length, ch = Math.min(size * 1.9, (bh - size * 1.5) / n), y0 = by + bh - n * ch - 4 * dpr;
    st.choice.forEach(([label], i) => {
      const y = y0 + i * ch, on = i === D.sel;
      if (on) { V.fillStyle = 'rgba(150,20,30,0.6)'; V.fillRect(tx - 4 * dpr, y, bw - (tx - bx) - 8 * dpr, ch - 2 * dpr); }
      text((on ? '▶ ' : '　') + label, tx, y + ch / 2, size * 0.95, on ? '#fff4e0' : '#d8ccb4', { kai: true });
      click(tx - 4 * dpr, y, bw - (tx - bx), ch, () => { D.sel = i; choose(i); });
    });
    return;
  }
  const lines = wrap(st.text.slice(0, Math.floor(D.shown)), bx + bw - tx - 14 * dpr, size, true);
  lines.slice(0, 3).forEach((l, i) => text(l, tx, by + size * 1.45 + i * size * 1.5, size, '#f0e6d0', { kai: true }));
  if (D.shown >= st.text.length && Math.floor(G.time * 3) % 2) text('▼', bx + bw - 14 * dpr, by + bh - 12 * dpr, size * 0.7, '#e0b070', { align: 'center' });
}
// chapter title cards (blocking, about two seconds)
function updCard(dt) {
  const c = UI.card; if (!c) return;
  c.t += dt;
  if (c.t > 2.6 || (c.t > 0.6 && (confirmHit() || UI.tapped))) { UI.card = null; if (UI.dlg) nextStep(); }
}
function drawCard() {
  const c = UI.card; if (!c) return;
  const a = Math.min(1, c.t / 0.4, (2.6 - c.t) / 0.4);
  V.globalAlpha = clamp(a) * 0.85; V.fillStyle = '#000'; V.fillRect(0, 0, W, H); V.globalAlpha = clamp(a);
  const size = fs(22, 40), k = ease(c.t / 0.8);
  V.save(); V.translate(W / 2, H * 0.45); V.scale(1 + 0.3 * (1 - k), 1 + 0.3 * (1 - k));
  V.font = F(size, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle';
  V.shadowColor = 'rgba(190,20,30,0.9)'; V.shadowBlur = size * 0.3; V.fillStyle = '#f6eedc'; V.fillText(c.title, 0, 0); V.shadowBlur = 0;
  V.restore();
  text(c.sub || '', W / 2, H * 0.45 + size * 0.95, size * 0.32, '#c8b48a', { align: 'center', kai: true });
  seal(W / 2 + size * 0.5 * c.title.length + size * 0.45, H * 0.45 - size * 0.3, size * 0.5, '天宇');
  V.globalAlpha = 1;
}
// the boss's words as calligraphy columns (non-blocking)
export function showCols(lines, who) { UI.cols = { lines, who, t: 0 }; }
function drawCols(dt) {
  const c = UI.cols; if (!c) return;
  c.t += dt; if (c.t > 3.4) { UI.cols = null; return; }
  const fade = clamp(Math.min(c.t / 0.3, (3.4 - c.t) / 0.4)), size = fs(13, 22), x0 = ox + VW * s * 0.86, y0 = oy + VH * s * 0.3;
  let n = 0;
  c.lines.forEach((col, ci) => {
    const x = x0 - ci * size * 1.4;
    const g = V.createLinearGradient(x - size, 0, x + size, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(5,0,2,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    V.globalAlpha = fade; V.fillStyle = g; V.fillRect(x - size, y0 - size * 0.6, size * 2, size * 1.1 * col.length + size * 0.5);
    for (let i = 0; i < col.length; i++) {
      const p = clamp((c.t - 0.2 - (n + i) * 0.09) / 0.25); if (p <= 0) continue;
      const k = ease(p), sc = 1 + 0.6 * (1 - k);
      V.save(); V.translate(x, y0 + i * size * 1.1); V.scale(sc, sc); V.globalAlpha = fade * clamp(p * 1.6);
      V.font = F(size, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle'; V.shadowColor = 'rgba(70,120,230,0.85)'; V.shadowBlur = size * 0.28;
      V.lineWidth = Math.max(1, size * 0.06); V.strokeStyle = 'rgba(10,0,0,0.85)'; V.strokeText(col[i], 0, 0); V.fillStyle = '#dfe6ee'; V.fillText(col[i], 0, 0); V.restore();
    }
    n += col.length;
  });
  if (c.who) { V.globalAlpha = fade; text(c.who, x0, y0 - size * 1.2, size * 0.45, '#9ab0e0', { align: 'center', kai: true, bold: true }); }
  V.globalAlpha = 1;
}

// ---- a technique's name in calligraphy when it is used (non-blocking): the hero's on the left, a boss's on the right,
// over a sweep of ink
export function showMove(name, o = {}) {
  const k = o.boss ? 'mvBoss' : 'mvHero'; if (UI[k] && UI[k].name === name && UI[k].t < 0.5) return;
  UI[k] = { name, t: 0, col: o.col, seal: o.seal, tag: o.tag, plain: o.plain, ult: o.ult };
  if (o.boss && UI.cols && UI.cols.t < 3) UI.cols.t = 3;   // the boss's opening words give way to his move
}
const MV_DUR = 1.5, TAGS = { reflect: ['可反彈', '#8ad0ff'], dodge: ['不可招架・閃避', '#ff7060'], guard: ['可招架', '#ffe080'], jump: ['不可招架・躍起', '#ff7060'] };
export function updMoveCards(dt) { for (const k of ['mvHero', 'mvBoss']) if (UI[k]) { UI[k].t += dt; if (UI[k].t > (UI[k].ult ? 2.2 : MV_DUR)) UI[k] = null; } }
export function clearMoveCards() { UI.mvHero = null; UI.mvBoss = null; }
function drawMoveCards() {
  for (const k of ['mvHero', 'mvBoss']) {
    const c = UI[k]; if (!c) continue;
    const D = c.ult ? 2.2 : MV_DUR;
    const boss = k === 'mvBoss', n = c.name.length;
    let size = fs(c.plain ? 10 : c.ult ? 16 : 14, c.plain ? 18 : 24); const maxW = Math.min(W * 0.62, u(250)); if (size * 1.05 * n > maxW) size = maxW / (n * 1.05);
    const fade = clamp(Math.min(c.t / 0.12, (D - c.t) / 0.35)), wipe = ease(c.t / 0.2), tw = size * 1.05 * n;
    const cx = boss ? ox + VW * s * 0.6 : ox + VW * s * 0.34, cy = oy + VH * s * (boss ? 0.4 : 0.26);
    const x0 = cx - tw / 2 - size * 0.8, w = (tw + size * 1.6) * wipe;
    V.save(); V.globalAlpha = fade;
    // the brush stroke: a dark band with ragged ends
    const gr = V.createLinearGradient(x0, 0, x0 + tw + size * 1.6, 0);
    const ink = boss ? '20,24,60' : '90,8,14';
    gr.addColorStop(0, `rgba(${ink},0)`); gr.addColorStop(0.08, `rgba(${ink},0.85)`); gr.addColorStop(0.9, `rgba(${ink},0.8)`); gr.addColorStop(1, `rgba(${ink},0)`);
    V.fillStyle = gr; V.fillRect(x0, cy - size * 0.72, w, size * 1.44);
    V.fillStyle = `rgba(${ink},0.55)`; for (let i = 0; i < 9; i++) { const xx = x0 + (i / 9) * w, hh = size * (0.08 + 0.1 * rnd(i + n)); V.fillRect(xx, cy - size * 0.72 - hh, w / 12, hh); V.fillRect(xx + w / 30, cy + size * 0.72, w / 14, hh * 0.8); }
    const sc = 1 + 0.5 * (1 - ease(c.t / 0.18));
    V.translate(cx, cy); V.scale(sc, sc);
    V.font = F(size, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle';
    V.shadowColor = c.col || (boss ? 'rgba(90,140,255,0.95)' : 'rgba(255,90,60,0.95)'); V.shadowBlur = size * 0.35;
    V.lineWidth = Math.max(1, size * 0.07); V.strokeStyle = 'rgba(10,0,0,0.9)'; V.strokeText(c.name, 0, 0);
    V.fillStyle = '#fbf3e2'; V.fillText(c.name, 0, 0); V.shadowBlur = 0;
    V.restore();
    if (c.tag && TAGS[c.tag]) { V.globalAlpha = fade; const [tt, tc] = TAGS[c.tag], ts2 = Math.max(11 * dpr, size * 0.42); V.font = F(ts2, 700, KAI); const w2 = V.measureText(tt).width + ts2; V.fillStyle = 'rgba(8,4,8,0.8)'; V.fillRect(cx - w2 / 2, cy + size * 0.85, w2, ts2 * 1.5); V.strokeStyle = tc; V.lineWidth = dpr; V.strokeRect(cx - w2 / 2, cy + size * 0.85, w2, ts2 * 1.5); text(tt, cx, cy + size * 0.85 + ts2 * 0.75, ts2, tc, { align: 'center', kai: true, bold: true }); V.globalAlpha = 1; }
    if (c.seal && wipe > 0.9) { V.globalAlpha = fade; seal(Math.min(cx + tw / 2 + size * 0.75, W - size * 0.5), cy - size * 0.35, size * 0.62, c.seal, boss ? '#2a3a8a' : '#b0141f'); V.globalAlpha = 1; }
  }
}

// ---- the shop and the smithy
export function openShop(kind) {
  const town = G.mapId, list = [], SH = SHOPS[town] || SHOPS.baisha;
  if (kind === 'shop') {
    for (const id of SH.items) list.push({ kind: 'item', id });
    if (SH.swordCap) list.push({ kind: 'sword', cap: SH.swordCap });
    if (SH.armorCap) list.push({ kind: 'armor', cap: SH.armorCap });
  } else {
    const sm = SMITH[town] || { sword: 1, armor: 1 };
    list.push({ kind: 'sword', cap: sm.sword }); list.push({ kind: 'armor', cap: sm.armor });
  }
  UI.shop = { kind, list, sel: 0, msg: kind === 'smith' ? '要打什麼？' : '客官看看，都是好東西。' };
  sfx.door();
}
function shopLine(it) {
  if (it.kind === 'item') { const I = ITEMS[it.id]; return { name: I.name, desc: I.desc + '（持有 ' + (S.items[it.id] || 0) + '）', price: I.price, ok: true }; }
  if (it.kind === 'sword') { const maxed = S.sword >= it.cap; return { name: '強化兵器：' + (SWORD_NAMES[S.sword + 1] || '—'), desc: maxed ? '這裡的爐火只能打到這個地步了。' : '攻擊 +4（目前：' + SWORD_NAMES[S.sword] + '）', price: maxed ? 0 : swordPrice(), ok: !maxed }; }
  const maxed = S.armor >= it.cap; return { name: '強化護甲：' + (ARMOR_NAMES[S.armor + 1] || '—'), desc: maxed ? '這裡做不出更好的了。' : '防禦 +3，氣血 +12（目前：' + ARMOR_NAMES[S.armor] + '）', price: maxed ? 0 : armorPrice(), ok: !maxed };
}
function buy(i) {
  const sh = UI.shop, it = sh.list[i], L = shopLine(it);
  if (!L.ok) { sfx.deny(); sh.msg = L.desc; return; }
  if (S.gold < L.price) { sfx.deny(); sh.msg = '銀子不夠啊，客官。'; return; }
  S.gold -= L.price; sfx.coin();
  if (it.kind === 'item') { S.items[it.id] = (S.items[it.id] || 0) + 1; sh.msg = '買了一份' + ITEMS[it.id].name + '。'; }
  if (it.kind === 'sword') { S.sword++; sh.msg = '好劍！現在是「' + SWORD_NAMES[S.sword] + '」。'; }
  if (it.kind === 'armor') { S.armor++; S.hp = Math.min(maxHp(), S.hp + 12); sh.msg = '穿上試試，「' + ARMOR_NAMES[S.armor] + '」。'; }
  persist();
}
function closeShop() { UI.shop = null; sfx.door(); if (UI.dlg) nextStep(); }
function updShop() {
  const sh = UI.shop, n = sh.list.length + 1;
  if (hit.up) { sh.sel = (sh.sel + n - 1) % n; sfx.menu(); }
  if (hit.down) { sh.sel = (sh.sel + 1) % n; sfx.menu(); }
  if (confirmHit()) { if (sh.sel === sh.list.length) closeShop(); else buy(sh.sel); }
  if (hit.back || hit.menu || hit.dodge) closeShop();
}
function drawShop() {
  const sh = UI.shop, pw = Math.min(W - 16 * dpr, u(260)), size = fs(7, 14), rh = size * 2.6, ph = rh * (sh.list.length + 1) + size * 5, px0 = (W - pw) / 2, py0 = Math.max(4 * dpr, (H - ph) / 2);
  panel(px0, py0, pw, ph, 0.92);
  text(sh.kind === 'smith' ? '鐵匠鋪' : '店鋪', px0 + size, py0 + size * 1.2, size * 1.3, '#f6e6c8', { kai: true, bold: true });
  text('銀 ' + S.gold + ' 兩', px0 + pw - size, py0 + size * 1.2, size, '#ffe080', { align: 'right', kai: true });
  sh.list.forEach((it, i) => {
    const L = shopLine(it), y = py0 + size * 2.4 + i * rh, on = sh.sel === i;
    if (on) { V.fillStyle = 'rgba(150,20,30,0.55)'; V.fillRect(px0 + 6 * dpr, y, pw - 12 * dpr, rh - 3 * dpr); }
    text(L.name, px0 + size, y + rh * 0.32, size, L.ok ? '#f6ecd8' : '#8a8070', { kai: true, bold: true });
    text(L.desc, px0 + size, y + rh * 0.72, size * 0.75, '#c8b898', { kai: true });
    if (L.price) text(L.price + ' 兩', px0 + pw - size, y + rh * 0.32, size, S.gold >= L.price ? '#ffe080' : '#a06050', { align: 'right' });
    click(px0, y, pw, rh, () => { if (sh.sel === i) buy(i); else { sh.sel = i; sfx.menu(); } });
  });
  const yq = py0 + size * 2.4 + sh.list.length * rh;
  button('離開', px0 + pw / 2 - size * 3, yq + size * 0.2, size * 6, rh * 0.75, sh.sel === sh.list.length, closeShop, { size: size });
  text(sh.msg, px0 + pw / 2, py0 + ph - size * 0.9, size * 0.85, '#e8d8b0', { align: 'center', kai: true });
}

// ---- the pause menu
const TABS = ['狀態', '物品', '武學', '任務', '江湖圖', '系統'];
export function openMenu(tab = 0) { UI.menu = { tab, sel: 0 }; sfx.select(); }
function updMenu() {
  const m = UI.menu;
  if (hit.back || hit.menu || hit.dodge) { UI.menu = null; sfx.menu(); return; }
  if (hit.left) { m.tab = (m.tab + TABS.length - 1) % TABS.length; m.sel = 0; sfx.menu(); }
  if (hit.right) { m.tab = (m.tab + 1) % TABS.length; m.sel = 0; sfx.menu(); }
  const rows = menuRows(m.tab);
  if (rows.length) {
    if (hit.up) { m.sel = (m.sel + rows.length - 1) % rows.length; sfx.menu(); }
    if (hit.down) { m.sel = (m.sel + 1) % rows.length; sfx.menu(); }
    if (confirmHit() && rows[m.sel] && rows[m.sel].fn) rows[m.sel].fn();
  }
}
function menuRows(tab) {
  if (tab === 1) return ['med', 'qiPill', 'bigPill'].map((id) => ({ label: ITEMS[id].name + '　×' + (S.items[id] || 0), desc: ITEMS[id].desc, fn: () => useItem(id) }))
    .concat(Object.keys(S.keyItems).filter((k) => KEY_ITEMS[k]).map((k) => ({ label: '◇ ' + KEY_ITEMS[k][0], desc: KEY_ITEMS[k][1] })));
  if (tab === 2) return [{ label: '招架・反彈　〔' + (touch.on ? '架' : 'O / F') + '〕', desc: '按住招架擋下攻擊（耗架勢）；出手前一瞬按下為「招架」，敵人失衡、可反擊，飛來的暗器氣勁「反彈」回去。' }].concat(Object.keys(TECHS).filter((k) => S.techs[k]).map((k) => ({ label: techName(k) + '　〔' + (touch.on ? touchHow(k) : TECHS[k].how) + '〕', desc: techDesc(k) })));
  if (tab === 3) {
    const rows = [{ label: '主線：' + objective(), desc: '' }];
    for (const [id, st] of Object.entries(S.quests)) { const Q = QUESTS[id], pr = questProgress(id); rows.push({ label: (st === 'done' ? '✓ ' : '・') + Q.title + '（' + Q.where + '）' + (st === 'active' && pr ? '　' + pr[0] + '/' + pr[1] : ''), desc: st === 'done' ? '已完成' : Q.desc }); }
    return rows;
  }
  if (tab === 4) return TOWNS.filter((t) => S.visited[t]).map((t) => ({ label: MAPS[t].name + '　' + MAPS[t].sub, desc: canTravel() ? '前往' + MAPS[t].name : '這裡不能使用江湖圖（戰鬥中或在路上）。', fn: () => travelTo(t) }));
  if (tab === 5) return [
    { label: '聲音：' + (isMuted() ? '關' : '開'), fn: () => setMuted(!isMuted()) },
    { label: '存檔', desc: '進入新地點時也會自動存檔。', fn: () => { persist(); G.toasts.push({ text: '已存檔', t: 0, dur: 1.5 }); } },
    { label: '回到標題', fn: () => { UI.menu = null; G.events.push({ type: 'toTitle' }); } },
  ];
  return [];
}
const touchHow = (k) => ({ qi: '氣', spin: '↓ + 攻', lunge: '閃 → 攻', triple: '氣', heal: '↓ + 氣' })[k];
export const canTravel = () => !G.arena && MAPS[G.mapId].kind === 'town' && !G.p.dead;
function travelTo(t) { if (!canTravel()) { sfx.deny(); return; } UI.menu = null; G.events.push({ type: 'travel', to: t, entry: 'rest', fast: true }); }
function drawMenu() {
  const m = UI.menu, pw = Math.min(W - 12 * dpr, u(320)), ph = Math.min(H - 12 * dpr, u(190)), x0 = (W - pw) / 2, y0 = (H - ph) / 2, size = fs(6.5, 13);
  V.fillStyle = 'rgba(0,0,0,0.5)'; V.fillRect(0, 0, W, H);
  panel(x0, y0, pw, ph, 0.94);
  const tw = pw / TABS.length;
  TABS.forEach((t, i) => { const on = i === m.tab; if (on) { V.fillStyle = 'rgba(150,20,30,0.7)'; V.fillRect(x0 + i * tw + 2 * dpr, y0 + 4 * dpr, tw - 4 * dpr, size * 2); } text(t, x0 + i * tw + tw / 2, y0 + 4 * dpr + size, size * 1.05, on ? '#fff4e0' : '#c8b898', { align: 'center', kai: true, bold: true }); click(x0 + i * tw, y0, tw, size * 2.4, () => { m.tab = i; m.sel = 0; sfx.menu(); }); });
  const top = y0 + size * 3;
  if (m.tab === 0) {
    const C = heroChar();
    const big = canvas(60, 60); const bg = big.getContext('2d');
    drawHuman(bg, heroC(), 'idle', Math.floor(G.time * 6) % 4, 26, 56, 1, { hero: true, t: G.time });
    drawImg(big, x0 + size, top, Math.max(2, u(1.6)));
    const tx = x0 + size + 60 * Math.max(2, u(1.6)) + size;
    const L = [[C.title + '　' + C.name, '#f6e6c8'], ['等級 ' + S.lv + '　經驗 ' + S.exp + ' / ' + expNext(), '#e8d8b0'], ['氣血 ' + Math.ceil(S.hp) + ' / ' + maxHp() + '　內力 ' + Math.floor(S.qi) + ' / ' + maxQi(), '#e8d8b0'],
      ['攻擊 ' + Math.round(atk()) + '　防禦 ' + Math.round(def()), '#e8d8b0'], ['兵器：' + SWORD_NAMES[S.sword] + '　護甲：' + ARMOR_NAMES[S.armor], '#e8d8b0'], ['銀兩 ' + S.gold, '#ffe080'],
      ['遊歷時間 ' + Math.floor(S.time / 60) + ' 分', '#a89878'], [C.look, '#a89878']];
    L.forEach(([t, c], i) => { const ls = wrap(t, x0 + pw - tx - size, i === 0 ? size * 1.2 : size * 0.95, true); text(ls[0], tx, top + size * 0.8 + i * size * 1.6, i === 0 ? size * 1.2 : size * 0.95, c, { kai: true, bold: i === 0 }); });
  } else {
    const rows = menuRows(m.tab), rh = size * 1.9, maxRows = Math.floor((ph - size * 6) / rh), start = clamp(m.sel - maxRows + 1, 0, Math.max(0, rows.length - maxRows));
    if (!rows.length) text(m.tab === 2 ? '尚未習得武學' : '空空如也', x0 + pw / 2, top + size * 2, size, '#8a8070', { align: 'center', kai: true });
    rows.slice(start, start + maxRows).forEach((r, k) => {
      const i = start + k, y = top + k * rh, on = i === m.sel;
      if (on) { V.fillStyle = 'rgba(150,20,30,0.5)'; V.fillRect(x0 + 6 * dpr, y, pw - 12 * dpr, rh - 2 * dpr); }
      text(r.label, x0 + size, y + rh / 2, size, on ? '#fff4e0' : '#e0d4bc', { kai: true });
      click(x0, y, pw, rh, () => { if (m.sel === i && r.fn) r.fn(); else { m.sel = i; sfx.menu(); } });
    });
    const r = rows[m.sel];
    if (r && r.desc) { const ls = wrap(r.desc, pw - size * 2, size * 0.9, true); ls.slice(0, 2).forEach((l, i) => text(l, x0 + size, y0 + ph - size * 2.2 + i * size * 1.3, size * 0.9, '#c8b898', { kai: true })); }
    if (m.tab === 4) drawMiniMap(x0 + pw * 0.55, top, pw * 0.42, ph * 0.55);
  }
  text(touch.on ? '點選分頁・再點一次使用' : '←→ 分頁　↑↓ 選擇　J 使用　Esc 返回', x0 + pw / 2, y0 + ph - size * 0.6, size * 0.75, '#8a7a60', { align: 'center', kai: true });
  button('✕', x0 + pw - size * 2.4, y0 - size * 0.4, size * 2.2, size * 2.2, false, () => { UI.menu = null; }, { size });
}
// the 江湖圖: a small scroll with the eight places and the roads between them
function drawMiniMap(x, y, w, h) {
  V.fillStyle = '#d8c8a0'; V.fillRect(x, y, w, h); V.fillStyle = '#c4b088'; V.fillRect(x, y, w, 3 * dpr); V.fillRect(x, y + h - 3 * dpr, w, 3 * dpr);
  V.strokeStyle = 'rgba(60,40,20,0.35)'; V.lineWidth = dpr;
  for (let i = 0; i < 6; i++) { const mx = x + w * (0.1 + rnd(i) * 0.8), my = y + h * (0.15 + rnd(i + 9) * 0.5); V.beginPath(); V.moveTo(mx - w * 0.06, my + h * 0.06); V.lineTo(mx, my - h * 0.04); V.lineTo(mx + w * 0.06, my + h * 0.06); V.stroke(); }
  V.strokeStyle = 'rgba(120,30,20,0.7)'; V.setLineDash([3 * dpr, 3 * dpr]); V.beginPath();
  TOWNS.forEach((t, i) => { const [a, b] = MAP_POS[t]; if (i === 0) V.moveTo(x + a * w, y + b * h); else V.lineTo(x + a * w, y + b * h); }); V.stroke(); V.setLineDash([]);
  TOWNS.forEach((t) => {
    const [a, b] = MAP_POS[t], vis = S.visited[t], here = t === G.mapId, X = x + a * w, Y = y + b * h, sz = Math.max(6 * dpr, w * 0.045);
    V.fillStyle = vis ? (here ? '#c01818' : '#5a1a10') : 'rgba(80,60,40,0.4)'; V.beginPath(); V.arc(X, Y, sz * 0.5, 0, Math.PI * 2); V.fill();
    if (vis) text(MAPS[t].name, X, Y + sz * 1.2, Math.max(9 * dpr, w * 0.055), '#2a1408', { align: 'center', kai: true, bold: true, shadow: false });
  });
}

// ---- the title screen: pick a hero (紅雲 first), then a new journey or carry on
export function drawTitle(hasSave) {
  const T = UI.title, size = fs(7, 13);
  V.fillStyle = 'rgba(0,0,6,0.45)'; V.fillRect(0, 0, W, H);
  const ts = Math.min(fs(28, 44), W * 0.11);
  V.save(); V.font = F(ts, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle'; V.shadowColor = 'rgba(190,20,30,0.9)'; V.shadowBlur = ts * 0.25; V.fillStyle = '#f6eedc';
  V.fillText('天宇江湖路', W / 2, oy + VH * s * 0.17); V.restore();
  seal(W / 2 + ts * 2.85, oy + VH * s * 0.17 - ts * 0.3, ts * 0.42, '紅雲');
  text('TIANYU ROADS　·　身藏天地兩卷書，一路走過天宇五嶽', W / 2, oy + VH * s * 0.17 + ts * 0.72, size * 0.85, '#c8b48a', { align: 'center', kai: true });
  // the picker
  const C = HEROES[T.hero], cw = Math.min(W * 0.92, u(250)), ch = Math.max(u(70), 110 * dpr), cx = (W - cw) / 2, cy = oy + VH * s * 0.36;
  panel(cx, cy, cw, ch, 0.7);
  const big = canvas(64, 56), bg = big.getContext('2d');
  drawHuman(bg, charOf(C, 'hero:' + C.id), 'idle', Math.floor(G.time * 6) % 4, 24, 52, 1, { hero: true, t: G.time });
  const sc = Math.max(1, Math.floor((ch - 8 * dpr) / 56 * 10) / 10);
  const ax = 44 * dpr;
  drawImg(big, cx + ax + 4 * dpr, cy + ch / 2 - 28 * sc, sc);
  const tx = cx + ax + 64 * sc + 10 * dpr;
  text((T.hero + 1) + ' / ' + HEROES.length, tx, cy + size * 1.1, size * 0.8, '#8a7a60', {});
  text(C.title, tx, cy + size * 2.5, size * 1.5, '#f6eedc', { kai: true, bold: true });
  text(C.name, tx, cy + size * 4.1, size * 1.15, '#c9b48a', { kai: true });
  const ls = wrap(C.look, cx + cw - tx - ax, size * 0.8, true);
  ls.slice(0, 2).forEach((l, i) => text(l, tx, cy + size * 5.5 + i * size * 1.15, size * 0.8, '#a89878', { kai: true }));
  const ab = Math.min(ax - 8 * dpr, ch * 0.45);
  button('◀', cx + 4 * dpr, cy + ch / 2 - ab / 2, ab, ab, false, () => pickHero(-1), { size: ab * 0.5 });
  button('▶', cx + cw - ab - 4 * dpr, cy + ch / 2 - ab / 2, ab, ab, false, () => pickHero(1), { size: ab * 0.5 });
  click(cx + ax, cy, cw - 2 * ax, ch, () => pickHero(1));
  // the buttons
  const bw = Math.min(W * 0.42, u(110)), bh = Math.max(40 * dpr, u(18)), by = cy + ch + u(10);
  const labels = hasSave ? [['繼續旅程', 'continue'], ['新的旅程', 'new']] : [['新的旅程', 'new']];
  labels.forEach(([l, act], i) => { const n = labels.length, x = W / 2 - (n * bw + (n - 1) * u(8)) / 2 + i * (bw + u(8)); button(l, x, by, bw, bh, T.sel === i, () => { T.sel = i; G.events.push({ type: act }); }); });
  if (hasSave) { const sv = loadSaved(); if (sv) text('存檔：' + HEROES[sv.hero].name + '　Lv ' + sv.lv + '　' + (MAPS[sv.map] ? MAPS[sv.map].name : ''), W / 2, by + bh + size * 1.1, size * 0.8, '#a89878', { align: 'center', kai: true }); }
  const hint = touch.on ? '點 ◀ ▶ 換人，橫置手機遊玩效果更佳' : '←→ 選擇人物　Enter / J 開始';
  text(hint, W / 2, H - size * 2.6, size * 0.8, '#8a8070', { align: 'center', kai: true });
  text('美術與音樂：《月影城 II》的開放授權素材（CC0／CC-BY）・見 CREDITS.md', W / 2, H - size * 1.1, size * 0.65, '#5a5a6a', { align: 'center' });
  button(isMuted() ? '🔇' : '🔊', W - 44 * dpr, 8 * dpr, 36 * dpr, 36 * dpr, false, () => setMuted(!isMuted()), { size: 18 * dpr });
}
function pickHero(d) { UI.title.hero = (UI.title.hero + d + HEROES.length) % HEROES.length; sfx.menu(); try { localStorage.setItem('tyjh-hero', UI.title.hero); } catch (e) { /* storage blocked */ } }
export function updTitle(hasSave) {
  const T = UI.title, n = hasSave ? 2 : 1;
  if (hit.left) pickHero(-1);
  if (hit.right) pickHero(1);
  if (hit.up || hit.down) { T.sel = (T.sel + 1) % n; sfx.menu(); }
  if (hit.ok || hit.atk || hit.talk) G.events.push({ type: hasSave && T.sel === 0 ? 'continue' : 'new' });
}

// ---- game over and the ending
export function drawGameOver(t) {
  V.fillStyle = `rgba(20,0,0,${Math.min(0.75, t * 0.6)})`; V.fillRect(0, 0, W, H);
  if (t < 1) return;
  const size = fs(16, 30);
  text('勝敗乃兵家常事', W / 2, H * 0.38, size, '#f0d8c8', { align: 'center', kai: true, bold: true });
  text('大俠請重新來過', W / 2, H * 0.38 + size * 1.1, size * 0.45, '#c8a090', { align: 'center', kai: true });
  const bw = Math.min(W * 0.4, u(100)), bh = Math.max(40 * dpr, u(17));
  button('從上次存檔再來', W / 2 - bw - u(4), H * 0.58, bw, bh, UI.goSel === 0, () => G.events.push({ type: 'retry' }));
  button('回到標題', W / 2 + u(4), H * 0.58, bw, bh, UI.goSel === 1, () => G.events.push({ type: 'toTitle' }));
}
export function updGameOver(t) {
  if (t < 1) return;
  if (hit.left || hit.right) { UI.goSel = 1 - (UI.goSel || 0); sfx.menu(); }
  if (hit.ok || hit.atk || hit.talk) G.events.push({ type: (UI.goSel || 0) === 0 ? 'retry' : 'toTitle' });
}
const CREDITS = [
  ['天宇江湖路', 'Tianyu Roads'], ['', ''], ['人物', 'Characters'], ['天宇布袋戲（黃文耀）', '人物、名號、招式皆屬原作；本作為非官方同人作品'], ['', ''], ['美術', 'Art'], ['Luis Zuno (@ansimuz)', 'Gothicvania 系列與山林背景（CC0）'],
  ['造型', 'Sprites'], ['以 ansimuz 的哥德劍士為底', '換色並以程式畫上髮冠、面具、書捲、扇與兵器'], ['', ''],
  ['音樂', 'Music'], ['Kevin MacLeod (incompetech.com)', 'CC-BY 4.0'], ['Hitctrl・el-corleo・FoxSynergy・peastman・Machine', 'CC-BY 3.0'], ['migfus20・spenceryk99 (Spencer Y.K.)', 'CC-BY 4.0'], ['Jonathan Shaw (InspectorJ, www.jshaw.co.uk)', 'CC-BY 3.0'],
  ['Tsorthan Grove・TAD・Emma_MA', 'CC0'], ['字型', 'Font'], ['源雲明體 GenWanMin2 TW（ButTaiwan）', 'SIL OFL 1.1'], ['', ''], ['完整名單見 CREDITS.md', ''], ['', ''], ['感謝遊玩', 'Thank you for playing'],
];
export function drawEnding(t) {
  const size = fs(8, 15), y0 = H + size * 2 - t * size * 1.8;
  V.fillStyle = 'rgba(0,0,0,0.55)'; V.fillRect(0, 0, W, H);
  CREDITS.forEach(([a, b], i) => {
    const y = y0 + i * size * 3.1; if (y < -size * 3 || y > H + size * 3) return;
    const head = !b || i === 0;
    text(a, W / 2, y, i === 0 ? size * 2.4 : head ? size * 1.2 : size, i === 0 ? '#f6eedc' : head ? '#e8c890' : '#f0e6d0', { align: 'center', kai: true, bold: head });
    if (b) text(b, W / 2, y + size * 1.25, size * 0.75, '#a89878', { align: 'center', kai: true });
  });
  return y0 + CREDITS.length * size * 3.1 < H * 0.45;
}

// ---- touch controls
function drawTouch() {
  if (!touch.on || UI.mode !== 'play') { touch.active = false; setTouchLayout(null, []); return; }
  touch.active = !UI.dlg && !UI.menu && !UI.shop && !UI.card;
  const r = Math.min(H * 0.13, W * 0.07), m = r * 0.5;
  const stick = { r: r * 1.25, maxX: W * 0.45, minY: H * 0.35 };
  const base = touch.stick ? [touch.stick.ox, touch.stick.oy] : [m + r * 1.5, H - m - r * 1.5];
  V.globalAlpha = touch.active ? 0.5 : 0.18;
  V.strokeStyle = '#f0e0c8'; V.lineWidth = 2 * dpr; V.beginPath(); V.arc(base[0], base[1], stick.r, 0, Math.PI * 2); V.stroke();
  const kn = touch.stick ? [touch.stick.x, touch.stick.y] : base;
  const dx = kn[0] - base[0], dy = kn[1] - base[1], d = Math.hypot(dx, dy), lim = stick.r * 0.7, k = d > lim ? lim / d : 1;
  V.fillStyle = '#f0e0c8'; V.beginPath(); V.arc(base[0] + dx * k, base[1] + dy * k, r * 0.5, 0, Math.PI * 2); V.fill();
  const bx = W - m - r, by = H - m - r;
  const btns = [
    { b: 'atk', x: bx - r * 1.2, y: by - r * 0.2, r: r * 0.95, l: '攻' }, { b: 'jump', x: bx + r * 0.1, y: by - r * 1.6, r: r * 0.8, l: '跳' },
    { b: 'dodge', x: bx - r * 2.9, y: by + r * 0.15, r: r * 0.72, l: '閃' }, { b: 'qi', x: bx - r * 2.6, y: by - r * 1.75, r: r * 0.72, l: '氣' },
    { b: 'guard', x: bx - r * 1.0, y: by - r * 2.6, r: r * 0.65, l: '架' },
    { b: 'menu', x: W / 2 + r * 0.7, y: m + r * 0.5, r: r * 0.42, l: '☰' }, { b: 'med', x: W / 2 - r * 0.7, y: m + r * 0.5, r: r * 0.42, l: '藥' },
  ];
  if (G.prompt) btns.push({ b: 'talk', x: bx - r * 2.3, y: by - r * 3.3, r: r * 0.7, l: '談' });
  for (const b of btns) {
    const on = held[b.b];
    V.globalAlpha = touch.active ? (on ? 0.85 : 0.5) : 0.18;
    V.fillStyle = on ? 'rgba(170,30,40,0.9)' : 'rgba(20,16,24,0.7)'; V.beginPath(); V.arc(b.x, b.y, b.r, 0, Math.PI * 2); V.fill();
    V.strokeStyle = 'rgba(240,220,190,0.8)'; V.lineWidth = 1.5 * dpr; V.stroke();
    text(b.l, b.x, b.y, b.r * 0.8, '#fff0dc', { align: 'center', kai: true, bold: true, shadow: false });
  }
  V.globalAlpha = 1;
  setTouchLayout(stick, btns);
}

// ---- per frame: overlays take input first; returns true when the world may run
export function overlayInput(dt) {
  UI.tapped = false; UI.tapUsed = false;
  for (const tp of touch.taps) {
    const c = [...UI.clicks].reverse().find((k) => tp.x >= k.x && tp.x <= k.x + k.w && tp.y >= k.y && tp.y <= k.y + k.h);
    if (c) { c.fn(); UI.tapUsed = true; } else UI.tapped = true;
  }
  if (UI.mode !== 'play') return false;
  if (UI.card) { updCard(dt); return false; }
  if (UI.shop) { updShop(); return false; }
  if (UI.dlg) { updDialog(dt); return false; }
  if (UI.menu) { updMenu(); return false; }
  return true;
}
export function drawOverlays(dt) {
  if (UI.thumb) { drawSigns(); drawThumbTitle(); return; }
  if (UI.mode !== 'play') drawSigns();
  if (UI.mode === 'play') {
    drawWorldTexts();
    drawHUD();
    drawCols(dt);
    drawMoveCards();
    drawTouch();
    if (UI.menu) drawMenu();
    if (UI.dlg) drawDialog();
    if (UI.shop) drawShop();
    if (UI.card) drawCard();
  } else drawTouch();
  if (touch.on && H > W * 1.05) { V.fillStyle = 'rgba(0,0,0,0.7)'; V.fillRect(0, H * 0.04, W, H * 0.06); text('橫置手機遊玩效果更佳', W / 2, H * 0.07, Math.min(W * 0.05, 22 * dpr), '#f0e0c8', { align: 'center', kai: true }); }
  if (UI.fade > 0) { V.fillStyle = `rgba(0,0,0,${UI.fade})`; V.fillRect(0, 0, W, H); }
}
function drawThumbTitle() {
  const ts = H * 0.15, x = W * 0.3, y = H * 0.2;
  const g = V.createLinearGradient(0, 0, W * 0.5, 0); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  V.fillStyle = g; V.fillRect(0, 0, W * 0.6, H * 0.42);
  V.save(); V.font = F(ts, 700, KAI); V.textAlign = 'center'; V.textBaseline = 'middle'; V.shadowColor = 'rgba(190,20,30,0.95)'; V.shadowBlur = ts * 0.25;
  V.lineWidth = ts * 0.05; V.strokeStyle = 'rgba(10,0,0,0.9)'; V.strokeText('天宇江湖路', x, y); V.fillStyle = '#f6eedc'; V.fillText('天宇江湖路', x, y); V.restore();
  seal(x + ts * 2.75, y - ts * 0.28, ts * 0.42, '紅雲');
  text('TIANYU ROADS', x, y + ts * 0.72, ts * 0.2, '#e8d0a0', { align: 'center', bold: true });
}
export function drawLoading(p) {
  V.fillStyle = '#000'; V.fillRect(0, 0, W, H);
  text('天宇江湖路', W / 2, H * 0.45, Math.min(64 * dpr, W * 0.12), '#f6eedc', { align: 'center', kai: true, bold: true });
  bar(W * 0.3, H * 0.58, W * 0.4, 6 * dpr, p, '#b01828');
}
export { V };
