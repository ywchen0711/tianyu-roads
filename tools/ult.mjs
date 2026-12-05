// Every boss's ultimates: the telegraph (card, glow, ground markers) and the move. One contact sheet per boss in
// shots/ult_<boss>.png (top row: telegraphs, bottom row: the moves).  node tools/ult.mjs [boss ...]
import { launch } from './lib.mjs';
import { execFileSync } from 'child_process';
const T = await launch({ w: 960, h: 540 });
const { ev, shot } = T;
await ev(() => { window.__jhFreeze = true; });
const ALL = [['guijian', 'baisha', []], ['kaiyan', 'qingshi', ['boss1']], ['tubaijie', 'liuhe', ['zhao_talked']], ['zuidao', 'wupeng', []], ['wanlijiang', 'luoyan', []], ['gududu', 'hanmei', []],
  ['tianhuang', 'r6', []], ['xiangjiuling', 'tianjing', ['gu_talked']], ['mokong', 'r7', []], ['yin_m', 'heifeng', []], ['lanxia', 'heifeng', ['boss9']], ['fuduo', 'luoyan', []], ['yin', 'heifeng', []]];
const want = process.argv.slice(2);
for (const [id, map, flags] of ALL.filter((b) => !want.length || want.includes(b[0]))) {
  const n = await ev(({ map, flags, id }) => { localStorage.clear(); const J = window.__jh; J.newGame(0); J.talkThrough(); J.god(true); J.level(12); for (const f of flags) J.S.flags[f] = true; J.tp(map); J.talkThrough(); J.arena(); J.step(150); J.talkThrough();
    if (id === 'fuduo' || id === 'yin') { const b = J.G.boss; b.hp = b.maxHp * 0.45; J.step(60); }
    return J.G.boss.spec.ults.length; }, { map, flags, id });
  const files = [];
  for (let i = 0; i < n; i++) {
    const name = await ev((i) => { const J = window.__jh, b = J.G.boss; J.G.enemies.filter((e) => !e.boss).forEach((e) => { e.gone = true; }); b.stun = 0; b.mv = null; b.x = (J.G.arena.x0 + J.G.arena.x1) / 2 + 60; b.y = 184; J.G.p.x = b.x - 110; J.G.p.y = 184; J.G.p.face = 1; J.G.projs.length = 0; const nm = J.ult(i); J.step(40); return nm; }, i);
    files.push(await shot(`u_${id}_${i}_a`));
    await ev((i) => { const J = window.__jh; const u = J.G.boss.mv && J.G.boss.mv.u; J.step(Math.round(((u && u.tele) || 1) * 60) - 40 + (u && (u.type === 'rain' || u.type === 'rush') ? 50 : u && u.type === 'quake' ? 30 : 14)); }, i);
    files.push(await shot(`u_${id}_${i}_b`));
    console.log(id, i, name);
  }
  execFileSync('python', ['-c', `
from PIL import Image
fs=${JSON.stringify(files)}
ims=[Image.open(f).convert('RGB').resize((480,270)) for f in fs]
n=len(ims)//2
s=Image.new('RGB',(480*n,540))
for k in range(n):
    s.paste(ims[2*k],(480*k,0)); s.paste(ims[2*k+1],(480*k,270))
s.save(r'shots/ult_${id}.png')
`]);
}
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
