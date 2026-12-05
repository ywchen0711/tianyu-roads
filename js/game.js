// The game rules: the hero, the enemies and bosses, physics, combat, projectiles, maps, arenas and progress.
// Drawing lives in render.js, menus and talk in ui.js / story.js; this module only changes state.
import { VW, GROUND, clamp, lerp, rnd } from './util.js';
import { held, hit } from './input.js';
import { A } from './anim.js';
import { MAPS, TOWNS } from './world.js';
import { GRUNTS, ETYPES, BOSSES, bossSpec } from './chars.js';
import { HEROES } from './cast.js';
import { sfx } from './audio.js';

// ---- saved progress
export const SAVE_KEY = 'tianyu-roads-v1';
export function newSave(hero) {
  return { v: 1, hero, lv: 1, exp: 0, hp: 100, qi: 100, gold: 40, sword: 0, armor: 0, items: { med: 2, qiPill: 1, bigPill: 0 },
    techs: { qi: true }, flags: {}, quests: {}, kills: {}, visited: { baisha: true }, map: 'baisha', x: 170, time: 0, qiBonus: 0, keyItems: {} };
}
export let S = newSave(0);
export function setSave(s) { S = s; }
export const maxHp = () => 100 + 14 * (S.lv - 1) + 12 * S.armor;
export const maxQi = () => 100 + S.qiBonus;
export const atk = () => 10 + 2.2 * (S.lv - 1) + 4 * S.sword;
export const def = () => 1 + 0.9 * (S.lv - 1) + 3 * S.armor;
export const expNext = () => Math.round(30 * Math.pow(S.lv, 1.55));
export function persist() { if (G.demo) return; try { S.mapSaved = G.mapId; localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }
export function loadSaved() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.v === 1 ? s : null; } catch (e) { return null; } }

// ---- runtime
export const G = {
  mapId: '', map: null, cam: 0, camT: 0, p: null, enemies: [], npcs: [], projs: [], fx: [], pickups: [], texts: [], events: [], time: 0,
  stats: {}, hitstop: 0, slow: 1, slowT: 0, shake: 0, flash: 0, arena: null, boss: null, lock: false, prompt: null, god: false, toasts: [], combatT: 0,
};
const ev = (type, o = {}) => { G.stats[type] = (G.stats[type] || 0) + 1; G.events.push({ type, ...o }); };
export const toast = (text, dur = 2.4) => {
  const key = text.slice(0, 4), old = G.toasts.find((t) => t.text.slice(0, 4) === key);
  if (old) { old.text = text; old.t = Math.min(old.t, 0.2); old.dur = dur; return; }
  G.toasts.push({ text, t: 0, dur }); if (G.toasts.length > 4) G.toasts.shift();
};
const chMul = (ch) => ({ hp: 1 + 0.34 * (ch - 1), atk: 1 + 0.22 * (ch - 1), rew: 1 + 0.3 * (ch - 1) });

// ---- the ground: a line of points (flat by default) and one-way platforms on crates
export function groundAt(x) {
  const pts = G.map && G.map.groundPts; if (!pts) return GROUND;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return Math.round(lerp(y0, y1, (x - x0) / (x1 - x0))); }
  return pts[pts.length - 1][1];
}
function platformBelow(x, yPrev, yNow) {
  for (const pl of G.map.plats) if (x > pl.x0 && x < pl.x1 && yPrev <= pl.y + 1 && yNow >= pl.y) return pl.y;
  return null;
}
function onPlatform(x, y) { for (const pl of G.map.plats) if (x > pl.x0 && x < pl.x1 && Math.abs(y - pl.y) < 1.5) return pl; return null; }

// ---- maps
export function arenaDone(m) { return (!m.arena || S.flags[m.arena.flag]) && (!m.arena2 || S.flags[m.arena2.flag]); }
let prep = null;
export function setPrep(f) { prep = f; }
export function loadMap(id, entry = 'start', x = null) {
  const M = MAPS[id];
  if (prep) prep(M);
  G.mapId = id; G.map = M; S.map = id; S.visited[id] = true;
  M.groundPts = M.ground || null;
  // platforms: crates marked plat
  M.plats = (M.props || []).filter((p) => p.plat).map((p) => p.t === 'crates' ? { x0: p.x - 34, x1: p.x + 34, y: groundAt(p.x) - 64 } : { x0: p.x - 18, x1: p.x + 18, y: groundAt(p.x) - 33 });
  const sx = x != null ? x : entry === 'right' ? M.w - 40 : entry === 'left' ? 34 : entry === 'rest' ? (M.rest || M.start || 60) : (M.start || 60);
  const old = G.p;
  G.p = makePlayer(sx);
  if (old && entry !== 'start' && entry !== 'rest' && x == null) G.p.face = old.face;
  if (entry === 'right') G.p.face = -1;
  G.enemies = []; G.projs = []; G.fx = []; G.pickups = []; G.texts = []; G.arena = null; G.boss = null; G.lock = false;
  G.npcs = (M.npcs || []).map((n) => makeNpc(n, M)).filter(Boolean);
  for (const [type, ex] of M.enemies || []) G.enemies.push(makeEnemy(type, ex, M.ch));
  spawnQuestItems();
  // event enemies that come with an accepted side task
  if (M.thugs && S.quests[M.thugs.q] === 'active' && !S.flags.thugs_done) for (const [t, ex] of M.thugs.at) { const e = makeEnemy(t, ex, M.ch); e.tag = 'thugs'; G.enemies.push(e); }
  if (M.thief && S.quests[M.thief.q] === 'active' && !S.flags.thief_done) { const e = makeEnemy('thief', M.thief.x, M.ch); e.tag = 'thief'; G.enemies.push(e); }
  if (M.lostHunter && S.quests.hunter === 'active' && !S.flags.hunter_found) G.npcs.push(makeNpc({ id: 'lostHunter', hero: 'f_wanyue', name: '彎月狐', x: M.lostHunter }, M));
  G.cam = clamp(G.p.x - VW / 2, 0, M.w - VW); G.camT = G.cam;
  ev('mapEnter', { id });
  persist();
}
export function spawnQuestItems() {
  for (const it of G.map.items || []) {
    const key = 'got_' + it.id + it.x;
    if (S.quests[it.q] === 'active' && !S.flags[key] && (!it.after || S.flags[it.after]) && !(it.id === 'basket' && S.keyItems.basket) && !G.pickups.some((k) => k.key === key))
      G.pickups.push({ kind: 'quest', id: it.id, x: it.x, y: groundAt(it.x) - 6, key, t: 0 });
  }
}
function makeNpc(n, M) {
  let x = n.x;
  if (n.door) { // stands at the door of the building that uses him
    const use = n.id === 'innkeeper' ? 'inn' : n.id === 'smith' ? 'smith' : n.id === 'dojo' ? 'dojo' : 'shop';
    const b = (M.props || []).find((p) => p.t === 'house' && p.use === use);
    if (!b) return null;
    x = b.x + (b.doorX || 0); n = { ...n, atDoor: use, hidden: true };
  }
  return { ...n, x, y: groundAt(x), face: n.face || 1, t: rnd(x) * 10, home: x };
}

// ---- the hero
function makePlayer(x) {
  return { x, y: groundAt(x), vx: 0, vy: 0, face: 1, ground: true, st: 'normal', t: 0, atk: null, combo: 0, buf: 0, coyote: 0, inv: 0, dashCd: 0, airDash: true,
    hurtT: 0, anim: 'idle', frame: 0, at: 0, swingId: 0, ghost: [], spinHits: 0, healT: 0, dead: false, qiT: 0, gMeter: 100, gPress: 9, broken: 0, counterT: 0, gIdle: 0 };
}
const ATK = {
  a1: { anim: 'attack', fps: 22, n: 6, act: [2, 3], box: [2, -36, 52, -4], mult: 1.0, kb: 70, step: 50 },
  a2: { anim: 'cslash', fps: 18, n: 4, act: [1, 2], box: [0, -26, 54, 0], mult: 1.05, kb: 80, step: 40 },
  a3: { anim: 'jatk', fps: 20, n: 6, act: [3, 4], box: [-6, -66, 50, 0], mult: 1.7, kb: 190, step: 30, hop: -150, heavy: true },
  air: { anim: 'jatk', fps: 22, n: 6, act: [3, 4], box: [-8, -52, 48, 8], mult: 1.25, kb: 100 },
};
export const PLAYER_BOX = { w: 14, h: 38 };
function startAttack(p, key) {
  const a = ATK[key]; p.st = 'attack'; p.atk = a; p.akey = key; p.t = 0; p.swingId++; p.hitList = new Set();
  if (a.step && p.ground) p.vx = p.face * a.step;
  if (a.hop && p.ground) { p.vy = a.hop; p.ground = false; }
  sfx.swing(key === 'a3' ? 0.7 : 1);
  if (key === 'a3' && HEROES[S.hero].moves && HEROES[S.hero].moves.a3) ev('move', { id: 'a3' });
}
export function heroChar() { return HEROES[S.hero]; }
function canAct(p) { return !G.lock && !p.dead; }

