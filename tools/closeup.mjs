// Close-ups of characters: node tools/closeup.mjs [hero index or boss id ...]  -> shots/close_<who>.png
import { launch } from './lib.mjs';
import fs from 'fs';
const T = await launch({ w: 800, h: 600 });
const list = process.argv.slice(2).length ? process.argv.slice(2) : ['0'];
for (const w of list) {
  const who = /^\d+$/.test(w) ? Number(w) : w;
  const url = await T.ev((who) => window.__jhCloseup(who, 3), who);
  fs.writeFileSync(`shots/close_${w}.png`, Buffer.from(url.split(',')[1], 'base64'));
}
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
