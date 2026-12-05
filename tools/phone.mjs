// A phone in landscape with touch: the title, a tap on 新的旅程, the touch controls in play, a tapped attack.
import { launch } from './lib.mjs';
const T = await launch({ w: 844, h: 390, touch: true, dpr: 2 });
const { ev, shot, page, wait } = T;
await ev(() => localStorage.clear());
await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__jh && window.__jh.ready());
await wait(500);
await page.touchscreen.tap(400, 200); // first touch turns the touch layout on
await wait(300);
await shot('phone_title');
// tap the 新的旅程 button
const b = await ev(() => { const c = window.__jh.UI.clicks; const k = c.find((q) => q.label === '新的旅程'); const d = window.devicePixelRatio; return k ? [k.x / d + k.w / d / 2, k.y / d + k.h / d / 2] : null; });
console.log('new-game button at', b);
await page.touchscreen.tap(b[0], b[1]);
await wait(1500);
console.log('mode after tap:', await ev(() => window.__jh.UI.mode + ' ' + window.__jh.G.mapId + ' dlg=' + !!window.__jh.UI.dlg));
await shot('phone_prologue');
await ev(() => { const J = window.__jh; J.talkThrough(); J.step(30); });
await wait(300);
await shot('phone_play');
// talk to 林伯 with the 談 button, then hold attack with a real touch
await ev(() => { const J = window.__jh; J.G.p.x = 385; J.step(5); });
await wait(200);
await shot('phone_prompt');
const atk = await ev(() => { const d = window.devicePixelRatio; const btn = window.__jh.G && window.__jh.UI && null; return null; });
const btns = await ev(() => { const d = window.devicePixelRatio; return (window.__jhTouch || []).length; });
await ev(() => { const J = window.__jh; J.talk('lin'); J.UI.dlg.shown = 999; });
await wait(200);
await shot('phone_dialog');
await ev(() => { const J = window.__jh; J.talkThrough(); J.tp('r1', 480); J.step(20); });
await wait(300);
const lay = await ev(() => window.__jhLayout());
console.log('layout', JSON.stringify(lay), await ev(() => window.__jh.UI.mode));
const sw0 = await ev(() => window.__jh.G.p.swingId);
if (lay) { const a = lay.find((x) => x.b === 'atk'); await page.touchscreen.touchStart(a.x / 2, a.y / 2); await wait(120); await page.touchscreen.touchEnd(); }
await wait(250);
console.log('swings from the touch button:', (await ev(() => window.__jh.G.p.swingId)) - sw0);
const s = await ev(() => window.__jh.state());
console.log('after touch attack: anim', await ev(() => window.__jh.G.p.anim + ' ' + window.__jh.G.p.st));
await shot('phone_fight');
// hold the 架 button: the guard on a phone
await ev(() => { const J = window.__jh; J.tp('baisha', 1100); J.step(20); });
await wait(300);
const lay2 = await ev(() => window.__jhLayout());
const gb = lay2.find((x) => x.b === 'guard');
console.log('guard button', JSON.stringify(gb));
await page.touchscreen.touchStart(gb.x / 2, gb.y / 2); await wait(300);
console.log('state while holding 架:', await ev(() => window.__jh.G.p.st));
await shot('phone_guard');
await page.touchscreen.touchEnd();
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
