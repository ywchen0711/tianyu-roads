// The townsfolk with their names over them: two views of each town (shots/folk_<town>_<i>.png, contact sheet folk.png)
import { launch } from './lib.mjs';
import { execFileSync } from 'child_process';
const [w, h] = (process.argv[2] || '1280x720').split('x').map(Number);
const T = await launch({ w, h });
const { ev, shot } = T;
await ev(() => { window.__jhFreeze = true; window.__jhAllNames = true; });
const towns = ['baisha', 'qingshi', 'liuhe', 'wupeng', 'luoyan', 'hanmei', 'tianjing'];
const files = [];
for (const id of towns) {
  const xs = await ev((id) => { const J = window.__jh; J.newGame(0); J.talkThrough(); J.S.quests.hunter = 'active'; J.tp(id); J.talkThrough(); const ns = J.G.npcs.filter((n) => !n.hidden).map((n) => n.x).sort((a, b) => a - b); return [ns[0] + 150, ns[ns.length - 1] - 120]; }, id);
  for (let i = 0; i < 2; i++) { await ev((x) => { const J = window.__jh; J.G.p.x = x; J.step(1); J.G.cam = J.G.camT = Math.max(0, x - 192); J.G.toasts.length = 0; }, xs[i]); files.push(await shot(`folk_${id}_${i}`)); }
}
execFileSync('python', ['-c', `
from PIL import Image
fs=${JSON.stringify(files)}
ims=[Image.open(f).convert('RGB').resize((640,360)) for f in fs]
s=Image.new('RGB',(1280,360*((len(ims)+1)//2)))
for k,i in enumerate(ims): s.paste(i,((k%2)*640,(k//2)*360))
s.save(r'shots/folk.png')
`]);
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