function updatePlayer(p, dt) {
  const M = G.map;
  p.t += dt; p.bindT = Math.max(0, (p.bindT || 0) - dt);
  // the guard: how long since it was pressed (the perfect-parry window), its meter, a broken guard, the counter window
  if (canAct(p) && hit.guard) p.gPress = 0; else p.gPress += dt;
  p.broken = Math.max(0, p.broken - dt); p.counterT = Math.max(0, p.counterT - dt);
  if (p.st !== 'guard') { p.gIdle += dt; if (p.gIdle > 0.4) p.gMeter = Math.min(100, p.gMeter + dt * 40); } p.inv = Math.max(0, p.inv - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.buf = Math.max(0, p.buf - dt);
  if (p.ground) { p.coyote = 0.09; p.airDash = true; } else p.coyote = Math.max(0, p.coyote - dt);
  S.qi = Math.min(maxQi(), S.qi + dt * (G.combatT > 0 ? 3 : 8));
  const ctl = canAct(p);
  const L = ctl && held.left, Rt = ctl && held.right, D = ctl && held.down;
  if (ctl && hit.jump) p.jbuf = 0.12; else p.jbuf = Math.max(0, (p.jbuf || 0) - dt);
  if (ctl && hit.atk) p.buf = 0.18;

  switch (p.st) {
    case 'normal': {
      const want = (Rt ? 1 : 0) - (L ? 1 : 0);
      const sp = 118 * ((p.bindT || 0) > 0 ? 0.45 : 1);
      p.vx = lerp(p.vx, want * sp, Math.min(1, dt * (p.ground ? 16 : 7)));
      if (want) p.face = want;
      if (p.jbuf > 0 && (p.ground || p.coyote > 0)) {
        if (D && onPlatform(p.x, p.y)) { p.y += 3; p.ground = false; p.dropT = 0.25; }
        else { p.vy = -345; p.ground = false; p.coyote = 0; sfx.jump(); }
        p.jbuf = 0;
      }
      if (!held.jump && p.vy < -140) p.vy = -140;   // a short hop when the button is let go
      if (ctl && held.guard && p.ground && !p.broken && p.gMeter > 5) { startGuard(p); break; }
      if (ctl && hit.dodge && p.dashCd <= 0 && (p.ground || p.airDash) && !(p.bindT > 0)) { startDash(p, want || p.face); break; }
      if (ctl && hit.qi) { if (D && S.techs.heal) { tryHeal(p); break; } tryQi(p); break; }
      if (p.buf > 0) {
        p.buf = 0;
        if (D && S.techs.spin && S.qi >= 15) { startSpin(p); break; }
        if (!p.ground) startAttack(p, 'air'); else { p.combo = 1; startAttack(p, 'a1'); }
        break;
      }
      if (ctl && hit.med) useItem('med');
      break;
    }
    case 'attack': {
      const a = p.atk, f = Math.floor(p.t * a.fps);
      if (p.ground) p.vx = lerp(p.vx, 0, Math.min(1, dt * 10));
      if (f >= a.act[0] && f <= a.act[1]) meleeHit(p, a);
      const end = a.n / a.fps;
      if (p.t >= end - 0.05 && p.buf > 0 && p.akey !== 'air' && p.combo < 3 && p.ground) {
        p.buf = 0; p.combo++; startAttack(p, p.combo === 2 ? 'a2' : 'a3'); break;
      }
      if (p.akey === 'air' && p.ground) { p.st = 'normal'; break; }
      if (p.t >= end + (p.akey === 'a3' ? 0.12 : 0.02)) { p.st = 'normal'; p.combo = p.t < end + 0.2 ? p.combo : 0; }
      if (ctl && hit.guard && p.ground && !p.broken && p.t > a.act[1] / a.fps) { startGuard(p); break; }
      if (ctl && hit.dodge && p.dashCd <= 0 && p.t > a.act[1] / a.fps) startDash(p, (Rt ? 1 : 0) - (L ? 1 : 0) || p.face);
      else if (ctl && hit.qi && p.t > (a.act[1] + 1) / a.fps) { if (D && S.techs.heal) tryHeal(p); else tryQi(p); }
      break;
    }
    case 'dash': {
      p.vx = p.face * (p.lunge ? 330 : 270); p.vy = Math.min(p.vy, 0) * 0.5;
      if (p.t % 0.03 < dt) p.ghost.push({ x: p.x, y: p.y, face: p.face, anim: p.lunge ? 'attack' : 'run', frame: p.lunge ? 3 : 4, t: 0 });
      if (p.lunge) meleeHit(p, { box: [-4, -34, 40, -6], mult: 2.0, kb: 200, heavy: true });
      else if (ctl && p.buf > 0 && S.techs.lunge) { p.buf = 0; ev('move', { id: 'lunge' }); p.lunge = true; p.t = 0.02; p.swingId++; p.hitList = new Set(); sfx.swing(0.6); }
      if (p.t > (p.lunge ? 0.26 : 0.24)) { p.st = 'normal'; p.vx *= 0.3; p.lunge = false; }
      break;
    }
    case 'qi': {
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 12));
      if (!p.ground) p.vy = Math.min(p.vy, 40);
      if (!p.fired && p.t > 0.08) { fireQi(p); p.fired = true; }
      if (p.t > 0.32) p.st = 'normal';
      break;
    }
    case 'spin': {
      const want = (Rt ? 1 : 0) - (L ? 1 : 0);
      p.vx = lerp(p.vx, want * 70, Math.min(1, dt * 8));
      if (!p.ground) p.vy = Math.min(p.vy, 30);
      if (Math.floor(p.t / 0.15) !== p.spinStep) { p.spinStep = Math.floor(p.t / 0.15); p.swingId++; p.hitList = new Set(); sfx.swing(1.3); }
      meleeHit(p, { box: [-48, -46, 48, 2], mult: 0.85, kb: 110, both: true });
      if (p.t > 0.6) p.st = 'normal';
      break;
    }
    case 'heal': {
      p.vx = 0;
      if (p.t > 0.7 && !p.healed) { p.healed = true; const h = Math.round(maxHp() * 0.35); S.hp = Math.min(maxHp(), S.hp + h); popText(p.x, p.y - 46, '+' + h, '#7aff9a'); sfx.heal(); }
      if (p.t > 0.9) p.st = 'normal';
      break;
    }
    case 'guard': { // 招架: hold to block (chip damage, the meter drains); pressed just before a hit it is a perfect parry
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 14)); p.gIdle = 0;
      const want = (Rt ? 1 : 0) - (L ? 1 : 0); if (want) p.face = want;
      p.gMeter = Math.max(0, p.gMeter - dt * 6);
      if (!held.guard || !ctl || p.gMeter <= 0) { p.st = 'normal'; break; }
      if (hit.dodge && p.dashCd <= 0) { startDash(p, want || p.face); break; }
      if (p.buf > 0 && p.counterT > 0) { p.buf = 0; p.st = 'normal'; p.combo = 1; startAttack(p, 'a1'); }
      break;
    }
    case 'hurt': {
      p.vx = lerp(p.vx, 0, Math.min(1, dt * 5));
      if (p.t > 0.32) p.st = 'normal';
      break;
    }
    case 'dead': { p.vx = lerp(p.vx, 0, Math.min(1, dt * 5)); break; }
    case 'cut': { p.vx = 0; break; }
  }
  // physics
  const gy = groundAt(p.x);
  if (!p.ground) p.vy = Math.min(p.vy + 950 * dt, 520);
  const yPrev = p.y;
  p.x += p.vx * dt; p.y += p.vy * dt;
  const lo = G.arena ? G.arena.x0 + 10 : 10, hi = G.arena ? G.arena.x1 - 10 : M.w - 4;
  if (p.x < lo) { p.x = lo; if (!G.arena) tryExit('left'); }
  if (p.x > hi) { p.x = hi; if (!G.arena) tryExit('right'); }
  const g2 = groundAt(p.x);
  if (p.ground) {
    const pl = onPlatform(p.x, p.y);
    if (pl) p.y = pl.y;
    else if (p.y < g2 - 4 && !onPlatform(p.x, yPrev)) { p.ground = false; }   // walked off a crate
    else p.y = g2;
  } else {
    p.dropT = Math.max(0, (p.dropT || 0) - dt);
    const pl = p.vy >= 0 && !(p.dropT > 0) ? platformBelow(p.x, yPrev, p.y) : null;
    if (pl != null) { p.y = pl; p.vy = 0; p.ground = true; sfx.land(); }
    else if (p.y >= g2) { p.y = g2; p.vy = 0; p.ground = true; if (yPrev < g2 - 20) sfx.land(); }
  }
  void gy;
  for (const gh of p.ghost) gh.t += dt;
  p.ghost = p.ghost.filter((gh) => gh.t < 0.25);
  // animation
  pickPlayerAnim(p, dt);
}
function pickPlayerAnim(p, dt) {
  p.at += dt;
  let anim = 'idle', frame = 0;
  if (p.st === 'attack') { anim = p.atk.anim; frame = Math.min(p.atk.n - 1, Math.floor(p.t * p.atk.fps)); }
  else if (p.st === 'dash') { anim = p.lunge ? 'attack' : 'run'; frame = p.lunge ? 3 : 4; }
  else if (p.st === 'qi') { anim = 'attack'; frame = p.t < 0.06 ? 1 : p.t < 0.14 ? 2 : 3; }
  else if (p.st === 'spin') { anim = 'attack'; frame = 2 + (Math.floor(p.t * 16) % 2); }
  else if (p.st === 'heal') { anim = 'crouch'; frame = 2; }
  else if (p.st === 'guard') { anim = 'idle'; frame = 0; }
  else if (p.st === 'hurt') { anim = 'hurt'; frame = Math.min(2, Math.floor(p.t * 10)); }
  else if (p.st === 'dead') { anim = 'crouch'; frame = 2; }
  else if (p.st === 'cut') { anim = 'attack'; frame = 3; }
  else if (!p.ground) { anim = 'jump'; frame = p.vy < -200 ? 0 : p.vy < -60 ? 1 : p.vy < 60 ? 2 : p.vy < 200 ? 3 : 4; }
  else if (Math.abs(p.vx) > 20) { anim = 'run'; frame = Math.floor(p.at * 16) % 12; }
  else { anim = 'idle'; frame = Math.floor(p.at * 6) % 4; }
  p.anim = anim; p.frame = frame;
}
function startDash(p, dir) { p.st = 'dash'; p.t = 0; p.face = dir; p.inv = Math.max(p.inv, 0.3); p.dashCd = 0.42; p.lunge = false; if (!p.ground) p.airDash = false; sfx.dash(); }
function tryQi(p) {
  const cost = S.techs.triple ? 24 : 20;
  if (S.qi < cost) { popText(p.x, p.y - 50, '內力不足', '#8ab0ff'); sfx.deny(); return; }
  S.qi -= cost; p.st = 'qi'; p.t = 0; p.fired = false; ev('move', { id: S.techs.triple ? 'triple' : 'qi' });
}
function fireQi(p) {
  const C = heroChar(), y = p.y - 24, x = p.x + p.face * 16, dmg = atk() * (S.techs.triple ? 1.25 : 1.6);
  const angs = S.techs.triple ? [-0.14, 0, 0.14] : [0];
  for (const a of angs) G.projs.push({ kind: 'qi', owner: 'p', x, y, vx: Math.cos(a) * 330 * p.face, vy: Math.sin(a) * 330, ang: p.face > 0 ? a : Math.PI - a, dmg, life: 0.9, r: 13, hitList: new Set(), q: C.qi, style: C.qi.style, glyphs: C.glyphs, t: 0, seed: Math.random() * 99 });
  sfx.qi();
}
function startGuard(p) { p.st = 'guard'; p.t = 0; p.vx *= 0.3; }
function startSpin(p) { S.qi -= 15; p.st = 'spin'; p.t = 0; p.spinStep = -1; ev('move', { id: 'spin' }); }
function tryHeal(p) {
  if (S.qi < 40) { popText(p.x, p.y - 50, '內力不足', '#8ab0ff'); sfx.deny(); return; }
  S.qi -= 40; p.st = 'heal'; p.t = 0; p.healed = false; ev('move', { id: 'heal' });
}
export function useItem(id) {
  if (!S.items[id]) { toast(id === 'med' ? '沒有金創藥了' : '沒有這個物品'); sfx.deny(); return false; }
  const p = G.p;
  if (id === 'med') { if (S.hp >= maxHp()) { toast('氣血已滿'); return false; } const h = Math.round(maxHp() * 0.45); S.hp = Math.min(maxHp(), S.hp + h); popText(p.x, p.y - 46, '+' + h, '#7aff9a'); }
  if (id === 'qiPill') { S.qi = Math.min(maxQi(), S.qi + 60); popText(p.x, p.y - 46, '+60 內力', '#8ab0ff'); }
  if (id === 'bigPill') { S.hp = maxHp(); S.qi = maxQi(); popText(p.x, p.y - 46, '全滿', '#ffe07a'); }
  S.items[id]--; sfx.heal(); return true;
}

