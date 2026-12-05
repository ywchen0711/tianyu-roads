// 天宇江湖路 Tianyu Roads — boot, the frame loop, the story's events and the hooks for scripted tests (window.__jh).
import { VW, VH, canvas, clamp } from './util.js';
// the classical font is drawn on a canvas, so ask for both weights up front (the canvas redraws every frame once they arrive)
if (document.fonts) for (const w of [400, 700]) document.fonts.load(`${w} 16px JianghuMing`, '天宇江湖路').catch(() => {});
import { held, hit, pollPad, bindPointer, endFrame, simHold, simPress, touch } from './input.js';
import * as AU from './audio.js';
import { loadArt } from './art.js';
import { G, S, setSave, newSave, loadMap, step, persist, loadSaved, toast, startArena, endArena, makeEnemy, maxHp, maxQi, popText, damageEnemy, gainExp, SAVE_KEY, spawnQuestItems, startUlt } from './game.js';
import { renderWorld, headCut, charOf, drawHuman } from './render.js';
import { GRUNTS, NPC_CHARS, bossSpec } from './chars.js';
import { MAPS, THEMES } from './world.js';
import { HEROES } from './cast.js';
import { BOSSES } from './chars.js';
import { npcTalk, onBossDown, prologue, ending, TECHS, techName, onBlocked, QUESTS, questProgress, unmaskLine } from './story.js';
import { UI, advance, bindView, resize, blit, overlayInput, drawOverlays, runScript, openShop, openMenu, showCols, drawTitle, updTitle, drawGameOver, updGameOver, drawEnding, drawLoading, showMove, updMoveCards, clearMoveCards } from './ui.js';

const view = document.getElementById('view');
bindView(view); resize(); addEventListener('resize', resize);
bindPointer(view);
const buf = canvas(VW, VH), BG = buf.getContext('2d');
const unlockAudio = () => AU.unlock();
addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);

let ready = false, goT = 0, endT = 0, timers = [];
const after = (sec, fn) => timers.push({ t: sec, fn });
try { const h = parseInt(localStorage.getItem('tyjh-hero'), 10); if (h >= 0 && h < HEROES.length) UI.title.hero = h; } catch (e) { /* storage blocked */ }
const q = new URLSearchParams(location.search);
if (q.get('h')) UI.title.hero = clamp(parseInt(q.get('h'), 10) - 1 || 0, 0, HEROES.length - 1);

// ---- modes
function toTitle() {
  UI.mode = 'title'; UI.dlg = null; UI.menu = null; UI.shop = null; UI.card = null; UI.title.sel = 0;
  setSave(newSave(UI.title.hero)); G.demo = true;
  loadMap('baisha', 'start', 470); G.p.face = 1;
  AU.music('title');
}
function fadeThen(fn, dur = 0.3) { UI.fadeTo = 1; UI.fadeDur = dur; UI.onFade = fn; }
function newGame() {
  fadeThen(() => {
    setSave(newSave(UI.title.hero)); S.hp = maxHp(); S.qi = maxQi();
    G.demo = false; UI.mode = 'play';
    loadMap('baisha', 'start');
    AU.music('prologue');
    runScript(prologue(), {}, () => { AU.music(MAPS.baisha.music); toast(touch.on ? '左搖桿移動・攻 跳 閃 氣 架・靠近人時按「談」' : '←→ 移動　K 跳　J 攻擊　L 閃身　I ' + techName('qi') + '　O 招架　E/↑ 交談', 6); });
  });
}
function continueGame() {
  const sv = loadSaved(); if (!sv) return newGame();
  fadeThen(() => {
    setSave(sv); G.demo = false; UI.mode = 'play';
    const m = MAPS[sv.map] ? sv.map : 'baisha';
    // after a loss or a reload, wake at the place's inn (roads: at their start)
    loadMap(m, MAPS[m].kind === 'town' ? 'rest' : 'left');
    S.hp = Math.max(S.hp, Math.round(maxHp() * 0.5));
  });
}
function travel(to, entry, fast) {
  fadeThen(() => {
    loadMap(to, entry);
  }, fast ? 0.45 : 0.25);
}

