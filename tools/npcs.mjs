// All townsfolk on one sheet (shots/npcs.png), each idle facing both ways, named
import { launch } from './lib.mjs';
import fs from 'fs';
const T = await launch({ w: 800, h: 600 });
await T.wait(500);
const url = await T.ev(() => window.__jhFolkSheet(3));
fs.writeFileSync('shots/npcs.png', Buffer.from(url.split(',')[1], 'base64'));
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