// ---- melee: the hero's swing against everything in its box
function boxOf(x, y, face, b) { return face > 0 ? [x + b[0], y + b[1], x + b[2], y + b[3]] : [x - b[2], y + b[1], x - b[0], y + b[3]]; }
function overlap(a, b) { return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]; }
export function hurtBox(e) { const w = e.bw || 16, h = e.bh || 38; return [e.x - w / 2, e.y - h, e.x + w / 2, e.y]; }
function meleeHit(p, a) {
  const box = boxOf(p.x, p.y, p.face, a.box);
  for (const e of G.enemies) {
    if (e.dead || e.st === 'ko' || e.st === 'flee' || e.st === 'defeated' || e.invis || p.hitList.has(e)) continue;
    if (!overlap(box, hurtBox(e))) continue;
    p.hitList.add(e);
    const dir = a.both ? Math.sign(e.x - p.x) || p.face : p.face;
    const ctr = p.counterT > 0; if (ctr) { p.counterT = 0; ev('counter'); }
    damageEnemy(e, atk() * a.mult * (ctr ? 2 : 1), dir, ctr ? 220 : a.kb, a.heavy || ctr);
  }
  // projectiles can be cut out of the air by the blade
  for (const q of G.projs) if (q.owner === 'e' && q.cuttable && !q.dead) { if (overlap(box, [q.x - 5, q.y - 5, q.x + 5, q.y + 5])) { q.dead = true; spark(q.x, q.y, '#ffffff', 6); sfx.clang(); } }
}
export function damageEnemy(e, raw, dir, kb, heavy) {
  const dmg = Math.max(1, Math.round(raw * (0.9 + Math.random() * 0.2) - (e.def || 0)));
  e.hp -= dmg; e.flash = 0.12; G.combatT = 4;
  popText(e.x + (Math.random() - 0.5) * 8, e.y - (e.bh || 38) - 6, String(dmg), heavy ? '#ffd040' : '#ffffff');
  const C = heroChar();
  spark(e.x - dir * 4, e.y - (e.bh || 38) * 0.6, C.qi.light, heavy ? 12 : 7, dir);
  G.hitstop = Math.max(G.hitstop, heavy ? 0.09 : 0.05); if (heavy) G.shake = Math.max(G.shake, 3);
  S.qi = Math.min(maxQi(), S.qi + 3);
  sfx.hit(heavy);
  if (e.boss) {
    e.hits = (e.hits || 0) + 1;
    if (e.hp <= 0) { bossDown(e); return; }
    if (heavy && (!e.mv || e.mv.ph === 'wind' || e.mv.ph === 'rec')) { e.stun = 0.22; e.mv = null; e.cd = Math.min(e.cd, 0.4); }
    return;
  }
  if (e.hp <= 0) { koEnemy(e, dir); return; }
  // poise: a striking man is not stopped by a light cut, a winding-up one only sometimes
  if (!heavy && (e.st === 'strike' || (e.st === 'wind' && Math.random() < 0.6))) { e.alert = true; return; }
  e.st = 'hurt'; e.t = 0; e.vx = dir * kb * (e.kind === 'beast' ? 1.3 : 1); if (heavy) { e.vy = -160; e.air = true; } e.alert = true; e.face = -dir;
}
function koEnemy(e, dir) {
  const T = ETYPES[e.type];
  e.dead = true; e.t = 0; e.vx = dir * 120; e.face = -dir;
  const fleeP = T.flee ?? (e.kind === 'beast' ? 0.7 : 0.3);
  e.st = Math.random() < fleeP ? 'flee' : 'ko';
  if (e.st === 'flee') { e.face = dir; e.vx = 0; }
  else { e.vy = -120; e.air = true; }
  if (e.kind === 'beast') sfx.bark();
  // rewards
  const m = chMul(e.ch);
  gainExp(Math.round(T.exp * m.rew));
  const gold = Math.round(T.gold * m.rew * (0.8 + Math.random() * 0.5));
  if (gold > 0) for (let i = 0; i < Math.min(4, Math.ceil(gold / 6)); i++) G.pickups.push({ kind: 'gold', v: Math.ceil(gold / Math.min(4, Math.ceil(gold / 6))), x: e.x, y: e.y - 10, vx: (Math.random() - 0.5) * 90, vy: -120 - Math.random() * 60, t: 0 });
  if (Math.random() < 0.07) G.pickups.push({ kind: 'item', id: 'med', x: e.x, y: e.y - 10, vx: dir * 30, vy: -140, t: 0 });
  S.kills[e.type] = (S.kills[e.type] || 0) + 1;
  if (e.tag) ev('tagKill', { tag: e.tag, e });
  ev('kill', { e });
}
export function gainExp(n) {
  if (!n) return;
  S.exp += n;
  while (S.exp >= expNext()) { S.exp -= expNext(); S.lv++; S.hp = maxHp(); S.qi = maxQi(); ev('levelUp', { lv: S.lv }); sfx.level(); }
}
// a blow against the hero. o: { e: the attacker, unblock: guard does nothing (dodge it) }. Returns 'parry', 'block', true
// (hit) or false (missed / invulnerable)
export function guardFaces(dir) { const p = G.p; return p.st === 'guard' && dir !== 0 && p.face === -Math.sign(dir); }
export const PARRY_WINDOW = 0.18;
export function parryNow() { return G.p.st === 'guard' && G.p.gPress <= PARRY_WINDOW; }
function staggerFoe(e, dir) {
  if (!e || e.dead) return;
  if (e.boss) { if (e.mv && e.mv.name === 'ult') G.ultT = 0; e.stun = 0.9; e.mv = null; e.cd = Math.max(e.cd, 0.6); e.vx = -dir * 80; e.flash = 0.15; }
  else { e.st = 'hurt'; e.t = -0.5; e.vx = -dir * 160; e.flash = 0.15; e.heavyAtk = false; }
}
export function hurtPlayer(dmg, dir, kb = 140, o = {}) {
  const p = G.p;
  if (typeof o === 'string') o = {};
  if (p.dead || G.lock && !G.arena) return false;
  if (!o.unblock && guardFaces(dir) && p.inv <= 0.26) {
    if (parryNow()) { // 招架: no damage, the attacker reels, time slows, a counter opens
      staggerFoe(o.e, dir); p.counterT = 0.9; p.inv = Math.max(p.inv, 0.3); p.gMeter = Math.min(100, p.gMeter + 25);
      G.slow = 0.25; G.slowT = 0.25; G.hitstop = Math.max(G.hitstop, 0.06); G.shake = Math.max(G.shake, 2);
      spark(p.x + p.face * 10, p.y - 24, '#ffffff', 14, p.face); ev('parry', { e: o.e }); sfx.clang();
      return 'parry';
    }
    if (G.god) return 'block';
    const chip = Math.max(1, Math.round(dmg * (o.heavy ? 0.4 : 0.18) - def() * 0.2));
    S.hp = Math.max(1, S.hp - chip); p.gMeter -= dmg * (o.heavy ? 2.4 : 1.3); p.vx = dir * kb * 0.5; G.combatT = 4;
    popText(p.x, p.y - 44, String(chip), '#b8c8ff'); spark(p.x + p.face * 10, p.y - 24, '#c8d8ff', 6, p.face); sfx.clang();
    if (p.gMeter <= 0) { p.gMeter = 0; p.broken = 1.4; p.st = 'hurt'; p.t = -0.4; popText(p.x, p.y - 54, '破防', '#ff6050'); ev('guardBreak'); }
    else ev('block');
    return 'block';
  }
  if (p.inv > 0 || G.god) return false;
  const d = Math.max(1, Math.round(dmg * (0.9 + Math.random() * 0.2) - def() * 0.6));
  S.hp -= d; p.inv = 0.9; G.combatT = 4;
  popText(p.x, p.y - 44, String(d), '#ff5050');
  spark(p.x, p.y - 24, '#ff4040', 6, dir);
  G.shake = Math.max(G.shake, 2.5); G.hitstop = Math.max(G.hitstop, 0.05);
  sfx.hurt();
  if (S.hp <= 0) { S.hp = 0; p.dead = true; p.st = 'dead'; p.t = 0; ev('death'); return true; }
  if (p.st !== 'spin' && p.st !== 'heal') { p.st = 'hurt'; p.t = 0; p.vx = dir * kb; p.vy = p.ground ? -90 : p.vy; p.ground = false; }
  return true;
}