// ---- events from the game and the story
function onMapEnter() {
  const M = G.map;
  UI.cols = null; clearMoveCards();
  if (!G.demo) AU.music(M.music);
  if (G.demo) return;
  const first = !S.flags['seen_' + M.id];
  S.flags['seen_' + M.id] = true;
  if (first && M.kind === 'town' && M.id !== 'baisha') runScript([{ card: { title: M.name, sub: '第' + '一二三四五六七八'[M.ch - 1] + '章・' + M.sub } }]);
  else if (first && M.kind === 'road') toast(M.name + '　' + (M.sub || ''), 2.4);
}
function handleEvents() {
  const evs = G.events.splice(0);
  for (const e of evs) {
    switch (e.type) {
      case 'mapEnter': onMapEnter(); break;
      case 'travel': travel(e.to, e.entry, e.fast); break;
      case 'blocked': toast(onBlocked()); break;
      case 'arena': {
        const b = e.boss;
        AU.music(BOSSES[b.type].music);
        G.lock = true; after(1.5, () => { G.lock = false; });
        showCols(BOSSES[b.type].line, b.title + '・' + b.name);
        AU.sfx.drum(0.9);
        break;
      }
      case 'bossPhase': AU.sfx.drum(0.7); G.flash = 0.5; if (BOSSES[e.e.type].unmask) { const L = unmaskLine(e.e.type); if (L) showCols(L, e.e.title + '・' + e.e.name); } break;
      case 'move': if (e.boss) showMove(e.name, { boss: true, seal: e.plain ? null : e.e && e.e.spec.seal, tag: e.tag, plain: e.plain, ult: e.ult }); else showMove(techName(e.id), { seal: HEROES[S.hero].seal, col: HEROES[S.hero].qi.flash }); break;
      case 'bound': toast('被散元線纏住了！', 1.4); break;
      case 'parry': showMove('招架', { seal: HEROES[S.hero].seal, col: '#ffffff' }); G.fx.push(ricochet(G.p.x + G.p.face * 12, G.p.y - 26, G.p.face)); AU.sfx.drum(0.5); break;
      case 'reflect': showMove('反彈', { seal: HEROES[S.hero].seal, col: '#8ad0ff' }); G.fx.push(ricochet(G.p.x + G.p.face * 12, G.p.y - 26, G.p.face)); AU.sfx.drum(0.5); break;
      case 'counter': popText(G.p.x + G.p.face * 20, G.p.y - 58, '反擊', '#ffffff'); break;
      case 'guardBreak': toast('架勢被破！', 1.2); break;
      case 'bossDown': bossDown(e.e); break;
      case 'tagKill': {
        if (e.tag === 'thugs' && !G.enemies.some((o) => o.tag === 'thugs' && !o.dead)) { S.flags.thugs_done = true; toast('地痞們抱頭鼠竄'); }
        if (e.tag === 'thief') { S.flags.thief_done = true; S.keyItems.purse = true; toast('奪回了繡花錢袋'); }
        break;
      }
      case 'kill': { for (const [id, st] of Object.entries(S.quests)) if (st === 'active' && QUESTS[id].count && QUESTS[id].count[0] === e.e.type || (id === 'wolves' && e.e.type === 'wwolf' && st === 'active')) { const [k, n] = questProgress(id); if (k <= n) toast(QUESTS[id].title + '　' + k + '/' + n, 1.6); } break; }
      case 'questItem': {
        if (e.id === 'lingzhi') { const [k, n] = questProgress('herb'); toast('採到靈芝　' + k + '/' + n); }
        if (e.id === 'banner') toast('找到了殘破的軍旗');
        if (e.id === 'basket') { S.keyItems.basket = true; toast('找到了顧馡雲的竹簍'); }
        break;
      }
      case 'levelUp': toast('功力精進！等級 ' + e.lv, 2.4); popText(G.p.x, G.p.y - 56, '升級', '#ffe060'); break;
      case 'death': UI.mode = 'gameover'; goT = 0; UI.goSel = 0; AU.music('gameover', false); break;
      case 'rest': persist(); toast('好好睡了一覺。氣血內力全滿，已存檔。', 2.6); AU.sfx.heal(); break;
      case 'learn': runScript([{ card: { title: techName(e.id), sub: '習得武學・' + (touch.on ? '' : TECHS[e.id].how) } }]); AU.sfx.level(); persist(); break;
      case 'say': toast(e.text); break;
      case 'eventArena': startArena(G.map.arena); break;
      case 'respawnTags': {
        const M = G.map;
        spawnQuestItems();
        if (M.thugs && S.quests.thugs === 'active' && !S.flags.thugs_done && !G.enemies.some((o) => o.tag === 'thugs')) for (const [t, x] of M.thugs.at) { const en = makeEnemy(t, x, M.ch); en.tag = 'thugs'; G.enemies.push(en); }
        if (M.thief && S.quests.purse === 'active' && !S.flags.thief_done && !G.enemies.some((o) => o.tag === 'thief')) { const en = makeEnemy('thief', M.thief.x, M.ch); en.tag = 'thief'; G.enemies.push(en); }
        break;
      }
      case 'new': newGame(); break;
      case 'continue': continueGame(); break;
      case 'retry': continueGame(); break;
      case 'toTitle': fadeThen(toTitle); break;
    }
  }
}
function bossDown(b) {
  const B = BOSSES[b.type], A2 = G.arena;
  UI.cols = null;
  const finish = () => {
    S.flags[A2 ? A2.flag : 'boss_' + b.type] = true;
    endArena();
    if (B.final) { startEnding(); return; }
    AU.music(G.map.music);
    persist();
  };
  if (B.fate === 'cut') {
    after(0.55, () => { G.fx.push(headCut(b)); });
    after(B.final ? 3.2 : 2.6, () => runScript(onBossDown(b.type), {}, finish));
  } else {
    after(0.9, () => runScript(onBossDown(b.type), {}, finish));
  }
}
function startEnding() {
  AU.music('ending', false);
  runScript(ending(), {}, () => {
    fadeThen(() => {
      S.flags.cleared = true; persist();
      G.demo = true; loadMap('baisha', 'start', 150); G.p.face = -1;
      UI.mode = 'ending'; endT = 0;
    }, 1.2);
  });
}

