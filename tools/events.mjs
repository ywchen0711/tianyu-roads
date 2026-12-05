// Screenshots of the other endings of a fight (kneel, flee), the final boss, game over and the credits.
import { launch } from './lib.mjs';
const T = await launch({ w: 1280, h: 720 });
const { ev, shot } = T;
await ev(() => { localStorage.clear(); const J = window.__jh; J.newGame(4); J.talkThrough(); J.god(true); J.level(8); });
// 柳如煙 (flees)
await ev(() => { const J = window.__jh; J.S.flags.zhao_talked = true; J.tp('liuhe', 1700); J.step(100); J.killAll(); J.hurtBoss(1); J.step(70); J.UI.dlg && (J.UI.dlg.shown = 999); });
await shot('e_liu_kneel');
await ev(() => { const J = window.__jh; J.talkThrough(); J.step(40); });
await shot('e_liu_leave');
// 了塵 (kneels and repents)
await ev(() => { const J = window.__jh; J.tp('hanmei', 1400); J.step(100); J.killAll(); J.hurtBoss(1); J.step(70); J.UI.dlg && (J.UI.dlg.shown = 999); });
await shot('e_liao_kneel');
// the final boss, phase two
await ev(() => { const J = window.__jh; J.talkThrough(); J.S.flags.boss9 = true; J.tp('heifeng', 2150); J.step(110); J.hurtBoss(0.6); J.step(60); });
await shot('e_final_fight');
await ev(() => { const J = window.__jh; for (let i = 0; i < 8; i++) { J.step(25); J.G.p.x = J.G.boss.x - 30; J.press('atk'); } });
await shot('e_final_fight2');
await ev(() => { const J = window.__jh; J.hurtBoss(1); J.step(60); });
await shot('e_final_cut');
await ev(() => { const J = window.__jh; J.step(160); J.UI.dlg && (J.UI.dlg.shown = 999); });
await shot('e_ending_talk');
await ev(() => { const J = window.__jh; J.talkThrough(); J.step(90); });
await T.wait(1500);
await shot('e_credits');
// game over
await ev(() => { const J = window.__jh; J.god(false); J.tp('r1', 900); J.S.hp = 1; J.step(1); J.G.p.inv = 0; J.G.events.length = 0; });
await ev(() => { const J = window.__jh; for (let i = 0; i < 200 && J.UI.mode === 'play'; i++) J.step(5, { right: true }); });
await T.wait(1600);
await shot('e_gameover');
console.log('mode', await ev(() => window.__jh.UI.mode), 'errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