// ---- fx data (drawn by render.js)
export function spark(x, y, col, n = 6, dir = 0) {
  for (let i = 0; i < n; i++) G.fx.push({ k: 'spark', x, y, vx: (Math.random() - 0.5) * 160 + dir * 80, vy: (Math.random() - 0.8) * 140, col, t: 0, life: 0.25 + Math.random() * 0.2 });
}
export function puff(x, y, col = '#c8c0b0', n = 8) { for (let i = 0; i < n; i++) G.fx.push({ k: 'puff', x: x + (Math.random() - 0.5) * 12, y: y - Math.random() * 6, vx: (Math.random() - 0.5) * 50, vy: -10 - Math.random() * 25, col, t: 0, life: 0.5 + Math.random() * 0.4 }); }
export function popText(x, y, text, col) { G.texts.push({ x, y, text, col, t: 0 }); }

// ---- enemies
export function makeEnemy(type, x, ch, boss = null) {
  const T = ETYPES[type] || { kind: 'human', ai: 'melee', hp: 40, atk: 8, spd: 55, exp: 10, gold: 5 }, m = chMul(ch);
  const e = { type, x, y: groundAt(x), vx: 0, vy: 0, face: -1, st: 'idle', t: Math.random(), cd: 0.5 + Math.random(), ch, kind: T.kind, ai: T.ai,
    hp: Math.round(T.hp * m.hp * 1.5), atk: T.atk * m.atk * 1.35, spd: T.spd, flash: 0, at: Math.random() * 3, anim: 'idle', frame: 0, air: false, home: x, aggro: 190 + Math.random() * 40 };
  e.maxHp = e.hp;
  if (T.kind === 'beast') { e.bw = 30; e.bh = 18; e.sprite = T.sprite; e.name = T.name; }
  else { e.spec = GRUNTS[type]; e.name = GRUNTS[type].name; e.def = ch * 0.5; }
  return e;
}
let attackTokens = 0;
function updEnemies(dt) {
  attackTokens = G.enemies.filter((e) => !e.dead && !e.boss && (e.st === 'wind' || e.st === 'strike')).length;
  for (const e of G.enemies) {
    e.flash = Math.max(0, e.flash - dt); e.at += dt;
    if (e.boss) updBoss(e, dt); else updGrunt(e, dt);
    // physics
    const gy = groundAt(e.x);
    if (e.air || e.y < gy - 0.5) { e.vy = (e.vy || 0) + 950 * dt; e.y += e.vy * dt; if (e.y >= groundAt(e.x)) { e.y = groundAt(e.x); e.vy = 0; e.air = false; } }
    else e.y = gy;
    e.x += e.vx * dt;
    const lo = G.arena ? G.arena.x0 + 8 : 8, hi = G.arena ? G.arena.x1 - 8 : G.map.w - 8;
    if (e.st !== 'flee' && e.st !== 'leave') e.x = clamp(e.x, lo, hi);
  }
  // keep the rank and file from standing in one another
  for (let i = 0; i < G.enemies.length; i++) for (let j = i + 1; j < G.enemies.length; j++) {
    const a = G.enemies[i], b = G.enemies[j]; if (a.dead || b.dead || a.boss || b.boss) continue;
    const d = b.x - a.x; if (Math.abs(d) < 16) { const push = (16 - Math.abs(d)) * 0.5 * (d >= 0 ? 1 : -1); a.x -= push * 0.5; b.x += push * 0.5; }
  }
  G.enemies = G.enemies.filter((e) => !e.gone);
}
function updGrunt(e, dt) {
  const p = G.p, dx = p.x - e.x, adx = Math.abs(dx);
  e.t += dt; e.cd -= dt;
  const T = ETYPES[e.type], spec = e.spec, beast = e.kind === 'beast';
  const reach = beast ? 80 : spec.reach || (e.ai === 'fast' ? 70 : 38);
  if (e.dead) {
    if (e.st === 'ko') { e.vx = lerp(e.vx, 0, Math.min(1, dt * 4)); if (e.t > 1.5) e.gone = true; }
    if (e.st === 'flee') { e.vx = e.face * e.spd * 1.5; if (e.t > 1.8) e.gone = true; }
    animGrunt(e, dt); return;
  }
  if (p.dead) { if (e.st !== 'hurt') { e.st = 'idle'; e.vx = 0; } animGrunt(e, dt); return; }
  switch (e.st) {
    case 'idle':
      e.vx = 0;
      if (adx < e.aggro || e.alert) { e.st = 'chase'; e.alert = true; }
      break;
    case 'chase': {
      e.face = dx > 0 ? 1 : -1;
      let want = 0;
      if (e.ai === 'archer') { if (adx > 190) want = e.face; else if (adx < 90) want = -e.face; }
      else if (e.ai === 'thief') { want = -e.face; if (e.x < 40 || e.x > G.map.w - 40) want = e.face * (adx > 40 ? 1 : 0); }
      else if (adx > reach * 0.85) want = e.face;
      const busy = attackTokens >= 2;
      if (busy && adx < 70 && e.ai !== 'archer') want = -e.face * 0.4;
      e.vx = lerp(e.vx, want * e.spd, Math.min(1, dt * 8));
      if (e.ai === 'archer' && adx < 70 && e.cd < 0.5 && !e.air) { e.vy = -170; e.air = true; e.vx = -e.face * 150; e.cd = 1.2; }
      const inRange = e.ai === 'archer' ? adx < 240 && adx > 60 : adx < reach + (beast ? 0 : 4);
      if (inRange && e.cd <= 0 && !busy && !e.air && Math.abs(p.y - e.y) < 50) { e.st = 'wind'; e.t = 0; e.vx = 0; attackTokens++;
        e.heavyAtk = !!T.elite && Math.random() < 0.3; if (e.heavyAtk) popText(e.x, e.y - 50, '重擊', '#ff8040'); }
      break;
    }
    case 'wind': {
      e.vx = lerp(e.vx, 0, Math.min(1, dt * 10));
      const wt = (beast ? 0.3 : e.ai === 'spear' ? 0.55 : e.ai === 'archer' ? 0.7 : e.ai === 'fast' ? 0.32 : 0.42) + (e.heavyAtk ? 0.35 : 0);
      if (e.t > wt) {
        e.st = 'strike'; e.t = 0; e.hitDone = false;
        if (beast) { e.vx = e.face * 250; e.vy = -175; e.air = true; sfx.bark(); }
        else if (e.ai === 'fast') { e.vx = e.face * 300; sfx.dash(); }
        else if (e.ai === 'archer') { G.projs.push({ kind: 'arrow', owner: 'e', x: e.x + e.face * 14, y: e.y - 26, vx: e.face * 235, vy: -18, g: 70, dmg: e.atk, life: 2, cuttable: true }); sfx.arrow(); }
        else sfx.swing(0.8);
      }
      break;
    }
    case 'strike': {
      let box = null, dur = 0.3;
      if (beast) { box = [-12, -18, 22, 0]; dur = 0.7; if (!e.air && e.t > 0.1) e.vx = lerp(e.vx, 0, Math.min(1, dt * 8)); }
      else if (e.ai === 'fast') { box = [-4, -32, 30, -6]; dur = 0.3; if (e.t > 0.22) e.vx = lerp(e.vx, 0, Math.min(1, dt * 12)); }
      else if (e.ai === 'spear') { if (e.t > 0.06 && e.t < 0.2) box = [6, -30, 64, -14]; dur = 0.38; }
      else if (e.ai === 'melee') { if (e.t > 0.08 && e.t < 0.18) box = [4, -36, 44, -6]; dur = 0.3; }
      else dur = 0.25;
      if (box && !e.hitDone) { const b = boxOf(e.x, e.y, e.face, box); const pb = [p.x - 7, p.y - 38, p.x + 7, p.y]; if (overlap(b, pb)) { if (hurtPlayer(e.atk * (e.heavyAtk ? 1.8 : 1), e.face, e.heavyAtk ? 260 : 140, { e, heavy: e.heavyAtk })) e.hitDone = true; } }
      if (e.t > dur && !e.air) { e.st = 'recover'; e.t = 0; e.vx = 0; e.heavyAtk = false; }
      break;
    }
    case 'recover':
      e.vx = lerp(e.vx, 0, Math.min(1, dt * 10));
      if (e.t > (e.ai === 'archer' ? 0.9 : 0.55)) { e.st = 'chase'; e.cd = 0.5 + Math.random() * (e.ai === 'fast' ? 0.8 : 1.1); if (e.ai === 'fast') { e.vy = -150; e.air = true; e.vx = -e.face * 120; } }
      break;
    case 'hurt':
      e.vx = lerp(e.vx, 0, Math.min(1, dt * 6));
      if (e.t > (beast ? 0.3 : 0.32) && !e.air) { e.st = 'chase'; e.cd = Math.max(e.cd, 0.25); }
      break;
  }
  animGrunt(e, dt);
}
function animGrunt(e, dt) {
  if (e.kind === 'beast') {
    e.anim = e.air ? 'jump' : Math.abs(e.vx) > 10 ? 'run' : 'idle';
    e.frame = Math.floor(e.at * (e.anim === 'run' ? 12 : 8));
    return;
  }
  let anim = 'idle', frame = Math.floor(e.at * 6) % 4;
  if (e.st === 'ko') { anim = 'hurt'; frame = 2; }
  else if (e.st === 'flee' || e.st === 'leave') { anim = 'run'; frame = Math.floor(e.at * 16) % 12; }
  else if (e.st === 'hurt') { anim = 'hurt'; frame = Math.min(2, Math.floor(e.t * 10)); }
  else if (e.st === 'wind') { anim = e.ai === 'archer' ? 'idle' : 'attack'; frame = e.ai === 'archer' ? Math.floor(e.at * 6) % 4 : e.t < 0.15 ? 0 : 1; }
  else if (e.st === 'strike') { anim = e.ai === 'archer' ? 'idle' : 'attack'; frame = e.ai === 'archer' ? 0 : e.ai === 'spear' || e.ai === 'fast' ? 3 : Math.min(5, 2 + Math.floor(e.t * 18)); }
  else if (e.air) { anim = 'jump'; frame = e.vy < -60 ? 1 : e.vy < 60 ? 2 : 4; }
  else if (Math.abs(e.vx) > 12) { anim = 'run'; frame = Math.floor(e.at * 14) % 12; }
  e.anim = anim; e.frame = frame;
}