// a parry's flourish: the hero's characters (兩卷書: words from his scroll) or sparks of his qi ricocheting off the guard
function ricochet(x0, y0, face) {
  const C = HEROES[S.hero], gl = C.glyphs || null, q = C.qi, bits = [];
  for (let i = 0; i < 7; i++) bits.push({ a: -Math.PI / 2 + (Math.random() - 0.5) * 2.2 + (face > 0 ? 0.6 : -0.6), sp: 70 + Math.random() * 80, ch: gl ? gl[Math.floor(Math.random() * gl.length)] : null });
  return { k: 'custom', t: 0, life: 0.7, draw(g, cam, t) {
    for (const b of bits) {
      const x = x0 + Math.cos(b.a) * b.sp * t, y = y0 + Math.sin(b.a) * b.sp * t + 120 * t * t, k = 1 - t / 0.7;
      if (b.ch) G.wtexts.push({ text: b.ch, x, y, size: 9, col: q.flash || '#ffffff' });
      else { g.globalAlpha = k; g.fillStyle = q.light; g.fillRect(Math.round(x - cam), Math.round(y), 2, 2); g.globalAlpha = 1; }
    }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 1 - t * 4); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x0 - cam - 8), Math.round(y0 - 14), 16, 28); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  } };
}

// ---- talking to people, doors
function interact() {
  const pr = G.prompt; if (!pr) return;
  if (pr.kind === 'npc') { const n = pr.ref; n.face = G.p.x > n.x ? 1 : -1; runScript(npcTalk(n), { npc: n }); return; }
  const b = pr.ref;
  if (b.use === 'shop') openShop('shop');
  else if (b.use === 'smith') openShop('smith');
  else {
    const n = G.npcs.find((k) => k.atDoor === b.use);
    if (n) runScript(npcTalk(n), { npc: n });
  }
}

