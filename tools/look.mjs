// Screenshots of the title screen and of each place: node tools/look.mjs [title|towns|roads|all] [WxH]
import { launch } from './lib.mjs';
const what = process.argv[2] || 'all';
const [w, h] = (process.argv[3] || '1280x720').split('x').map(Number);
const T = await launch({ w, h });
const { ev, shot, wait } = T;
if (what === 'title' || what === 'all') { await wait(600); await shot('title'); }
const towns = ['baisha', 'qingshi', 'liuhe', 'wupeng', 'luoyan', 'hanmei', 'tianjing', 'heifeng'];
const roads = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'];
const list = what === 'towns' ? towns : what === 'roads' ? roads : what === 'all' ? [...towns, ...roads] : what === 'title' ? [] : what.split(',');
for (const id of list) {
  const xs = await ev((id) => { const M = window.__jh.G.map; window.__jh.newGame(0); window.__jh.tp(id); window.__jh.talkThrough(); const W = window.__jh.G.map.w; return [Math.round(W * 0.15), Math.round(W * 0.45), Math.round(W * 0.8)]; }, id);
  for (let i = 0; i < xs.length; i++) {
    await ev((x) => { const J = window.__jh; J.G.p.x = x; J.G.p.y = 184; J.step(30); J.talkThrough(); J.step(5); }, xs[i]);
    await shot(`map_${id}_${i}`);
  }
}
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