// ---- bosses
function spawnBoss(id, x) {
  const B = bossSpec(id), ch = G.map.ch;
  const e = { type: id, boss: true, spec: B, name: B.name, title: B.title, x, y: groundAt(x), vx: 0, vy: 0, face: -1, st: 'intro', t: 0, cd: 1.2, ch, kind: 'human',
    hp: Math.round(B.hp * 1.8), maxHp: Math.round(B.hp * 1.8), atk: B.atk * 1.15, spd: B.spd, flash: 0, at: 0, anim: 'run', frame: 0, mv: null, def: ch * 0.8, phase: 1, alpha: 1 };
  G.enemies.push(e); G.boss = e;
  return e;
}
function updBoss(e, dt) {
  const p = G.p, dx = p.x - e.x, adx = Math.abs(dx);
  e.t += dt; e.at += dt; e.stun = Math.max(0, (e.stun || 0) - dt);
  if (e.st === 'defeated' || e.st === 'kneel') { e.vx = lerp(e.vx, 0, Math.min(1, dt * 6)); animBoss(e); return; }
  if (e.st === 'leave') { e.vx = e.face * e.spd * 1.6; e.alpha = Math.max(0, 1 - e.t / 1.6); if (e.t > 1.6) e.gone = true; animBoss(e); return; }
  if (e.st === 'intro') { // walks in from the edge
    e.face = dx > 0 ? 1 : -1;
    if (e.t < 0.9) e.vx = e.face * 60; else { e.vx = 0; }
    if (e.t > 1.1 && !G.lock) { e.st = 'fight'; e.t = 0; }
    animBoss(e); return;
  }
  if (p.dead) { e.vx = 0; e.mv = null; animBoss(e); return; }
  if (e.phase === 1 && e.hp < e.maxHp * 0.5) {
    e.phase = 2; e.spd *= 1.15;
    if (e.spec.unmask) { const U = bossSpec(e.spec.unmask); e.spec = { ...U, music: e.spec.music }; e.name = U.name; e.title = U.title; puff(e.x, e.y - 20, '#c8d0c0', 16); }
    ev('bossPhase', { e });
  }
  if (e.stun > 0) { e.vx = lerp(e.vx, 0, Math.min(1, dt * 8)); animBoss(e); return; }
  if (!e.mv) {
    e.cd -= dt;
    e.face = dx > 0 ? 1 : -1;
    // drift to a comfortable distance
    const want = adx > 110 ? e.face : adx < 40 ? -e.face : 0;
    e.vx = lerp(e.vx, want * e.spd * 0.7, Math.min(1, dt * 6));
    e.ultCd = (e.ultCd ?? 3.5) - dt;
    if (e.cd <= 0 && e.spec.ults && e.ultCd <= 0 && Math.random() < 0.7) {
      const pool = e.spec.ults.filter((u) => !u.phase2 || e.phase === 2), u = pool[Math.floor(Math.random() * pool.length)];
      e.ultCd = (e.phase === 2 ? 5 : 7.5) + Math.random() * 2.5;
      startUlt(e, u); animBoss(e); return;
    }
    if (e.cd <= 0) {
      const moves = e.spec.moves, pick = moves[Math.floor(Math.random() * moves.length)];
      const mv = pick === 'summon' && G.enemies.filter((o) => !o.boss && !o.dead).length >= 2 ? 'slash' : pick === 'swords' && e.phase < 2 ? 'qi' : pick;
      e.mv = { name: mv, t: 0, ph: 'go', n: 0 };
      const nm = e.spec.mvNames && e.spec.mvNames[mv];
      if (nm) { e.mv.title = Array.isArray(nm) ? nm[Math.floor(Math.random() * nm.length)] : nm; ev('move', { boss: true, name: e.mv.title, e }); }
    }
  } else MOVES[e.mv.name](e, dt, e.mv, p, dx, adx);
  animBoss(e);
}
const strikeBox = (e, box, mult = 1, kb = 160, o = {}) => {
  const p = G.p, b = boxOf(e.x, e.y, e.face, box), pb = [p.x - 7, p.y - 38, p.x + 7, p.y];
  if (overlap(b, pb)) return hurtPlayer(e.atk * mult, e.face, kb, { e, unblock: o.unblock, heavy: o.heavy });
  return false;
};
const endMove = (e, cd = 0.9) => { e.mv = null; e.cd = (cd + Math.random() * 0.5) * (e.phase === 2 ? 0.7 : 1); e.vx = 0; };
const MOVES = {
  ult(e, dt, m, p) {
    m.t += dt;
    if (m.ph === 'tele') { e.vx = 0; e.raise = true; if (m.t > (m.u.tele || 1.0)) { m.ph = 'hit'; m.t = 0; } }
    else if (m.ph === 'hit') { e.raise = false; if (ULT[m.u.type](e, dt, m, p, m.u)) { m.ph = 'rec'; m.t = 0; e.vx = 0; } }
    else if (m.t > 0.6) { endMove(e, 1.0); G.ultT = 0; }
  },
  slash(e, dt, m, p, dx, adx) {
    m.t += dt;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; e.vx = e.face * e.spd * 1.2; if (adx < 44 || m.t > 1.3) { m.ph = 'wind'; m.t = 0; e.vx = 0; } }
    else if (m.ph === 'wind') { if (m.t > (m.n ? 0.18 : 0.38)) { m.ph = 'hit'; m.t = 0; m.done = false; sfx.swing(0.8); e.vx = e.face * 60; } }
    else if (m.ph === 'hit') { if (m.t > 0.05 && m.t < 0.16 && !m.done) m.done = strikeBox(e, [2, -38, 50, -4]); e.vx = lerp(e.vx, 0, Math.min(1, dt * 8)); if (m.t > 0.3) { m.n++; if (m.n < (e.phase === 2 ? 3 : 2) && adx < 70) { m.ph = 'wind'; m.t = 0; e.face = dx > 0 ? 1 : -1; } else { m.ph = 'rec'; m.t = 0; } } }
    else if (m.t > 0.5) endMove(e);
  },
  dash(e, dt, m, p, dx) {
    m.t += dt;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; }
    else if (m.ph === 'wind') { e.vx = 0; if (m.t > 0.5) { m.ph = 'hit'; m.t = 0; m.done = false; sfx.dash(); } }
    else if (m.ph === 'hit') {
      e.vx = e.face * 380; if (m.t % 0.03 < dt) G.fx.push({ k: 'ghost', who: e, x: e.x, y: e.y, face: e.face, anim: 'attack', frame: 3, t: 0, life: 0.25 });
      if (!m.done) m.done = strikeBox(e, [-10, -36, 30, -4], 1.2, 220);
      if (m.t > 0.5 || (e.face > 0 ? e.x > G.arena.x1 - 30 : e.x < G.arena.x0 + 30)) { m.ph = 'rec'; m.t = 0; e.vx = 0; }
    } else if (m.t > 0.55) endMove(e);
  },
  leap(e, dt, m, p, dx) {
    m.t += dt;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; e.vx = 0; }
    else if (m.ph === 'wind') { if (m.t > 0.32) { m.ph = 'air'; m.t = 0; e.vy = -400; e.air = true; e.vx = clamp((p.x - e.x) / 0.82, -300, 300); sfx.jump(); } }
    else if (m.ph === 'air') { if (!e.air && m.t > 0.1) { m.ph = 'rec'; m.t = 0; e.vx = 0; G.shake = 5; sfx.thud(); puff(e.x, e.y, '#b8a890', 14); for (const d of [-1, 1]) G.projs.push({ kind: 'shock', style: e.spec.styles && e.spec.styles.shock, owner: 'e', x: e.x + d * 12, y: e.y - 4, vx: d * 210, vy: 0, dmg: e.atk * 0.8, life: 1.1, ground: true }); strikeBox(e, [-28, -30, 28, 0], 1.1); } }
    else if (m.t > 0.6) endMove(e, 1.1);
  },
  summon(e, dt, m) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { m.ph = 'wind'; m.t = 0; sfx.gong(); }
    else if (m.ph === 'wind' && m.t > 0.7) {
      const type = e.spec.summon || 'bandit';
      for (const sx of [G.arena.x0 + 20, G.arena.x1 - 20]) { const a = makeEnemy(type, sx, e.ch); a.alert = true; a.summoned = true; a.hp = Math.round(a.hp * 0.7); G.enemies.push(a); puff(sx, groundAt(sx)); }
      m.ph = 'rec'; m.t = 0;
    } else if (m.ph === 'rec' && m.t > 0.4) endMove(e, 1.6);
  },
  teleport(e, dt, m, p) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { m.ph = 'out'; m.t = 0; puff(e.x, e.y, '#4a4a5a', 12); sfx.poof(); }
    else if (m.ph === 'out') { e.alpha = 1 - m.t / 0.25; e.invis = m.t > 0.15; if (m.t > 0.55) { e.x = clamp(p.x - p.face * 52, G.arena.x0 + 20, G.arena.x1 - 20); e.y = groundAt(e.x); e.face = p.x > e.x ? 1 : -1; m.ph = 'in'; m.t = 0; puff(e.x, e.y, '#4a4a5a', 10); sfx.poof(); } }
    else if (m.ph === 'in') { e.alpha = Math.min(1, m.t / 0.12); e.invis = false; if (m.t > 0.22) { m.ph = 'hit'; m.t = 0; m.done = false; sfx.swing(0.7); } }
    else if (m.ph === 'hit') { e.alpha = 1; if (!m.done && m.t > 0.04 && m.t < 0.16) m.done = strikeBox(e, [2, -38, 50, -4], 1.1); if (m.t > 0.3) { m.ph = 'rec'; m.t = 0; } }
    else if (m.t > 0.5) endMove(e);
  },
  darts(e, dt, m, p, dx) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; }
    else if (m.ph === 'wind' && m.t > 0.4) {
      const n = e.phase === 2 ? 5 : 3, ang0 = Math.atan2((p.y - 20) - (e.y - 26), p.x - e.x);
      for (let i = 0; i < n; i++) { const a = ang0 + (i - (n - 1) / 2) * 0.13; G.projs.push({ kind: 'dart', owner: 'e', x: e.x + e.face * 12, y: e.y - 26, vx: Math.cos(a) * 250, vy: Math.sin(a) * 250, dmg: e.atk * 0.6, life: 1.6, cuttable: true, col: e.spec.dartCol || '#e0e8ff', style: e.spec.styles && e.spec.styles.darts, bind: e.spec.bindDarts, ang: a }); }
      sfx.arrow(); m.ph = 'rec'; m.t = 0;
    } else if (m.ph === 'rec' && m.t > 0.45) endMove(e);
  },
  cloud(e, dt, m, p) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { m.ph = 'wind'; m.t = 0; }
    else if (m.ph === 'wind' && m.t > 0.35) { G.projs.push({ kind: 'flask', owner: 'e', x: e.x, y: e.y - 30, vx: clamp((p.x - e.x) / 0.7, -260, 260), vy: -240, g: 690, dmg: 0, life: 3 }); m.ph = 'rec'; m.t = 0; }
    else if (m.ph === 'rec' && m.t > 0.5) endMove(e, 1.2);
  },
  thrust(e, dt, m, p, dx, adx) {
    m.t += dt;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; e.vx = e.face * e.spd; if (adx < 70 || m.t > 1.2) { m.ph = 'wind'; m.t = 0; e.vx = 0; } }
    else if (m.ph === 'wind') { if (m.t > 0.38) { m.ph = 'hit'; m.t = 0; m.done = false; sfx.swing(1.2); e.vx = e.face * 140; } }
    else if (m.ph === 'hit') { e.vx = lerp(e.vx, 0, Math.min(1, dt * 6)); if (!m.done && m.t < 0.2) m.done = strikeBox(e, [6, -30, 80, -14], 1.1, 200); if (m.t > 0.32) { m.n++; if (m.n < (e.phase === 2 ? 2 : 1)) { m.ph = 'wind'; m.t = 0.15; e.face = dx > 0 ? 1 : -1; } else { m.ph = 'rec'; m.t = 0; } } }
    else if (m.t > 0.5) endMove(e);
  },
  spin(e, dt, m, p, dx) {
    m.t += dt;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; e.vx = 0; }
    else if (m.ph === 'wind') { if (m.t > 0.35) { m.ph = 'hit'; m.t = 0; m.k = -1; } }
    else if (m.ph === 'hit') { e.vx = (p.x > e.x ? 1 : -1) * e.spd * 1.5; if (Math.floor(m.t / 0.2) !== m.k) { m.k = Math.floor(m.t / 0.2); sfx.swing(1.2); } if (m.t % 0.2 < dt * 1.5) strikeBox(e, [-40, -42, 40, 0], 0.7, 150); if (m.t > 1.0) { m.ph = 'rec'; m.t = 0; e.vx = 0; } }
    else if (m.t > 0.7) endMove(e, 1.1);
  },
  fire(e, dt, m, p, dx) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; }
    else if (m.ph === 'wind' && m.t > 0.5) { G.projs.push({ kind: 'fire', style: e.spec.styles && e.spec.styles.fire, owner: 'e', x: e.x + e.face * 16, y: groundAt(e.x) - 12, vx: e.face * 175, vy: 0, dmg: e.atk * 0.9, life: 2.4, ground: true }); sfx.fire(); m.n++; if (e.phase === 2 && m.n < 2) m.t = 0.15; else { m.ph = 'rec'; m.t = 0; } }
    else if (m.ph === 'rec' && m.t > 0.5) endMove(e);
  },
  qi(e, dt, m, p, dx) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { e.face = dx > 0 ? 1 : -1; m.ph = 'wind'; m.t = 0; }
    else if (m.ph === 'wind' && m.t > 0.45) {
      const n = e.phase === 2 ? 3 : 1, a0 = Math.atan2((p.y - 22) - (e.y - 24), p.x - e.x);
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.2; G.projs.push({ kind: 'bqi', owner: 'e', x: e.x + e.face * 14, y: e.y - 24, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, ang: a, dmg: e.atk, life: 1.6, r: 12, style: (e.spec.styles && e.spec.styles.qi) || e.spec.qiStyle, glyphs: e.spec.glyphs, bind: e.spec.bindQi, seed: Math.random() * 99, q: e.spec.qi || { mid: '#b040ff', light: '#e8c8ff', outer: '#6020c0', dark: '#2a0a4a' } }); }
      sfx.qi(); m.ph = 'rec'; m.t = 0;
    } else if (m.ph === 'rec' && m.t > 0.5) endMove(e);
  },
  swords(e, dt, m, p) {
    m.t += dt; e.vx = 0;
    if (m.ph === 'go') { m.ph = 'wind'; m.t = 0; sfx.gong(); }
    else if (m.ph === 'wind' && m.t > 0.5) {
      for (let i = -2; i <= 2; i++) { const x = clamp(p.x + i * 46 + (Math.random() - 0.5) * 10, G.arena.x0 + 10, G.arena.x1 - 10); G.projs.push({ kind: 'warn', owner: 'e', x, y: groundAt(x), life: 0.7 + Math.abs(i) * 0.08, style: e.spec.styles && e.spec.styles.swords, then: { kind: 'fsword', owner: 'e', x, y: groundAt(x) - 150, vx: 0, vy: 520, dmg: e.atk * 0.9, life: 1, gy: groundAt(x), style: e.spec.styles && e.spec.styles.swords, seed: Math.random() * 99 } }); }
      m.ph = 'rec'; m.t = 0;
    } else if (m.ph === 'rec' && m.t > 1.0) endMove(e, 1.0);
  },
};

