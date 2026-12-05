// Contact sheet of everyone on the hero sheet: heroes, bosses, rank and file, townsfolk (idle, run, strikes).
import { launch } from './lib.mjs';
import fs from 'fs';
const T = await launch({ w: 800, h: 600 });
const url = await T.ev(() => window.__jhRoster());
fs.writeFileSync('shots/roster.png', Buffer.from(url.split(',')[1], 'base64'));
console.log('errors:', T.errors.length ? T.errors : 'none');
await T.browser.close();
