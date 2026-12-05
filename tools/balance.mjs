// Balance probe (not a test): the autopilot without god mode; it never dodges. Counts losses per map.
// The whole journey, played by an autopilot in headless Chrome: every town and road, every boss, to the ending.
// It also buys at a shop, rests at an inn and travels by the 江湖圖. Exits non-zero on a failure or a console error.
//   node tools/smoke.mjs [hero 0-9]
import { launch } from './lib.mjs';
const hero = Number(process.argv[2] || 0);
const T = await launch({ w: 960, h: 540 });
const { ev } = T;
const log = (...a) => console.log(...a);
let fail = null;
const st = () => ev(() => window.__jh.state());
await ev((h) => { localStorage.clear(); const J = window.__jh; J.newGame(h); J.talkThrough(); J.god(false); }, hero);
const order = ['baisha', 'r1', 'qingshi', 'r2', 'liuhe', 'r3', 'wupeng', 'r4', 'luoyan', 'r5', 'hanmei', 'r6', 'tianjing', 'r7', 'heifeng'];
const TALK = { baisha: ['lin', 'alian'], qingshi: ['shiDaniang', 'laoZheng', 'herbGran'], liuhe: ['zhao', 'peddler'], wupeng: ['xiaocui'], luoyan: ['hanLie', 'oldSoldier', 'huShang'], hanmei: ['hunterGirl', 'villager6'], tianjing: ['gu', 'riddle'] };
const t0 = Date.now(); const deaths = {};
for (let i = 0; i < order.length; i++) {
  const id = order[i];
  let s = await st();
  if (s.map !== id) { fail = `expected ${id}, in ${s.map}`; break; }
  const tm = Date.now();
  if (TALK[id]) for (const n of TALK[id]) await ev((n) => { const J = window.__jh; J.talk(n); J.talkThrough(0); }, n);
  if (id === 'liuhe') { // the shop, the smith and the inn
    const r = await ev(() => { const J = window.__jh; J.gold(1000); const g0 = J.S.gold, sw = J.S.sword; J.shop('smith'); J.UI.shop.sel = 0; J.press('ok'); J.step(1); J.UI.shop = null;
      const inn = J.G.npcs.find((n) => n.id === 'innkeeper'); J.G.p.x = inn.x; J.talk('innkeeper'); J.talkThrough(0); return { spent: g0 - J.S.gold, swordUp: J.S.sword - sw }; });
    log('  liuhe shop:', JSON.stringify(r));
  }
  if (id === 'qingshi' && i === 2) { // travel back to the first town and return by the map
    const r = await ev(() => { const J = window.__jh; J.UI.menu = null; J.G.events.push({ type: 'travel', to: 'baisha', entry: 'rest', fast: true }); J.step(3); const a = J.G.mapId; J.G.events.push({ type: 'travel', to: 'qingshi', entry: 'rest', fast: true }); J.step(3); J.talkThrough(); return [a, J.G.mapId]; });
    log('  map travel:', r.join(' -> '));
  }
  if (id === 'wupeng') { await ev(() => { const J = window.__jh; J.talk('zhou'); J.talkThrough(0); J.step(2); }); }
  let guard = 0;
  while (guard++ < 60) {
    s = await ev(() => window.__jh.autoStep(1500));
    if (s.mode === 'gameover') { deaths[id] = (deaths[id] || 0) + 1; await ev(() => { const J = window.__jh; J.G.events.push({ type: 'retry' }); J.step(3); J.S.items.med = Math.max(J.S.items.med, 3); }); s = await st(); guard--; if (deaths[id] > 12) { fail = 'too many deaths in ' + id; break; } continue; }
    if (s.map !== id || s.mode !== 'play') break;
    if (id === 'liuhe' && s.flags.boss3 && !s.flags.antidote_given) await ev(() => { const J = window.__jh; J.talk('sun'); J.talkThrough(0); });
  }
  const bosses = Object.keys(s.flags).filter((k) => /^boss\d+$/.test(k)).length;
  log(`${id.padEnd(9)} -> ${s.map.padEnd(9)} mode=${s.mode} lv=${s.lv} gold=${s.gold} bosses=${bosses} (${((Date.now() - tm) / 1000).toFixed(1)}s)`);
  if (guard >= 60) { fail = 'stuck in ' + id + ' at x=' + s.x + ' ' + JSON.stringify(s.boss); break; }
  if (s.mode === 'ending') { log('reached the ending'); break; }
}
const fin = await st();
const quests = fin.quests;
log('quests:', JSON.stringify(quests)); const stt = await ev(() => window.__jh.stats); for (const k in stt) log('  ', k.padEnd(9), 'minHp', stt[k].minHp.toFixed(2), 'arena s', stt[k].arenaT.toFixed(1)); log('deaths:', JSON.stringify(deaths));
if (!fail && fin.mode !== 'ending') fail = 'did not reach the ending (mode ' + fin.mode + ', map ' + fin.map + ')';
if (!fail && !fin.flags.cleared) {
  // the ending's credits: run until the save says cleared
  await ev(() => window.__jh.step(10));
}
log('time', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'errors:', T.errors.length ? T.errors : 'none');
if (T.errors.length && !fail) fail = 'console errors';
await T.browser.close();
if (fail) { console.log('FAIL:', fail); process.exit(1); }
console.log('PASS');
