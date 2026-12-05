// Screenshots for the 天宇 edition: every boss using a named move (with its calligraphy card), the unmaskings, the hero's
// techniques and their cards, a town, the ending.  node tools/tianyu.mjs [WxH] [hero]
import { launch } from './lib.mjs';
const [w, h] = (process.argv[2] || '1280x720').split('x').map(Number);
const hero = Number(process.argv[3] || 0);
const T = await launch({ w, h });
const { ev, shot } = T;
await ev(() => { window.__jhFreeze = true; });
const tag = w + 'x' + h;
const BOSSES = [['guijian', 'baisha', [], 'slash'], ['kaiyan', 'qingshi', ['boss1'], 'summon'], ['tubaijie', 'liuhe', ['boss1', 'boss2', 'zhao_talked'], 'darts'],
  ['zuidao', 'wupeng', ['boss1', 'boss2', 'boss3'], 'teleport'], ['wanlijiang', 'luoyan', ['boss1', 'boss2', 'boss3', 'boss4'], 'teleport'], ['gududu', 'hanmei', [], 'swords'],
  ['tianhuang', 'r6', [], 'dash'], ['xiangjiuling', 'tianjing', ['gu_talked'], 'qi'], ['mokong', 'r7', [], 'teleport'], ['yin_m', 'heifeng', [], 'qi'], ['lanxia', 'heifeng', ['boss9'], 'qi']];
for (const [id, map, flags, mv] of BOSSES) {
  await ev(({ map, flags, hero }) => { localStorage.clear(); const J = window.__jh; J.newGame(hero); J.talkThrough(); J.god(true); J.level(12); for (const f of flags) J.S.flags[f] = true; J.tp(map); J.talkThrough(); J.arena(); J.step(150); J.talkThrough(); }, { map, flags, hero });
  const named = await ev(({ mv }) => { const J = window.__jh, b = J.G.boss; if (!b) return 'no boss';
    J.G.p.x = b.x - 90; J.G.p.face = 1; b.cd = 0; b.phase = b.phase || 1;
    if (mv === 'swords') b.phase = 2;
    b.mv = { name: mv, t: 0, ph: 'go', n: 0 }; const nm = b.spec.mvNames && b.spec.mvNames[mv]; if (nm) J.G.events.push({ type: 'move', boss: true, name: Array.isArray(nm) ? nm[0] : nm, e: b });
    J.step(mv === 'teleport' ? 40 : mv === 'dash' ? 38 : 30); return nm || '(unnamed)'; }, { mv });
  console.log(id, mv, named);
  await shot(`boss_${id}_${tag}`);
  if (id === 'wanlijiang' || id === 'yin_m') { // the mask comes off at half strength
    await ev(() => { const J = window.__jh, b = J.G.boss; b.mv = null; b.hp = b.maxHp * 0.45; J.step(30); });
    await shot(`unmask_${id}_${tag}`);
    if (id === 'wanlijiang') { await ev(() => { const J = window.__jh, b = J.G.boss; b.cd = 0; b.mv = { name: 'darts', t: 0, ph: 'go', n: 0 }; J.G.events.push({ type: 'move', boss: true, name: '散元線', e: b }); J.G.god = false; J.G.p.inv = 0; J.step(48); J.G.god = true; }); await shot(`thread_${tag}`); }
  }
}
// the hero's techniques and their cards
const TECH = [['qi', (J) => { J.press('qi'); J.step(12); }], ['spin', (J) => { J.hold('down', true); J.press('atk'); J.step(14); J.hold('down', false); }], ['heal', (J) => { J.hold('down', true); J.press('qi'); J.step(26); J.hold('down', false); }],
  ['lunge', (J) => { J.press('dodge'); J.step(3); J.press('atk'); J.step(6); }], ['a3', (J) => { for (let i = 0; i < 3; i++) { J.press('atk'); J.step(i < 2 ? 14 : 7); } }], ['triple', (J) => { J.S.techs.triple = true; J.press('qi'); J.step(14); }]];
for (const [k] of TECH) {
  await ev(({ hero }) => { localStorage.clear(); const J = window.__jh; J.newGame(hero); J.talkThrough(); J.god(true); J.level(8); J.S.techs = { qi: true, spin: true, lunge: true, heal: true }; J.tp('baisha', 700); J.talkThrough(); J.step(5); J.G.p.face = 1; J.S.qi = 100; J.S.hp = J.S.hp * 0.6; }, { hero });
  await ev(`(${TECH.find((t) => t[0] === k)[1].toString()})(window.__jh)`);
  await shot(`tech_${hero}_${k}_${tag}`);
}

// 招架 and 反彈: a perfect parry against a pirate's blow, and a palm arrow of 香九齡 parried back into him
await ev(({ hero }) => { localStorage.clear(); const J = window.__jh; J.newGame(hero); J.talkThrough(); J.god(false); J.level(8); J.S.hp = 999; J.tp('r1', 600); J.talkThrough(); J.step(2);
  J.G.enemies = []; const e = J.spawn('soldier', J.G.p.x + 30); e.face = -1; J.G.p.face = 1; e.st = 'wind'; e.t = 0.38; e.alert = true;
  J.hold('guard', true); J.press('guard'); J.step(9); }, { hero });
await shot(`parry_${hero}_${tag}`);
await ev(() => { const J = window.__jh; J.step(10); J.hold('guard', false); });
await shot(`parry2_${hero}_${tag}`);
await ev(({ hero }) => { localStorage.clear(); const J = window.__jh; J.newGame(hero); J.talkThrough(); J.god(false); J.level(12); J.S.hp = 9999; J.S.flags.gu_talked = true; J.tp('tianjing'); J.talkThrough(); J.arena(); J.step(150); J.talkThrough();
  const b = J.G.boss; b.mv = null; b.x = J.G.p.x + 150; J.G.p.face = 1; J.G.projs.length = 0; J.ult(2);
  for (let i = 0; i < 200; i++) { J.step(1); const q = J.G.projs.find((q) => q.owner === 'e' && q.kind === 'bqi' && Math.abs(q.x - J.G.p.x) < 26); if (q) { J.hold('guard', true); J.press('guard'); J.step(2); break; } }
  for (let i = 0; i < 60; i++) { J.step(1); if (J.G.projs.some((q) => q.reflected && Math.abs(q.x - b.x) < 30)) break; } }, { hero });
await shot(`reflect_${hero}_${tag}`);
await ev(() => { const J = window.__jh; J.step(3); J.hold('guard', false); });
await shot(`reflect2_${hero}_${tag}`);
// a town with its folk, and the ending
await ev(({ hero }) => { const J = window.__jh; J.newGame(hero); J.talkThrough(); J.tp('tianjing', 1450); J.talkThrough(); J.step(10); }, { hero });
await shot(`town_tianjing_${tag}`);
await ev(({ hero }) => { const J = window.__jh; J.newGame(hero); J.talkThrough(); J.god(true); J.level(12); J.S.flags.boss9 = true; J.tp('heifeng'); J.talkThrough(); J.arena(); J.step(150); J.talkThrough(); J.hurtBoss(1); J.step(200); }, { hero });
for (let i = 0; i < 4; i++) { await shot(`ending_${i}_${tag}`); await ev(() => { const J = window.__jh; J._next(); J.step(2); }); }
await ev(() => { const J = window.__jh; J.talkThrough(); J.step(80); J.UI.mode === 'ending'; for (let i = 0; i < 400; i++) J.G.time += 0.02; });
await T.page.evaluate(() => new Promise((r) => setTimeout(r, 4000)));
await shot(`credits_${tag}`);
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