// ---- ultimates (大招): a telegraph (the boss glows, the move's card appears with how to answer it, markers on the
// ground), then the move, then a breath. u: { type, name, canon (a sourced name: calligraphy card), tag ('reflect' |
// 'dodge' | 'guard'), style, col, ... } — see chars.js
export const ULT_TAG = { reflect: '可反彈', dodge: '不可招架・閃避', guard: '可招架', jump: '不可招架・躍起' };
export function startUlt(e, u) {
  const p = G.p;
  e.face = p.x > e.x ? 1 : -1; e.vx = 0;
  e.mv = { name: 'ult', u, t: 0, ph: 'tele', n: 0, k: 0, tt: 0 };
  const tele = u.tele || 1.0, A2 = G.arena, gy = groundAt(e.x);
  G.ultT = tele + (u.dur || 1.6); G.ultCol = u.col || (e.spec.qi && e.spec.qi.mid) || '#ff4040';
  ev('move', { boss: true, name: u.name, e, tag: u.tag, plain: !u.canon, ult: true });
  sfx.gong();
  // the ground markers of the telegraph
  if (u.type === 'beam') G.projs.push({ kind: 'tline', owner: 'e', vx: 0, vy: 0, x0: A2.x0, x1: A2.x1, y: gy - (u.high ? 30 : 10), life: tele, col: G.ultCol });
  if (u.type === 'nova') G.projs.push({ kind: 'circle', owner: 'e', vx: 0, vy: 0, x: e.x, y: gy, r: u.r || 150, life: tele, col: G.ultCol });
  if (u.type === 'quake') G.projs.push({ kind: 'mark', owner: 'e', vx: 0, vy: 0, x0: A2.x0, x1: A2.x1, y: gy, life: tele, col: G.ultCol, cracks: true });
  if (u.type === 'rush') G.projs.push({ kind: 'mark', owner: 'e', vx: 0, vy: 0, x0: A2.x0, x1: A2.x1, y: gy, life: tele, col: G.ultCol });
}
function ultShot(e, u, x, y, a, sp, o = {}) {
  G.projs.push({ kind: 'bqi', owner: 'e', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, ang: a, dmg: e.atk * (o.mult || 0.8), life: 2.4, r: 12, seed: Math.random() * 99,
    style: u.style, glyphs: e.spec.glyphs, q: e.spec.qi || { mid: '#b040ff', light: '#e8c8ff', outer: '#6020c0', dark: '#2a0a4a' }, bind: u.bind, big: o.big || 0, reflectOnly: o.reflectOnly, noBlock: o.noBlock });
}
const ULT = {
  rain(e, dt, m, p, u) { // waves of things falling over the whole arena, one always on the hero
    m.tt -= dt;
    if (m.tt <= 0 && m.k < (u.waves || 3)) {
      m.tt = u.gap || 0.5; m.k++;
      const A2 = G.arena, n = u.n || 6;
      for (let i = 0; i < n; i++) {
        const x = i === 0 ? clamp(p.x + (Math.random() - 0.5) * 10, A2.x0 + 10, A2.x1 - 10) : A2.x0 + 14 + Math.random() * (A2.x1 - A2.x0 - 28);
        G.projs.push({ kind: 'warn', owner: 'e', x, y: groundAt(x), life: 0.6 + Math.random() * 0.2, style: u.style, then: { kind: 'fsword', owner: 'e', x, y: groundAt(x) - 160, vx: 0, vy: 560, dmg: e.atk * 0.8, life: 1, gy: groundAt(x), style: u.style, seed: Math.random() * 99 } });
      }
      sfx.arrow();
    }
    return m.k >= (u.waves || 3) && m.tt <= 0;
  },
  barrage(e, dt, m, p, u) { // volleys of projectiles fanned at the hero
    m.tt -= dt;
    if (m.tt <= 0 && m.k < (u.volleys || 3)) {
      m.tt = u.gap || 0.4; m.k++;
      const n = u.n || 5, a0 = Math.atan2((p.y - 22) - (e.y - 26), p.x - e.x);
      for (let i = 0; i < n; i++) ultShot(e, u, e.x + e.face * 14, e.y - 26, a0 + (i - (n - 1) / 2) * (u.spread || 0.16), u.speed || 240);
      if (u.style === 'thread' || u.bind) G.projs.slice(-n).forEach((q) => { q.kind = 'dart'; q.col = '#7aff9a'; q.style = 'thread'; q.cuttable = false; });
      sfx.qi();
    }
    return m.k >= (u.volleys || 3) && m.tt <= 0;
  },
  giant(e, dt, m, p, u) { // one huge slow blow: only a perfect parry turns it back (or dodge through it)
    if (!m.k) { m.k = 1; m.tt = 0.9; const a = Math.atan2((p.y - 24) - (e.y - 28), p.x - e.x); for (let i = 0; i < (u.n || 1); i++) ultShot(e, u, e.x + e.face * 18, e.y - 28 + i * 0, a + (i - ((u.n || 1) - 1) / 2) * 0.35, u.speed || 150, { big: 14, mult: 1.8, reflectOnly: true }); G.shake = 4; sfx.qi(); }
    m.tt -= dt; return m.tt <= 0;
  },
  beam(e, dt, m, p, u) { // a beam across the arena: jump over it or dodge through it
    if (!m.k) { m.k = 1; m.tt = 0.6; const gy = groundAt(e.x); G.projs.push({ kind: 'beam', owner: 'e', vx: 0, vy: 0, x0: G.arena.x0, x1: G.arena.x1, y: gy - (u.high ? 30 : 10), h: u.h || 16, life: 0.5, dmg: e.atk * 1.6, col: G.ultCol, style: u.style }); G.shake = 7; G.flash = 0.5; sfx.thud(); }
    m.tt -= dt; return m.tt <= 0;
  },
  nova(e, dt, m, p, u) { // a wall of force spreading both ways: dodge through it as it passes
    if (!m.k) { m.k = 1; m.tt = 0.9; G.projs.push({ kind: 'ring', owner: 'e', vx: 0, vy: 0, x: e.x, y: groundAt(e.x), r: 8, vr: u.vr || 220, rmax: u.r || 150, h: 52, life: 2, dmg: e.atk * 1.4, col: G.ultCol, style: u.style }); G.shake = 6; sfx.thud(); }
    m.tt -= dt; return m.tt <= 0;
  },
  quake(e, dt, m, p, u) { // rows of ground waves; jump them (倒行沌波: from the arena's edges inward)
    m.tt -= dt;
    if (m.tt <= 0 && m.k < (u.waves || 3)) {
      m.tt = u.gap || 0.45; m.k++;
      const A2 = G.arena;
      const pairs = u.inward ? [[A2.x0 + 12, 1], [A2.x1 - 12, -1]] : [[e.x - 12, -1], [e.x + 12, 1]];
      for (const [x, d] of pairs) G.projs.push({ kind: 'shock', owner: 'e', x, y: groundAt(x) - 4, vx: d * (u.speed || 230), vy: 0, dmg: e.atk * 0.9, life: 2.6, ground: true, noBlock: true, tall: true, style: u.style });
      G.shake = 5; sfx.thud();
    }
    return m.k >= (u.waves || 3) && m.tt <= 0;
  },
  rush(e, dt, m, p, u) { // dashes from edge to edge across the arena; guard it, or parry it to break the move
    const A2 = G.arena;
    if (m.sub === undefined) { m.sub = 'set'; m.k = 0; }
    if (m.sub === 'set') { const left = p.x > (A2.x0 + A2.x1) / 2; e.x = left ? A2.x0 + 16 : A2.x1 - 16; e.y = groundAt(e.x); e.face = left ? 1 : -1; e.alpha = 1; puff(e.x, e.y, '#c8c0d0', 8); m.sub = 'aim'; m.tt = 0.3; m.done = false; sfx.poof(); }
    else if (m.sub === 'aim') { e.vx = 0; m.tt -= dt; if (m.tt <= 0) { m.sub = 'go'; sfx.dash(); } }
    else if (m.sub === 'go') {
      e.vx = e.face * (u.speed || 520);
      if (m.t % 0.03 < dt) G.fx.push({ k: 'ghost', who: e, x: e.x, y: e.y, face: e.face, anim: 'attack', frame: 3, t: 0, life: 0.3 });
      if (!m.done) m.done = strikeBox(e, [-10, -38, 34, -2], 1.2, 220);
      if (e.face > 0 ? e.x > A2.x1 - 18 : e.x < A2.x0 + 18) { e.vx = 0; m.k++; m.sub = m.k >= (u.n || 3) ? 'end' : 'set'; }
    }
    return m.sub === 'end';
  },
  legion(e, dt, m, p, u) { // 重兵出境: soldiers march in from both edges
    if (!m.k) { m.k = 1; m.tt = 0.8; const A2 = G.arena; for (const sx of [A2.x0 + 14, A2.x0 + 40, A2.x1 - 14, A2.x1 - 40]) { const a = makeEnemy(u.summon || 'spear', sx, e.ch); a.alert = true; a.summoned = true; a.hp = Math.round(a.hp * 0.55); G.enemies.push(a); puff(sx, groundAt(sx)); } sfx.drum(); }
    m.tt -= dt; return m.tt <= 0;
  },
};
function animBoss(e) {
  const m = e.mv;
  let anim = 'idle', frame = Math.floor(e.at * 6) % 4;
  if (e.st === 'defeated') { anim = 'idle'; frame = e.cutFrame ?? 0; }
  else if (e.st === 'kneel') { anim = 'crouch'; frame = 2; }
  else if (e.st === 'leave' || e.st === 'intro' && Math.abs(e.vx) > 5) { anim = 'run'; frame = Math.floor(e.at * 14) % 12; }
  else if (e.stun > 0) { anim = 'hurt'; frame = 0; }
  else if (m) {
    const n = m.name;
    if (n === 'ult') { if (m.ph === 'tele') { anim = 'idle'; frame = Math.floor(e.at * 6) % 4; e.raise = true; } else if (m.u.type === 'rush' && m.sub === 'go') { anim = 'attack'; frame = 3; } else { anim = 'attack'; frame = Math.min(5, 2 + Math.floor(m.t * 12)); e.raise = false; } e.anim = anim; e.frame = frame; return; }
    if (m.ph === 'wind') { anim = n === 'leap' || n === 'dash' ? 'crouch' : n === 'summon' || n === 'swords' || n === 'qi' ? 'idle' : 'attack'; frame = anim === 'crouch' ? 1 : anim === 'attack' ? (m.t < 0.15 ? 0 : 1) : Math.floor(e.at * 6) % 4; e.raise = n === 'summon' || n === 'swords' || n === 'qi'; }
    else if (m.ph === 'hit') { e.raise = false; anim = 'attack'; frame = n === 'thrust' || n === 'dash' ? 3 : n === 'spin' ? 2 + (Math.floor(m.t * 14) % 2) : Math.min(5, 2 + Math.floor(m.t * 16)); if (n === 'spin') e.face = Math.floor(m.t * 7) % 2 ? 1 : -1; }
    else if (m.ph === 'air') { anim = n === 'leap' && e.vy > 0 ? 'jatk' : 'jump'; frame = anim === 'jatk' ? 4 : e.vy < -100 ? 1 : 2; }
    else if (m.ph === 'go' && Math.abs(e.vx) > 10) { anim = 'run'; frame = Math.floor(e.at * 14) % 12; e.raise = false; }
    else { e.raise = false; }
  } else if (Math.abs(e.vx) > 15) { anim = 'run'; frame = Math.floor(e.at * 14) % 12; e.raise = false; }
  else e.raise = false;
  e.anim = anim; e.frame = frame;
}
function bossDown(e) {
  e.hp = 0; e.mv = null; e.invis = false; e.alpha = 1; e.vx = 0;
  const B = e.spec;
  e.st = B.fate === 'cut' ? 'defeated' : 'kneel'; e.t = 0;
  e.face = G.p.x > e.x ? 1 : -1; e.cutFrame = 0;
  G.hitstop = 0.3; G.slow = 0.3; G.slowT = 0.9; G.flash = 1;
  for (const o of G.enemies) if (!o.boss && !o.dead) { o.dead = true; o.st = 'flee'; o.face = o.x > e.x ? 1 : -1; o.t = 0; }
  G.projs = G.projs.filter((q) => q.owner !== 'e'); G.ultT = 0;
  gainExp(B.exp);
  if (B.gold) { S.gold += B.gold; toast('獲得 ' + B.gold + ' 兩銀子'); }
  sfx.slash();
  ev('bossDown', { e });
}

