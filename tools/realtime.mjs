// Real-time play through the page's own frame loop (no stepping): keys go in through the keyboard, ~25 seconds.
import { launch } from './lib.mjs';
const T = await launch({ w: 1280, h: 720 });
const { ev, page, wait, shot } = T;
await ev(() => localStorage.clear());
await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__jh && window.__jh.ready());
await wait(400);
await page.keyboard.press('Enter');            // 新的旅程
await wait(1200);
for (let i = 0; i < 14; i++) { await page.keyboard.press('KeyJ'); await wait(250); }   // read the prologue
console.log('after prologue:', JSON.stringify(await ev(() => { const s = window.__jh.state(); return [s.mode, s.map, s.dlg, s.card]; })));
await page.keyboard.down('ArrowRight'); await wait(2500); await page.keyboard.up('ArrowRight');
await page.keyboard.press('KeyK'); await wait(500);
await page.keyboard.press('KeyE'); await wait(400);           // talk if someone is near
for (let i = 0; i < 10; i++) { await page.keyboard.press('KeyJ'); await wait(200); }
await page.keyboard.press('Escape'); await wait(300); await shot('rt_menu'); await page.keyboard.press('Escape'); await wait(200);
await ev(() => { const J = window.__jh; J.G.p.x = 1150; });
await page.keyboard.down('ArrowRight'); await wait(1500); await page.keyboard.up('ArrowRight');
for (let i = 0; i < 24; i++) { await page.keyboard.press(i % 6 === 5 ? 'KeyI' : i % 7 === 3 ? 'KeyL' : 'KeyJ'); await wait(180); }
await shot('rt_fight');
const s = await ev(() => window.__jh.state());
console.log('state:', s.mode, s.map, 'x', s.x, 'hp', s.hp, 'arena', s.arena, 'boss', JSON.stringify(s.boss), 'music', await ev(() => window.__jh.music()));
const fps = await ev(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
console.log('headless fps', fps, 'errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
