// Screenshots of play: prologue, dialogue, combat, sword-qi, shop, menu, map, a boss and its end.
//   node tools/play.mjs [WxH] [hero 0-9]
import { launch } from './lib.mjs';
const [w, h] = (process.argv[2] || '1280x720').split('x').map(Number);
const hero = Number(process.argv[3] || 2);
const T = await launch({ w, h });
const { ev, shot } = T;
await ev((hero) => { localStorage.clear(); window.__jh.UI.title.hero = hero; window.__jh.G.events.push({ type: 'new' }); }, hero);
await T.wait(900);
await ev(() => { const J = window.__jh; J.step(2); });
await shot('p_prologue_card');
await ev(() => { const J = window.__jh; J._next(); J.UI.dlg.shown = 999; });
await shot('p_narr');
await ev(() => { const J = window.__jh; J._next(); J._next(); J._next(); J.UI.dlg.shown = 999; });
await shot('p_dialog_master');
await ev(() => { const J = window.__jh; J.talkThrough(); J.step(10); J.talk('lin'); J.UI.dlg.shown = 999; });
await shot('p_dialog_lin');
await ev(() => { const J = window.__jh; J.talkThrough(); J.talk('alian'); J.UI.dlg.shown = 999; });
await shot('p_dialog_choice');
await ev(() => { const J = window.__jh; J.talkThrough(); J.G.p.x = 600; J.step(5); J.shop('shop'); });
await shot('p_shop');
await ev(() => { const J = window.__jh; J.UI.shop = null; J.menu(0); });
await shot('p_menu_status');
await ev(() => { const J = window.__jh; J.UI.menu.tab = 3; });
await shot('p_menu_quests');
await ev(() => { const J = window.__jh; J.S.visited.qingshi = true; J.S.visited.liuhe = true; J.UI.menu.tab = 4; });
await shot('p_menu_map');
// combat on the coast road
await ev(() => { const J = window.__jh; J.UI.menu = null; J.tp('r1', 420); J.step(40, { right: true }); });
await shot('p_road_enemies');
await ev(() => { const J = window.__jh; J.god(true); for (let i = 0; i < 4; i++) { J.press('atk'); J.step(5); } });
await shot('p_combo');
await ev(() => { const J = window.__jh; J.S.qi = 100; J.press('qi'); J.step(14); });
await shot('p_swordqi');
await ev(() => { const J = window.__jh; J.step(60, { right: true, atk: true }); J.step(4); });
await shot('p_fight2');
// the first boss
await ev(() => { const J = window.__jh; J.tp('baisha', 1300); J.step(5); J.arena(); J.step(30); });
await shot('p_boss_intro');
await ev(() => { const J = window.__jh; J.step(110); J.G.p.x = J.G.boss.x - 40; J.press('atk'); J.step(8); });
await shot('p_boss_fight');
await ev(() => { const J = window.__jh; J.killAll(); J.hurtBoss(1); J.step(50); });
await shot('p_boss_cut1');
await ev(() => { const J = window.__jh; J.step(40); });
await shot('p_boss_cut2');
await ev(() => { const J = window.__jh; J.step(80); });
await shot('p_boss_after');
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