// ---- the loop
const DT = 1 / 60;
let acc = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  try { tick(dt); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
function tick(dt) {
  if (!ready) { drawLoading(UI.progress); return; }
  pollPad();
  AU.tickMusic(dt);
  for (const t of timers) t.t -= dt;
  const due = timers.filter((t) => t.t <= 0); timers = timers.filter((t) => t.t > 0); due.forEach((t) => t.fn());
  // fades
  if (UI.fadeTo === 1) { UI.fade = Math.min(1, UI.fade + dt / (UI.fadeDur || 0.3)); if (UI.fade >= 1) { const f = UI.onFade; UI.onFade = null; UI.fadeTo = 0; if (f) f(); } }
  else UI.fade = Math.max(0, UI.fade - dt / 0.3);
  const worldRuns = overlayInput(dt) && UI.fadeTo !== 1;
  let stepped = 0;
  if (UI.mode === 'play' && worldRuns && !window.__jhFreeze) {   // (tests may freeze the live loop and step by hand)
    if (hit.menu) openMenu(0);
    else if (hit.map) openMenu(4);
    else if ((hit.talk || hit.up) && G.prompt && G.p.st === 'normal' && !G.lock) interact();
    if (!UI.menu && !UI.dlg && !UI.shop) {
      acc += dt;
      while (acc >= DT && stepped < 4) { step(DT); updMoveCards(DT); acc -= DT; stepped++; if (stepped === 1) endFrame(); }
      if (acc > DT * 4) acc = 0;
    }
  } else if (UI.mode === 'title') { updTitle(!!loadSaved()); G.time += dt; G.cam = 280 + Math.sin(G.time * 0.05) * 80; }
  else if (UI.mode === 'gameover') { goT += dt; updGameOver(goT); G.time += dt; }
  else if (UI.mode === 'ending') { endT += dt; G.time += dt; if (endT > 6 && (hit.ok || hit.atk || hit.talk || touch.taps.length) && endDone) fadeThen(toTitle); }
  else G.time += dt;
  handleEvents();
  render(dt);
  if (!stepped || UI.mode !== 'play') endFrame();
}
let endDone = false;
function render(dt) {
  UI.clicks = [];
  renderWorld(BG);
  blit(buf);
  if (UI.mode === 'title') drawTitle(!!loadSaved());
  if (UI.mode === 'gameover') drawGameOver(goT);
  if (UI.mode === 'ending') endDone = drawEnding(endT);
  drawOverlays(dt);
}

loadArt((p) => { UI.progress = p; }).then(() => {
  ready = true; toTitle();
  if (q.get('play') === '1') newGame();
}).catch((e) => { console.error(e); });
requestAnimationFrame(frame);

// ---- hooks for scripted tests and screenshots
window.__jh = {
  get G() { return G; }, get S() { return S; }, get UI() { return UI; },
  ready: () => ready,
  state: () => ({ mode: UI.mode, map: G.mapId, x: Math.round(G.p.x), y: Math.round(G.p.y), hp: Math.round(S.hp), qi: Math.round(S.qi), lv: S.lv, gold: S.gold, dlg: !!UI.dlg, card: !!UI.card, menu: !!UI.menu, shop: !!UI.shop,
    arena: !!G.arena, boss: G.boss ? { id: G.boss.type, hp: G.boss.hp, st: G.boss.st } : null, enemies: G.enemies.filter((e) => !e.dead).length, flags: { ...S.flags }, quests: { ...S.quests }, fade: UI.fade, prompt: G.prompt ? G.prompt.label : null }),
  // advance the world n fixed steps with buttons held (no rendering until the end)
  step(n = 1, hold = {}) {
    for (const k in hold) simHold(k, hold[k]);
    for (let i = 0; i < n; i++) {
      for (const t of timers) t.t -= DT;
      const due = timers.filter((t) => t.t <= 0); timers = timers.filter((t) => t.t > 0); due.forEach((t) => t.fn());
      if (UI.fadeTo === 1) { UI.fade = 1; const f = UI.onFade; UI.onFade = null; UI.fadeTo = 0; if (f) f(); }
      if ((UI.shop || UI.menu) && !UI.dlg) overlayInput(DT);
      if (UI.mode === 'play' && !UI.dlg && !UI.menu && !UI.shop && !UI.card) { step(DT); updMoveCards(DT); }
      else if (UI.card) { UI.card.t += DT; if (UI.card.t > 2.7) this._next(); }
      handleEvents();
      endFrame();
    }
    for (const k in hold) simHold(k, false);
    return this.state();
  },
  press(b) { simPress(b); }, hold(b, on) { simHold(b, on); },
  // finish whatever is being said, choosing option `pick` at each choice
  talkThrough(pick = 0, max = 200) {
    for (let i = 0; i < max && (UI.dlg || UI.card || UI.shop); i++) {
      const D = UI.dlg;
      if (!UI.card && !UI.shop && D && D.cur && D.cur.choice) { const [, st] = D.cur.choice[Math.min(pick, D.cur.choice.length - 1)]; D.queue = (Array.isArray(st) ? st : []).concat(D.queue); }
      this._next();
      handleEvents();
    }
    handleEvents();
    return this.state();
  },
  _next() { advance(); handleEvents(); },
  talk(id) { const n = G.npcs.find((k) => k.id === id); if (!n) return false; G.p.x = n.x - 14; runScript(npcTalk(n), { npc: n }); return true; },
  tp(id, x = null) { UI.mode = 'play'; G.demo = false; loadMap(id, 'start', x); handleEvents(); return this.state(); },
  newGame(h = 0) { UI.title.hero = h; setSave(newSave(h)); S.hp = maxHp(); S.qi = maxQi(); G.demo = false; UI.mode = 'play'; loadMap('baisha', 'start'); handleEvents(); return this.state(); },
  god(on = true) { G.god = on; }, gold(n) { S.gold += n; }, level(n) { while (S.lv < n) gainExp(9999); S.hp = maxHp(); },
  arena() { if (G.arena) return; const A2 = [G.map.arena, G.map.arena2].find((a) => a && !S.flags[a.flag]); if (A2) startArena(A2); handleEvents(); },
  // a simple autopilot for the smoke test: walks right, fights what is near, talks through whatever is said
  autoStep(n = 600) {
    const start = G.mapId;
    for (let i = 0; i < n; i++) {
      if (UI.mode !== 'play') { this.step(1); continue; }
      if (UI.dlg || UI.card || UI.shop || UI.menu) { UI.menu = null; this.talkThrough(0); continue; }
      const p = G.p, foes = G.enemies.filter((e) => !e.dead && !e.invis && e.st !== 'defeated' && e.st !== 'kneel' && e.st !== 'leave' && e.st !== 'intro' && Math.abs(e.x - p.x) < (G.arena ? 999 : 140));
      foes.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      const f = foes[0], hold = {};
      if (f) {
        const d = f.x - p.x;
        if (Math.abs(d) > 34) hold[d > 0 ? 'right' : 'left'] = true;
        else if (p.face !== Math.sign(d) && d !== 0) hold[d > 0 ? 'right' : 'left'] = true;
        if (i % 7 === 0 && Math.abs(d) < 60) simPress('atk');
        if (i % 50 === 25 && S.qi > 40) simPress('qi');
      } else if (!G.arena) hold.right = true;
      if (!G.god && S.hp < maxHp() * 0.35 && S.items.med > 0 && i % 20 === 0) simPress('med');
      // guard when a blow or a projectile is coming (it presses just as the threat starts, so some of these are parries)
      const threat = G.enemies.some((e) => !e.dead && Math.abs(e.x - p.x) < 80 && (e.st === 'wind' || (e.mv && (e.mv.ph === 'wind' || (e.mv.name === 'ult' && e.mv.u.tag === 'guard')))))
        || G.projs.some((q) => q.owner === 'e' && !q.noBlock && Math.abs(q.x - p.x) < 46 && Math.sign(p.x - q.x) === Math.sign(q.vx));
      if (threat && !this.gT && p.ground && i % 2 === 0) { this.gT = 14; simHold('guard', true); }
      if (this.gT) { this.gT--; if (!this.gT) simHold('guard', false); }
      else if (G.p.st === 'guard') simHold('guard', false);
      for (const k of ['left', 'right']) simHold(k, !!hold[k]);
      this.step(1);
      const st2 = (this.stats = this.stats || {}); const k = G.mapId; st2[k] = st2[k] || { minHp: 1, arenaT: 0, meds: 0 }; st2[k].minHp = Math.min(st2[k].minHp, S.hp / maxHp()); if (G.arena) st2[k].arenaT += DT;
      if (G.mapId !== start) break;
    }
    simHold('left', false); simHold('right', false); simHold('guard', false); this.gT = 0;
    return this.state();
  },
  spawn(type, x) { const e = makeEnemy(type, x, G.map.ch); e.alert = true; G.enemies.push(e); return e; },
  ult(i) { const b = G.boss; if (!b || !b.spec.ults) return null; const u = b.spec.ults[i % b.spec.ults.length]; startUlt(b, u); handleEvents(); return u.name; },
  hurtBoss(f = 0.99) { if (G.boss) damageEnemy(G.boss, G.boss.maxHp * f + 999 * (f >= 1), 1, 0, false); handleEvents(); },
  killAll() { for (const e of G.enemies) if (!e.dead && !e.boss) damageEnemy(e, 99999, 1, 0, false); handleEvents(); },
  render() { render(0); },
  music: () => AU.musicName(),
  menu(tab) { openMenu(tab); }, shop(k) { openShop(k); },
  clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } },
  heroes: HEROES.map((h) => [h.id, h.title, h.name]),
};
window.__jhRoster = () => {
  const rows = [HEROES.map((h) => [charOf(h, 'hero:' + h.id), true]), Object.keys(BOSSES).map((b) => [charOf(bossSpec(b), 'boss:' + b), false]), Object.keys(GRUNTS).map((k) => [charOf(GRUNTS[k], 'grunt:' + k), false]), Object.keys(NPC_CHARS).map((k) => [charOf(NPC_CHARS[k], k), false])];
  const anims = [['idle', 0], ['run', 3], ['attack', 2], ['attack', 3], ['cslash', 1], ['jatk', 4]];
  const all0 = rows.flat(), cw = 70, ch = 64, c = canvas(cw * anims.length * 2 + 20, ch * Math.ceil(all0.length / 2) + 40), g = c.getContext('2d');
  g.fillStyle = '#3a5a3a'; g.fillRect(0, 0, c.width, c.height);
  let y = 0; const all = rows.flat();
  all.forEach(([C, hero], i) => { const col = i % 2, row = Math.floor(i / 2); anims.forEach(([a, f], k) => drawHuman(g, C, a, f, col * (cw * anims.length + 20) + k * cw + 30, row * ch + 56, 1, { hero, t: 0 })); });
  return c.toDataURL();
};
// a close-up of one character (index into HEROES, or a boss id): several poses, scaled up with whole pixels
window.__jhCloseup = (who = 0, sc = 4) => {
  const spec = typeof who === 'number' ? HEROES[who] : bossSpec(who), hero = typeof who === 'number';
  const C = charOf(spec, (hero ? 'hero:' : 'boss:') + spec.id);
  const anims = [['idle', 0], ['run', 3], ['attack', 2], ['attack', 3], ['cslash', 1], ['jatk', 3]];
  const cw = 96, ch = 80, c = canvas(cw * anims.length, ch), g = c.getContext('2d');
  g.fillStyle = '#2e3a4a'; g.fillRect(0, 0, c.width, c.height);
  anims.forEach(([a, f], k) => drawHuman(g, C, a, f, k * cw + 34, ch - 8, 1, { hero, t: 0.4 }));
  const big = canvas(c.width * sc, c.height * sc), bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, big.width, big.height);
  return big.toDataURL();
};
// every townsman on one sheet: idle facing right and left, his name under him
window.__jhFolkSheet = (sc = 3) => {
  const keys = Object.keys(NPC_CHARS).sort((a, b) => (NPC_CHARS[a].build ? NPC_CHARS[a].build.h : 30) - (NPC_CHARS[b].build ? NPC_CHARS[b].build.h : 30));
  const cols = 10, cw = 46, chh = 72, rowsN = Math.ceil(keys.length / cols), c = canvas((cw * cols + 20) * sc, rowsN * chh * sc), g = c.getContext('2d');
  g.fillStyle = '#3a4250'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false;
  for (let r = 0; r < rowsN; r++) { // the ruler: a mark every 5 pixels above the feet, the heroes' height in red
    const base = (r * chh + 58) * sc;
    for (let h = 0; h <= 50; h += 5) { g.fillStyle = h % 10 ? '#6a7484' : '#9aa4b4'; g.fillRect(4 * sc, base - h * sc, (h % 10 ? 4 : 8) * sc, sc); g.fillRect(14 * sc, base - h * sc, (cw * cols + 6) * sc, 0.34 * sc); }
    g.fillStyle = '#c04040'; g.fillRect(14 * sc, base - 43 * sc, (cw * cols + 6) * sc, sc * 0.5);
  }
  keys.forEach((k, i) => {
    const t = canvas(cw, chh), tg = t.getContext('2d'); drawHuman(tg, charOf(NPC_CHARS[k], k), 'idle', 0, cw / 2, 58, 1, { t: 0.6 + i * 0.37, near: false });
    const x = (20 + (i % cols) * cw) * sc, y = Math.floor(i / cols) * chh * sc; g.drawImage(t, x, y, cw * sc, chh * sc);
    g.fillStyle = '#f4e8c8'; g.font = `700 ${6 * sc}px JianghuMing, serif`; g.textAlign = 'center'; g.fillText(NPC_CHARS[k].name, x + cw * sc / 2, y + (chh - 5) * sc);
    const B = NPC_CHARS[k].build; if (B) { g.fillStyle = '#a8b0c0'; g.font = `400 ${4 * sc}px JianghuMing, serif`; g.fillText(B.stance + (B.salute ? '・抱拳' : ''), x + cw * sc / 2, y + (chh - 0.5) * sc); }
  });
  return c.toDataURL();
};
window.__jhLayout = () => touch.buttons.map((b) => ({ b: b.b, x: b.x, y: b.y, r: b.r }));