// ---- projectiles
// an enemy projectile reaches the hero: a perfect parry sends a reflectable one back (反彈); a guard stops a blockable
// one; reflect-only ones (q.reflectOnly) pass through a plain guard; q.noBlock ones ignore the guard (dodge them)
const REFLECTABLE = { dart: 1, bqi: 1, arrow: 1, fsword: 1, flask: 1 };
function projHitsPlayer(q) {
  const p = G.p, dir = Math.sign(q.vx) || (p.x > q.x ? 1 : -1);
  const facing = p.st === 'guard' && (q.kind === 'fsword' || p.face === -dir);
  if (facing && !q.noBlock && REFLECTABLE[q.kind] && parryNow() && p.inv <= 0.26) { reflect(q); return; }
  if (facing && !q.noBlock && !q.reflectOnly && q.kind !== 'cloud') {
    const r = hurtPlayer(q.dmg, dir, 100, { heavy: !!q.big });
    if (r && q.kind !== 'shock' && q.kind !== 'fire') q.dead = true;
    return;
  }
  if (hurtPlayer(q.dmg, dir, q.big ? 220 : 140, { unblock: true })) { if (q.bind) { p.bindT = 1.4; ev('bound'); } if (q.kind !== 'shock' && q.kind !== 'fire') q.dead = true; }
}
export function reflect(q) {
  const p = G.p, tgt = G.boss && !G.boss.dead && G.boss.st !== 'defeated' ? G.boss : G.enemies.filter((e) => !e.dead).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  const tx = tgt ? tgt.x : p.x + p.face * 200, ty = tgt ? tgt.y - 24 : q.y, sp = q.big ? 260 : 360, a = Math.atan2(ty - q.y, tx - q.x);
  if (q.kind === 'fsword' || q.kind === 'flask') q.kind = 'dart';
  q.owner = 'p'; q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp; q.ang = a; q.g = 0; q.ground = false; q.bind = false;
  q.hitList = new Set(); q.r = q.big ? 18 : 10; q.dmg = Math.max(q.dmg * 1.6, atk() * (q.big ? 3 : 1.5)); q.life = 1.6; q.reflected = true; q.t = 0;
  p.inv = Math.max(p.inv, 0.3); p.counterT = 0.6; G.slow = 0.25; G.slowT = 0.22; G.shake = Math.max(G.shake, 2);
  spark(q.x, q.y, '#ffffff', 12, p.face); sfx.clang(); ev('reflect', { q });
}
function updProjs(dt) {
  const p = G.p;
  const add = [];
  for (const q of G.projs) {
    q.t = (q.t || 0) + dt; q.life -= dt;
    if (q.kind === 'warn') { if (q.life <= 0) { add.push({ ...q.then }); q.dead = true; } continue; }
    if (q.g) q.vy += q.g * dt;
    q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.ground) q.y = groundAt(q.x) - (q.kind === 'fire' ? 12 : 4);
    if (q.kind === 'fsword' && q.y >= q.gy - 6) { q.dead = true; puff(q.x, q.gy, q.style === 'ice' || q.style === 'plum' ? '#e8f4ff' : q.style === 'blades' ? '#e0d8c0' : '#c8a8ff', 6); G.shake = Math.max(G.shake, 1.5); }
    if (q.kind === 'flask' && q.y >= groundAt(q.x) - 2) { q.dead = true; add.push({ kind: 'cloud', owner: 'e', x: q.x, y: groundAt(q.x), vx: 0, vy: 0, life: 3.2, tick: 0, dmg: 6 + G.map.ch }); sfx.poof(); }
    if (q.kind === 'arrow' && q.y >= groundAt(q.x)) q.dead = true;
    if (q.life <= 0) q.dead = true;
    if (q.dead) continue;
    if (q.owner === 'p') {
      for (const e of G.enemies) {
        if (e.dead || e.invis || e.st === 'defeated' || e.st === 'kneel' || e.st === 'leave' || q.hitList.has(e)) continue;
        const hb = hurtBox(e);
        if (q.x + q.r > hb[0] && q.x - q.r < hb[2] && q.y + q.r > hb[1] && q.y - q.r < hb[3]) { q.hitList.add(e); damageEnemy(e, q.dmg, Math.sign(q.vx) || 1, q.reflected ? 200 : 120, !!q.reflected); if (q.reflected && !q.big) q.dead = true; }
      }
    } else {
      const pb = [p.x - 7, p.y - 38, p.x + 7, p.y];
      if (q.kind === 'cloud') { q.tick -= dt; if (q.tick <= 0 && Math.abs(p.x - q.x) < 30 && p.y > q.y - 40) { q.tick = 0.5; hurtPlayer(q.dmg, 0, 0); } continue; }
      if (q.kind === 'tline' || q.kind === 'circle' || q.kind === 'mark') continue;   // telegraph markers
      if (q.kind === 'beam') { // a beam across the arena at one height: jump over it or dodge through it
        if (!q.hitDone && q.t > 0.05 && p.y > q.y - q.h / 2 && p.y - 38 < q.y + q.h / 2 && p.x > q.x0 && p.x < q.x1) { if (hurtPlayer(q.dmg, p.x > G.boss?.x ? 1 : -1, 220, { unblock: true })) q.hitDone = true; }
        continue;
      }
      if (q.kind === 'ring') { // a wall of force spreading both ways from the boss
        q.r = Math.min(q.rmax, q.r + q.vr * dt); if (q.r >= q.rmax) q.dead = true;
        const d = Math.abs(p.x - q.x);
        if (!q.hitDone && Math.abs(d - q.r) < 9 && p.y > q.y - q.h) { if (hurtPlayer(q.dmg, p.x > q.x ? 1 : -1, 240, { unblock: true })) q.hitDone = true; }
        continue;
      }
      const r = (q.big || 0) + (q.kind === 'fire' ? 10 : q.kind === 'bqi' ? 10 : q.kind === 'shock' ? 7 : q.kind === 'fsword' ? 5 : 3);
      if (q.x + r > pb[0] && q.x - r < pb[2] && q.y + r > pb[1] && q.y - r < pb[3]) projHitsPlayer(q);
    }
  }
  G.projs = G.projs.filter((q) => !q.dead).concat(add);
}

// ---- pickups, fx, texts
function updPickups(dt) {
  const p = G.p;
  for (const k of G.pickups) {
    k.t += dt;
    if (k.kind !== 'quest') { k.vy += 700 * dt; k.x += k.vx * dt; k.y += k.vy * dt; const gy = groundAt(k.x) - 3; if (k.y > gy) { k.y = gy; k.vy = -k.vy * 0.35; k.vx *= 0.6; } }
    const d = Math.hypot(p.x - k.x, p.y - 18 - k.y);
    if (k.kind === 'gold' && k.t > 0.35 && d < 60) { k.x = lerp(k.x, p.x, Math.min(1, dt * 10)); k.y = lerp(k.y, p.y - 18, Math.min(1, dt * 10)); }
    if (d < 18 && k.t > 0.3) {
      k.got = true;
      if (k.kind === 'gold') { S.gold += k.v; sfx.coin(); }
      if (k.kind === 'item') { S.items[k.id] = (S.items[k.id] || 0) + 1; toast('撿到 金創藥'); sfx.coin(); }
      if (k.kind === 'quest') { S.flags[k.key] = true; ev('questItem', { id: k.id }); sfx.select(); }
    }
  }
  G.pickups = G.pickups.filter((k) => !k.got && (k.kind === 'quest' || k.t < 30));
}
function updFx(dt) {
  for (const f of G.fx) {
    f.t += dt;
    if (f.k === 'spark' || f.k === 'puff' || f.k === 'drop') { f.vy += (f.k === 'puff' ? -20 : 500) * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === 'drop' && f.y > groundAt(f.x)) { f.y = groundAt(f.x); f.vx = 0; f.vy = 0; } }
  }
  G.fx = G.fx.filter((f) => f.t < (f.life ?? 1));
  for (const t of G.texts) { t.t += dt; t.y -= dt * 22; }
  G.texts = G.texts.filter((t) => t.t < 0.9);
  for (const t of G.toasts) t.t += dt;
  G.toasts = G.toasts.filter((t) => t.t < t.dur);
}

// ---- arenas and exits
function checkArena() {
  if (G.arena) {
    // fight on until the boss falls (and his men run)
    if (G.boss && (G.boss.st === 'defeated' || G.boss.st === 'kneel' || G.boss.gone) && G.arena.over) {
      G.arena = null;
    }
    return;
  }
  for (const A2 of [G.map.arena, G.map.arena2]) {
    if (!A2 || S.flags[A2.flag] || A2.event) continue;
    if (A2 === G.map.arena2 && G.map.arena && !S.flags[G.map.arena.flag]) continue;
    if (A2.need && !S.flags[A2.need]) continue;
    if (G.p.x > A2.trigger) { startArena(A2); return; }
  }
}
export function startArena(A2) {
  G.arena = { ...A2, over: false };
  const bx = Math.min(A2.x1 - 50, G.p.x + 200);
  const b = spawnBoss(A2.boss, bx);
  b.x = A2.x1 - 30; b.face = -1;
  for (const [t, x] of A2.adds || []) { const e = makeEnemy(t, x, G.map.ch); e.alert = true; G.enemies.push(e); }
  ev('arena', { boss: b });
}
export function endArena() { if (G.arena) G.arena.over = true; G.arena = null; }
function tryExit(side) {
  const M = G.map, to = M[side];
  if (!to) return;
  if (side === 'right' && !arenaDone(M)) { if (!G.exitWarned || G.time - G.exitWarned > 3) { G.exitWarned = G.time; ev('blocked'); } return; }
  ev('travel', { to, entry: side === 'right' ? 'left' : 'right' });
}

// ---- interaction: the nearest person, door or sign
function findPrompt() {
  const p = G.p;
  let best = null, bd = 30;
  for (const n of G.npcs) { if (n.hidden) continue; const d = Math.abs(n.x - p.x); if (d < bd) { bd = d; best = { kind: 'npc', ref: n, label: '交談' }; } }
  for (const b of G.map.props || []) {
    if (b.t !== 'house' || !b.use || b.doorX == null) continue;
    const dx = Math.abs(b.x + b.doorX - p.x); if (dx < 18 && dx < bd) { bd = dx; best = { kind: 'door', ref: b, label: b.use === 'inn' ? '投宿' : b.use === 'smith' ? '打鐵' : b.use === 'dojo' ? '拜師' : '入店' }; }
  }
  G.prompt = p.ground && p.st === 'normal' ? best : null;
}

// ---- one step
export function step(dt) {
  G.time += dt; S.time += dt; G.ultT = Math.max(0, (G.ultT || 0) - dt);
  if (G.hitstop > 0) { G.hitstop -= dt; return; }
  if (G.slowT > 0) { G.slowT -= dt; if (G.slowT <= 0) G.slow = 1; }
  const sdt = dt * G.slow;
  G.combatT = Math.max(0, G.combatT - sdt);
  updatePlayer(G.p, sdt);
  updEnemies(sdt);
  updProjs(sdt);
  updPickups(sdt);
  updFx(sdt);
  for (const n of G.npcs) { n.t += sdt; if (n.wander) { n.x = n.home + Math.sin(n.t * 0.3) * n.wander; } }
  checkArena();
  findPrompt();
  G.shake = Math.max(0, G.shake - dt * 12); G.flash = Math.max(0, G.flash - dt * 3);
  // camera
  const lo = G.arena ? G.arena.x0 : 0, hi = G.arena ? Math.max(G.arena.x0, G.arena.x1 - VW) : G.map.w - VW;
  const tgt = clamp(G.p.x - VW / 2 + G.p.face * 28, lo, Math.max(lo, hi));
  G.camT = tgt; G.cam = lerp(G.cam, tgt, Math.min(1, dt * 5));
  if (G.arena) G.cam = clamp(G.cam, lo, Math.max(lo, hi));
}
export { TOWNS, BOSSES };
