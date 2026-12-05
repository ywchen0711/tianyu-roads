// Everyone drawn on the gothic hero sheet: the villains and lords of 天宇布袋戲 as the bosses, their men (the same sheet in
// other colours with other hats and weapons) as the rank and file, and the townsfolk who carry a sword or a badge.
import { VILLAINS } from './cast.js';

const hair = (a, b, c) => [a, b, c];
const P = (o) => o;
// blades: see cast.js drawBlade. Rank-and-file weapons
const DAO = { len: 26, w: 2, curve: 3, edge: '#e8eef6', body: '#8a96a8', guard: '#6a5a3a', gw: 2, hilt: 5, grip: '#3a2414' };
const RUSTY = { len: 24, w: 2, curve: 2, edge: '#c8c0b0', body: '#7a6e60', guard: '#4a3a2a', gw: 2, hilt: 5, grip: '#2a1a10' };
const SPEAR = { len: 9, shaft: 30, w: 2, curve: 0, edge: '#f0f4f8', body: '#9aa4b0', guard: '#c02020', gw: 2, hilt: 12, grip: '#6a4a2a', pommel: '#8a96a4' };
const STAFF = { len: 0, shaft: 34, w: 2, curve: 0, edge: '#c89a5a', body: '#8a6234', guard: '#c89a5a', gw: 1, hilt: 12, grip: '#8a6234', pommel: '#c8a040' };
const CLUB = { len: 14, w: 3, curve: 0, square: true, edge: '#8a6a44', body: '#6a4a2a', back: '#4a3018', guard: '#4a3018', gw: 1, hilt: 4, grip: '#3a2414' };
const SHORT = { len: 16, w: 2, curve: 3, edge: '#e0e4f0', body: '#3a3e4c', guard: '#1a1a22', gw: 1.5, hilt: 3, grip: '#14141a' };
const NEEDLE = { len: 32, w: 1, curve: 0, edge: '#ffffff', body: '#b0b8d0', guard: '#c8a040', gw: 1, hilt: 4, grip: '#4a2a1a' };
const SCIM = { len: 26, w: 2, curve: 5, edge: '#fff4e0', body: '#c8b090', guard: '#c09040', gw: 2, hilt: 4, grip: '#3a2814' };
const BOW = { bow: true, len: 0, w: 1, edge: '#6a4a2a', body: '#6a4a2a', guard: '#6a4a2a', gw: 0, hilt: 0, grip: '#3a2414' };
export const BLADES = { DAO, RUSTY, SPEAR, STAFF, CLUB, SHORT, NEEDLE, SCIM, BOW };

// palette roles: hair, skin, cloak, metal, leather, cloth (see cast.js)
const SKIN = ['#f0b88a', '#c88454', '#8a5430'], SKIN2 = ['#e0a878', '#b07448', '#7a4628'];
export const GRUNTS = {
  pirate: { name: '水寇', pal: P({ hair: hair('#3a3a44', '#24242c', '#16161c'), skin: SKIN2, cloak: ['#3a5a7a', '#22384e', '#1a2c3e'], metal: ['#a0a8b0', '#6a7280', '#4a505a', '#363a42'], leather: ['#2a1e16', '#2a1e16'], cloth: ['#141820', '#2a3444', '#4a5a6e'], eye: '#ffd040' }),
    acc: [['cap', { c: hair('#3a3a44', '#24242c', '#16161c') }], ['headband', { c: ['#c02a2a', '#801818'], len: 6 }], ['stubble', { c: '#1a1414' }]], blade: DAO, pose: 'shoulder' },
  bandit: { name: '山賊', pal: P({ hair: SKIN, skin: SKIN, cloak: ['#6a5034', '#3e2c1c', '#2e2014'], metal: ['#8a8a8e', '#5a5a60', '#3e3e44', '#2c2c30'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1410', '#3e3024', '#5e4a38'], eye: '#ffd040' }),
    acc: [['bald', { c: ['#f8c89a', '#c88454', '#8a5430'] }], ['beard', { c: ['#3a2a20', '#1a1410'] }]], blade: RUSTY, pose: 'shoulder' },
  thug: { name: '地痞', pal: P({ hair: hair('#5a4636', '#3e3026', '#2a2019'), skin: SKIN, cloak: ['#7a6a4a', '#4a3e2a', '#3a301e'], metal: ['#8a7a6a', '#5a4e44', '#3e362e', '#2c2620'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1e1a14', '#4a4030', '#6e604a'], eye: '#f0f0f0' }),
    acc: [['strands', { c: ['#7a6450', '#3e3026'] }], ['stubble', { c: '#2a2018' }]], blade: CLUB, pose: 'shoulder' },
  spear: { name: '槍兵', pal: P({ hair: hair('#2a2420', '#1a1614', '#0e0c0a'), skin: SKIN, cloak: ['#9a2a1a', '#6a160e', '#4a100a'], metal: ['#d8b070', '#a07838', '#6a4c20', '#4a3414'], leather: ['#2a1a10', '#2a1a10'], cloth: ['#1c1410', '#4a3424', '#7a5a3a'], eye: '#ffcc30' }),
    acc: [['zhouhelm', { c: ['#e8c880', '#a88440', '#5a4420', '#e02020'] }], ['collar', { c: ['#e8c880', '#7a2a1a'] }]], blade: SPEAR, pose: 'pole', reach: 58 },
  archer: { name: '弓手', pal: P({ hair: hair('#3a2c20', '#261c14', '#18120c'), skin: SKIN, cloak: ['#4a6a3a', '#2a4022', '#20321a'], metal: ['#a09078', '#6e6250', '#4a4236', '#363026'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#141a10', '#34402a', '#566a44'], eye: '#ffe080' }),
    acc: [['scarf', { c: ['#6a5a3a', '#9a8a5a'], len: 6 }], ['strawhat', { c: ['#c8a868', '#9a7a3e', '#5e4420'] }]], blade: BOW, pose: 'point', ranged: true },
  assassin: { name: '黓門刺客', pal: P({ hair: hair('#2a2230', '#141018', '#0a080e'), skin: ['#e0b090', '#b07a5a', '#7a4a34'], cloak: ['#2a2a3a', '#14141e', '#0e0e16'], metal: ['#6a6a7a', '#44444e', '#2a2a32', '#1e1e24'], leather: ['#14141a', '#14141a'], cloth: ['#08080c', '#1e1e28', '#34344a'], eye: '#ff3a3a' }),
    acc: [['hood', { c: ['#34344a', '#1c1c28', '#0e0e16'] }], ['mask', { c: ['#121218', '#24242e'], tails: false }]], blade: SHORT, pose: 'reverse', fast: true },
  agent: { name: '長城密探', pal: P({ hair: hair('#2a2430', '#18141e', '#0e0a12'), skin: ['#f4e0d0', '#d0b0a0', '#a08070'], cloak: ['#8a5a2a', '#5a3a18', '#462c12'], metal: ['#e0c070', '#a08030', '#6e5420', '#4e3a14'], leather: ['#2a1a0e', '#2a1a0e'], cloth: ['#1a120a', '#4a3420', '#7a5a38'], eye: '#ff4050' }),
    acc: [['eunuchhat', { c: ['#2a1a10', '#a08030', '#c02030'] }]], blade: NEEDLE, pose: 'point', fast: true },
  monk: { name: '毒蛇門徒', pal: P({ hair: hair('#2a3a2a', '#1a241a', '#0e140e'), skin: ['#e8d8c0', '#c0a88c', '#86705a'], cloak: ['#e8f0f0', '#a8c0c0', '#88a0a0'], metal: ['#a0e080', '#5a9a40', '#3a6a28', '#2a4a1c'], leather: ['#1a2a1a', '#1a2a1a'], cloth: ['#0e1a0e', '#2a4a2a', '#5a7a5a'], eye: '#80ff40' }),
    acc: [['hood', { c: ['#c8d8d8', '#8aa0a0', '#4a5a5a'] }], ['mask', { c: ['#3a5a3a', '#5a7a5a'], tails: false }]], blade: { ...SPEAR, edge: '#c8ffb0', body: '#5a9a40', guard: '#3a6a28' }, pose: 'pole', reach: 56 },
  soldier: { name: '長城甲兵', pal: P({ hair: hair('#1a1614', '#100e0c', '#080606'), skin: SKIN2, cloak: ['#2a2a2e', '#141416', '#0e0e10'], metal: ['#7a7a84', '#4a4a52', '#2e2e34', '#202024'], leather: ['#1a1410', '#1a1410'], cloth: ['#0c0c0e', '#26262c', '#40404a'], eye: '#ff6030' }),
    acc: [['zhouhelm', { c: ['#8a8a96', '#4a4a56', '#24242c', '#c02020'] }], ['beard', { c: ['#2a2420', '#141210'] }]], blade: { ...DAO, len: 28, w: 3, body: '#5a6070', edge: '#c8ccd8' }, pose: 'shoulder' },
  sand: { name: '狂沙馬賊', pal: P({ hair: hair('#3a2a1c', '#241a12', '#160f0a'), skin: ['#d89a6a', '#a86a3e', '#6e4224'], cloak: ['#a8643a', '#6a3a1e', '#542c16'], metal: ['#d0a860', '#9a7838', '#6a5020', '#4a3810'], leather: ['#3a2814', '#3a2814'], cloth: ['#241a10', '#54402a', '#8a7048'], eye: '#ffe6a0' }),
    acc: [['turban', { c: ['#e8d0a0', '#c0a070', '#8a6a3c', '#2060c0'] }], ['mask', { c: ['#8a6a4a', '#a88a5a'] }]], blade: SCIM, pose: 'side' },
  thief: { name: '小偷', pal: P({ hair: hair('#3a3028', '#241e18', '#16120e'), skin: SKIN, cloak: ['#5a5a4a', '#36362c', '#2a2a22'], metal: ['#8a8a7a', '#5a5a4e', '#3e3e36', '#2c2c26'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1a14', '#3a3a2e', '#5a5a48'], eye: '#f0f0f0' }),
    acc: [['cap', { c: hair('#3a3028', '#241e18', '#16120e') }], ['mask', { c: ['#3a3a30', '#5a5a4a'] }]], blade: SHORT, pose: 'reverse', fast: true },
};
// rank-and-file stats (chapter scaling in game.js). kind: human / beast; ai: melee / spear / archer / fast / beast
export const ETYPES = {
  pirate: { kind: 'human', ai: 'melee', hp: 42, atk: 8, spd: 58, exp: 10, gold: 6 },
  bandit: { kind: 'human', ai: 'melee', hp: 48, atk: 9, spd: 52, exp: 12, gold: 7 },
  thug: { kind: 'human', ai: 'melee', hp: 34, atk: 7, spd: 60, exp: 8, gold: 8, flee: 0.6 },
  spear: { elite: true, kind: 'human', ai: 'spear', hp: 58, atk: 11, spd: 46, exp: 15, gold: 9 },
  archer: { kind: 'human', ai: 'archer', hp: 34, atk: 9, spd: 50, exp: 13, gold: 8 },
  assassin: { kind: 'human', ai: 'fast', hp: 38, atk: 10, spd: 82, exp: 16, gold: 10 },
  agent: { kind: 'human', ai: 'fast', hp: 48, atk: 11, spd: 76, exp: 18, gold: 12 },
  monk: { elite: true, kind: 'human', ai: 'spear', hp: 64, atk: 11, spd: 48, exp: 18, gold: 9 },
  soldier: { elite: true, kind: 'human', ai: 'melee', hp: 66, atk: 12, spd: 54, exp: 20, gold: 12 },
  sand: { elite: true, kind: 'human', ai: 'melee', hp: 50, atk: 10, spd: 64, exp: 15, gold: 11 },
  thief: { kind: 'human', ai: 'thief', hp: 30, atk: 6, spd: 90, exp: 10, gold: 0 },
  wolf: { kind: 'beast', ai: 'beast', sprite: 'wolfGrey', hp: 30, atk: 8, spd: 95, exp: 9, gold: 0, name: '山狼' },
  wwolf: { kind: 'beast', ai: 'beast', sprite: 'wolf', hp: 40, atk: 10, spd: 100, exp: 12, gold: 0, name: '雪狼' },
  dog: { kind: 'beast', ai: 'beast', sprite: 'hound', hp: 24, atk: 6, spd: 88, exp: 6, gold: 0, name: '野狗' },
};

// ---- bosses: 天宇布袋戲's villains and the five lords of the peaks, with what they say, how they fight and how it ends.
// mvNames: the calligraphy card shown when a move begins — only for moves the sources name; styles: how a move looks
const VIL = Object.fromEntries(VILLAINS.map((v) => [v.id, v]));
export const BOSSES = {
  guijian: { v: 'guijian', hp: 300, atk: 12, spd: 70, moves: ['slash', 'dash', 'slash'], ults: [{ type: 'rush', name: '〔鬼劍三連〕', tag: 'guard', n: 3, col: '#40ff90' }, { type: 'barrage', name: '〔青煙鬼火〕', tag: 'reflect', n: 4, volleys: 2, col: '#40ff90' }], fate: 'cut', music: 'boss2', exp: 120, gold: 120,
    line: ['紅色的書生？', '長城要的岸，沒人擋得住。'], drop: 'token1' },
  kaiyan: { v: 'kaiyan', hp: 420, atk: 14, spd: 72, moves: ['slash', 'summon', 'leap'], ults: [{ type: 'quake', name: '〔不停刀浪〕', tag: 'jump', waves: 3, col: '#ff5030' }, { type: 'rush', name: '〔開眼連斬〕', tag: 'guard', n: 3, col: '#ff3020' }], fate: 'cut', music: 'boss', exp: 180, gold: 150, summon: 'bandit',
    line: ['我的刀睜開了眼，', '就不會再停。'], drop: 'token2' },
  tubaijie: { v: 'tubaijie', hp: 460, atk: 15, spd: 74, moves: ['darts', 'slash', 'cloud'], ults: [{ type: 'barrage', name: '〔百蛇噴毒〕', tag: 'reflect', n: 5, volleys: 3, col: '#80ff40' }, { type: 'rain', name: '〔萬蛇落〕', tag: 'reflect', style: 'snake', n: 6, waves: 3, col: '#80ff40' }, { type: 'nova', name: '〔蛇毒瘴〕', tag: 'dodge', r: 140, col: '#80ff40' }], fate: 'flee', music: 'boss2', exp: 240, gold: 220, dartCol: '#80ff40',
    line: ['龍族的味道……', '蛇，最恨龍。'], drop: 'antidote' },
  zuidao: { v: 'zuidao', hp: 520, atk: 17, spd: 90, moves: ['teleport', 'dash', 'darts'], ults: [{ type: 'rush', name: '〔醉步連刀〕', tag: 'guard', n: 4, speed: 600, col: '#ff3a4a' }, { type: 'barrage', name: '〔醉灑飛刀〕', tag: 'reflect', n: 6, volleys: 2, spread: 0.12, col: '#ff3a4a' }], fate: 'cut', music: 'boss', exp: 300, gold: 260,
    line: ['醉裡出刀，', '醒來收屍。'], drop: 'ledger' },
  wanlijiang: { v: 'wanlijiang', hp: 640, atk: 18, spd: 80, moves: ['slash', 'teleport', 'leap'], ults: [{ type: 'nova', name: '〔陰風蝕骨〕', tag: 'dodge', r: 150, col: '#5aff8a' }, { type: 'barrage', name: '〔太陰鬼燐〕', tag: 'reflect', n: 5, volleys: 2, col: '#5aff8a' }], fate: 'kneel', music: 'boss2', exp: 380, gold: 320, unmask: 'fuduo',
    line: ['本皇乃南嶽太陰地皇，', '擅闖者，死。'], drop: 'letter' },
  fuduo: { v: 'fuduo', hp: 640, atk: 18, spd: 84, moves: ['darts', 'leap', 'slash', 'darts'], styles: { darts: 'thread' }, bindDarts: true, dartCol: '#7aff9a', ults: [{ type: 'barrage', name: '散元線', canon: true, tag: 'reflect', style: 'thread', bind: true, n: 5, volleys: 3, col: '#7aff9a' }, { type: 'rush', name: '〔駝影撞山〕', tag: 'guard', n: 3, col: '#7aff9a' }, { type: 'nova', name: '〔剝皮陰風〕', tag: 'dodge', r: 160, col: '#5aff8a' }], fate: 'kneel', music: 'boss2', exp: 0, gold: 0 },
  gududu: { v: 'gududu', hp: 760, atk: 20, spd: 72, moves: ['slash', 'qi', 'dash', 'swords'], ults: [{ type: 'rain', name: '冰錐穿心', canon: true, tag: 'reflect', style: 'ice', n: 7, waves: 3, col: '#7ae8ff' }, { type: 'rush', name: '冰霜衝元', canon: true, tag: 'guard', n: 3, col: '#7ae8ff' }, { type: 'giant', name: '凍霜冰劍', canon: true, tag: 'reflect', style: 'ice', col: '#7ae8ff' }, { type: 'barrage', name: '冷蛇飛鳳劍招', canon: true, tag: 'reflect', style: 'ice', n: 6, volleys: 3, col: '#7ae8ff', phase2: true }], fate: 'kneel', music: 'boss', exp: 460, gold: 360,
    styles: { qi: 'ice', swords: 'ice' },
    line: ['龍族的人，', '也敢踏我銀色極地？'], drop: 'sutra' },
  tianhuang: { v: 'tianhuang', hp: 820, atk: 21, spd: 78, moves: ['spin', 'qi', 'dash', 'leap', 'swords'], ults: [{ type: 'giant', name: '天地雙掛', canon: true, tag: 'reflect', n: 2, col: '#ffe6a0' }, { type: 'beam', name: '右開天左闢地．開天闢地一貫長虹', canon: true, tag: 'jump', tele: 1.3, col: '#fff0b0', style: 'rainbow' }, { type: 'barrage', name: '日月並行', canon: true, tag: 'reflect', style: 'sunmoon', n: 3, volleys: 3, col: '#ffd060' }, { type: 'quake', name: '倒行沌波', canon: true, tag: 'jump', inward: true, waves: 3, col: '#ffe6a0' }, { type: 'rain', name: '急凍梅花雪裡不凋', canon: true, tag: 'reflect', style: 'plum', n: 8, waves: 3, col: '#ffd0e0', phase2: true }], fate: 'leave', music: 'final', exp: 520, gold: 0,
    styles: { qi: 'sunmoon', swords: 'plum' },
    line: ['要本皇出關，', '先讓我看你的紅雲。'] },
  xiangjiuling: { v: 'xiangjiuling', hp: 860, atk: 22, spd: 86, moves: ['thrust', 'qi', 'darts', 'spin', 'summon', 'swords'], ults: [{ type: 'rain', name: '神兵壓境', canon: true, tag: 'reflect', style: 'blades', n: 7, waves: 3, col: '#5af0d0' }, { type: 'legion', name: '重兵出境', canon: true, tag: 'guard', summon: 'spear', col: '#5af0d0' }, { type: 'barrage', name: '破霞掌箭', canon: true, tag: 'reflect', style: 'palm', n: 5, volleys: 3, col: '#5af0d0' }, { type: 'giant', name: '開天撥雲手', canon: true, tag: 'reflect', style: 'palm', col: '#5af0d0' }, { type: 'rush', name: '通真穴手', canon: true, tag: 'guard', n: 3, col: '#5af0d0' }, { type: 'nova', name: '風捲殘霞', canon: true, tag: 'dodge', r: 170, col: '#5af0d0', phase2: true }], fate: 'kneel', music: 'boss2', exp: 560, gold: 420, summon: 'spear',
    styles: { qi: 'palm', darts: 'palm', swords: 'blades' }, dartCol: '#5af0d0',
    line: ['蒼宇法庭，梵天宮在此。', '堂下何人，報上名來。'], drop: 'seal' },
  mokong: { v: 'mokong', hp: 900, atk: 23, spd: 88, moves: ['teleport', 'qi', 'dash', 'teleport'], ults: [{ type: 'rush', name: '萬幻魔體', canon: true, tag: 'guard', n: 4, speed: 620, col: '#e070ff' }, { type: 'beam', name: '〔五彩魔光〕', tag: 'jump', col: '#ff60ff' }, { type: 'quake', name: '〔魔空裂地〕', tag: 'jump', waves: 3, col: '#e070ff' }], fate: 'leave', music: 'boss', exp: 600, gold: 400,
    styles: { qi: 'palm' },
    line: ['真佛？呵呵——', '那張臉，我也戴過。'] },
  yin_m: { v: 'yin_m', hp: 1050, atk: 25, spd: 70, moves: ['slash', 'qi', 'dash', 'slash'], ults: [{ type: 'giant', name: '浩力原掌', canon: true, tag: 'reflect', style: 'palm', col: '#c880ff' }, { type: 'barrage', name: '〔銀面劍幕〕', tag: 'reflect', n: 5, volleys: 3, col: '#c880ff' }], fate: 'kneel', music: 'boss', exp: 700, gold: 500, unmask: 'yin',
    styles: { qi: 'palm' },
    line: ['……', '長城之門，不容踏入。'] },
  yin: { v: 'yin', hp: 1050, atk: 25, spd: 74, moves: ['slash', 'qi', 'spin', 'dash', 'swords'], ults: [{ type: 'giant', name: '浩力原掌', canon: true, tag: 'reflect', style: 'palm', col: '#c880ff' }, { type: 'rain', name: '皇室大千', canon: true, tag: 'reflect', style: 'blades', n: 8, waves: 3, col: '#ffd060' }, { type: 'rush', name: '〔刀劍雙修〕', tag: 'guard', n: 3, col: '#c880ff' }, { type: 'nova', name: '〔古皇威壓〕', tag: 'dodge', r: 170, col: '#c880ff' }], fate: 'kneel', music: 'boss', exp: 0, gold: 0,
    styles: { qi: 'palm', swords: 'blades' } },
  lanxia: { v: 'lanxia', hp: 1300, atk: 27, spd: 84, moves: ['qi', 'teleport', 'dash', 'slash', 'swords'], ults: [{ type: 'barrage', name: '藍光扇', canon: true, tag: 'reflect', style: 'wind', n: 5, volleys: 3, col: '#5ac8ff' }, { type: 'giant', name: '〔張扇天風〕', tag: 'reflect', style: 'wind', col: '#5ac8ff' }, { type: 'rain', name: '〔扇影千羽〕', tag: 'reflect', style: 'feather', n: 8, waves: 3, col: '#8ec4ff' }, { type: 'nova', name: '〔合扇問天〕', tag: 'dodge', r: 180, col: '#5ac8ff' }, { type: 'beam', name: '〔一扇開六度〕', tag: 'jump', col: '#5ac8ff', phase2: true }], fate: 'kneel', music: 'final', exp: 0, gold: 0, final: true,
    styles: { qi: 'wind' },
    line: ['合扇不問事，', '張扇渡天宇。'] },
};
export function bossSpec(id) { const B = BOSSES[id]; return { ...VIL[B.v], ...B, id }; }

const RED_KID = ['#ffffff', '#c8303a', '#7a1018'];   // 小星: his father's red-and-white hair
// ---- townsfolk on the hero sheet, dressed as people of the 江湖: crossed-collar robes with sashes, 短打 and aprons,
// 官服 and 烏紗帽, 袈裟, buns with pins and flowers; canes, fans, hammers, abacuses, baskets and medicine boxes.
// folk(): the palette from a robe, an under-robe, a trim and a belt colour; the metal plates of the sheet take the
// robe's own colours, so nobody wears armour. Looks are this game's unless the README says they are sourced.
const sh = (c, k) => { const n = parseInt(c.slice(1), 16), a = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return '#' + a.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join(''); };
const HAIR = { black: ['#4a4652', '#2a2630', '#16141a'], grey: ['#b8b8c0', '#8a8a92', '#5a5a62'], white: ['#ffffff', '#c8c8d0', '#8a8a94'], brown: ['#6a5442', '#4a3a2c', '#2e241a'] };
const SKINS = { fair: ['#ffe4cc', '#ebb496', '#b07c64'], warm: ['#f0b88a', '#c88454', '#8a5430'], tan: ['#e0a878', '#b07448', '#7a4628'] };
const HEAD = {
  knot: (h, pin) => [['cap', { c: h }], ['topknot', { c: [h[0], h[1]], pin }]],
  lady: (h, pin, fl) => [['longhair', { c: h, len: 14 }], ['cap', { c: h }], ['bun', { c: h }], ['hairpin', { c: [pin || '#ffd060', '#ff5a7a'] }], ...(fl ? [['flower', { c: fl }]] : []), ['lips', { c: '#d0303a' }]],
  scholar: (h, cap) => [['cap', { c: h }], ['scholarcap', { c: cap }]],
  monk: () => [['bald', { c: ['#fcdcbc', '#b8846a', '#7e5444'] }], ['monkdots', { c: '#a8664c' }]],
  wrap: (h, cl) => [['cap', { c: h }], ['kerchief', { c: cl }]],
  straw: (h) => [['cap', { c: h }], ['strawhat', { c: ['#e6c47a', '#b48a42', '#6e4c22'] }]],
  child: (h, rb) => [['cap', { c: h }], ['twinbuns', { c: [h[0], h[1]], ribbon: rb }]],
  dao: (h, cr) => [['cap', { c: h }], ['topknot', { c: [h[0], h[1]] }], ['taoguan', { c: cr }]],
};
function folk(name, o) {
  const hair = o.hair || HAIR.black, trim = o.trim || sh(o.robe, 0.45), under = o.under || sh(o.robe, -0.35);
  return { name, noseFix: true, pose: o.pose || 'down', unarmed: !o.blade, blade: o.blade,
    pal: { hair, skin: o.skin || SKINS.warm, cloak: [sh(o.robe, 0.22), o.robe, sh(o.robe, -0.28)], metal: [sh(o.robe, 0.3), sh(o.robe, 0.08), sh(o.robe, -0.2), sh(o.robe, -0.38)],
      leather: [o.belt || '#2a1c14', o.belt || '#2a1c14'], cloth: [sh(under, -0.5), under, sh(under, 0.3)], eye: o.eye || '#2a1a14' },
    acc: [...o.head, ...(o.robeCollar === false ? [] : [['collar', { c: [trim, o.sash === undefined ? sh(o.robe, -0.45) : o.sash] }]]), ...(o.acc || [])] };
}
// things in hand
const CANE = { len: 0, shaft: 26, w: 2, curve: 0, edge: '#8a6234', body: '#6a4a24', guard: '#8a6234', gw: 1, hilt: 3, grip: '#6a4a24', pommel: '#c8a040' };
const HAMMER = { len: 5, shaft: 11, w: 5, curve: 0, square: true, edge: '#9aa0aa', body: '#5a606a', back: '#3a4048', guard: '#5a606a', gw: 0, hilt: 3, grip: '#6a4a24' };
const WHISK = { len: 10, shaft: 6, w: 3, wave: 0.6, edge: '#ffffff', body: '#e8e4dc', guard: '#c8a040', gw: 1, hilt: 3, grip: '#8a6234' };
const WOODSWORD = { len: 22, w: 2, curve: 0, square: true, edge: '#d8b880', body: '#a07840', guard: '#6a4a24', gw: 1.5, hilt: 4, grip: '#4a2a14' };
const SWORD = (glow) => ({ len: 32, w: 2, curve: 0, edge: '#f0f4f8', body: '#8a96a4', guard: '#c8a040', gw: 2, hilt: 5, grip: '#3a2010', tassel: glow || '#c02020' });
const DAOB = { len: 26, w: 2, curve: 3, edge: '#e8eef6', body: '#8a96a8', guard: '#c8a040', gw: 2, hilt: 5, grip: '#2a1a10', tassel: '#d02020' };
const FANB = (c) => ({ fan: true, len: 13, spread: 2.4, rib: '#6a4a24', ribL: '#8a6a3a', silk: [c, sh(c, 0.3)], rim: '#ffffff', motif: '#2a2a3a', pin: '#ffd060' });
const BOWB = { bow: true, len: 0, w: 1, edge: '#6a4a2a', body: '#6a4a2a', guard: '#6a4a2a', gw: 0, hilt: 0, grip: '#3a2414' };
const SICKLE = { len: 12, shaft: 8, w: 2, curve: 7, edge: '#f4ecd8', body: '#d8ccb0', guard: '#7a6e58', gw: 1.5, hilt: 6, grip: '#e8dcc0' };

export const NPC_CHARS = {
  // 白沙渡
  f_yinhe: folk('銀河行', { hair: HAIR.white, robe: '#2a3a7a', trim: '#e8c860', head: HEAD.knot(HAIR.white, '#e8c860'), acc: [['crown', { c: ['#fff0b0', '#d8b040', '#7a5a20'] }], ['longbeard', { c: ['#ffffff', '#b8b8c0'] }]], blade: CANE, skin: SKINS.fair }),
  f_gu: folk('顧馡雲', { robe: '#e86a8a', under: '#fff0f4', head: HEAD.child(HAIR.black, '#ff5a7a'), acc: [['lips', { c: '#d0303a' }]], blade: WOODSWORD, skin: SKINS.fair }),
  npc_wangling: folk('一劍忘齡', { hair: HAIR.white, robe: '#5a6a5a', trim: '#d8dcc8', head: HEAD.knot(HAIR.white), acc: [['longbeard', { c: ['#f4f4f8', '#b8b8c0'] }]], blade: { len: 30, w: 2, curve: 0, edge: '#d8dce0', body: '#7a8088', guard: '#8a6a3a', gw: 2, hilt: 5, grip: '#3a2010', rings: '#1a1a1a' }, skin: SKINS.warm }),
  npc_qian: folk('千少一九九九', { hair: ['#6a5a6a', '#3e3242', '#24202a'], robe: '#d0406a', under: '#ffd0dc', trim: '#ffe0e8', head: [['strands', { c: ['#8a7a8a', '#3e3242'] }], ['cap', { c: ['#6a5a6a', '#3e3242', '#24202a'] }]], acc: [['sleepy', { c: '#3a2420' }], ['pipe', { c: ['#8a5a2a', '#ff6a8a'] }]], skin: SKINS.fair }),
  // 青石村
  f_yu: folk('玉姣容', { robe: '#9a8ab8', under: '#f0ecf8', trim: '#ffffff', head: HEAD.lady(HAIR.black, '#e8f0ff'), skin: SKINS.fair }),
  f_changsheng: folk('長生竹', { robe: '#4a7a3a', under: '#c8b890', head: HEAD.wrap(HAIR.black, ['#6a8a4a', '#3a5a2a']), acc: [['stubble', { c: '#2a2018' }], ['basket', { c: ['#c8a868', '#8a6a3a', '#e8d8a0'] }]], blade: BOWB, pose: 'point' }),
  npc_quan: folk('血指老人', { hair: HAIR.white, robe: '#7a2a2a', trim: '#e8d8c0', head: HEAD.knot(HAIR.white), acc: [['beard', { c: ['#ffffff', '#b8b8c0'] }]], blade: CANE }),
  f_siya: folk('思雅嫻', { robe: '#3a9a8a', under: '#e8fff8', trim: '#ffffff', head: HEAD.lady(HAIR.black, '#c8fff0', ['#ffffff', '#ffd060']), acc: [['basket', { c: ['#8a5a2a', '#5a3a1a', '#c08a4a'], box: '#d02020' }]], skin: SKINS.fair }),
  f_yun: folk('雲瀟灑', { robe: '#5a8ac8', under: '#e8f0ff', head: HEAD.knot(HAIR.black, '#ffffff'), acc: [['apron', { c: ['#f0ece0', '#c8c0b0'] }]], skin: SKINS.fair }),
  // 柳河集
  f_atu: folk('阿圖', { robe: '#8a6a4a', under: '#d8c8a8', head: HEAD.wrap(HAIR.black, ['#3a5a8a', '#24385a']), acc: [['basket', { c: ['#c8a868', '#8a6a3a', '#6ac040'] }]], skin: SKINS.tan, sash: '#3a5a8a' }),
  npc_zhao: folk('洪包通', { robe: '#1e1e28', under: '#3a3a4a', trim: '#d02020', sash: '#d02020', head: [['cap', { c: HAIR.black }], ['butou', { c: ['#121218', '#e02020'] }]], acc: [['stubble', { c: '#2a2018' }]], blade: DAOB }),
  f_moyan: folk('莫言悔', { hair: HAIR.grey, robe: '#5a4a6a', trim: '#c8b8e0', head: HEAD.wrap(HAIR.grey, ['#2a2a3a', '#14141e']), acc: [['goatee', { c: ['#c8c8d0', '#8a8a92'] }], ['basket', { c: ['#8a5a2a', '#5a3a1a', '#c08a4a'], box: '#40c060' }]] }),
  npc_ran: folk('冉七', { hair: HAIR.grey, robe: '#6a5a4a', head: [['longhair', { c: HAIR.grey, len: 10 }], ['cap', { c: HAIR.grey }]], acc: [['blindfold', { c: ['#2a2420', '#5a4a3a'] }], ['goatee', { c: ['#b8b8c0', '#8a8a92'] }]] }),
  npc_dojo: folk('天涯舞劍塵', { robe: '#e8e0d0', under: '#3a3a44', trim: '#3a3a44', sash: '#2a2a34', head: [['ponytail', { c: HAIR.black, len: 11, ribbon: '#e8e0d0' }], ['cap', { c: HAIR.black }]], blade: SWORD('#e8e0d0'), skin: SKINS.fair }),
  f_hanlong: folk('憨龍', { robe: '#6a4a3a', under: '#c8a888', head: HEAD.monk(), acc: [['stubble', { c: '#2a2018' }], ['apron', { c: ['#5a3a2a', '#3a2418'] }]], blade: HAMMER, skin: SKINS.tan, robeCollar: false }),
  f_huarong: folk('華容嫣然', { robe: '#f070a0', under: '#fff0f8', trim: '#ffffff', head: HEAD.lady(HAIR.black, '#ffd060', ['#ff3a6a', '#ffe060']), skin: SKINS.fair }),
  f_guanjiu: folk('管九', { robe: '#7a6a3a', under: '#e8dcc0', head: HEAD.wrap(HAIR.black, ['#c8a040', '#8a6a20']), acc: [['apron', { c: ['#f0ece0', '#c8c0b0'] }], ['abacus', { c: ['#6a3a1a', '#e8d8b0'] }]] }),
  // 烏篷鎮
  f_qiannian: folk('千年蘭', { robe: '#8a3ab0', under: '#3ab0a0', trim: '#ffd060', sash: '#ffd060', head: [...HEAD.lady(HAIR.black, '#ffd060'), ['strawhat', { c: ['#e6c47a', '#b48a42', '#6e4c22'] }]], blade: SWORD('#8a3ab0'), skin: SKINS.fair }),
  f_du: folk('杜鳳兒', { robe: '#f0f4f8', under: '#5a8ac8', trim: '#3a6aa8', sash: '#3a6aa8', head: HEAD.scholar(HAIR.black, ['#3a5a8a', '#1c2c4a', '#0c1424']), blade: FANB('#e8f0ff'), skin: SKINS.fair }),
  f_nangong: folk('南宮秋', { robe: '#4a4a52', under: '#7a7a82', head: HEAD.straw(HAIR.black), acc: [['stubble', { c: '#1a1410' }]], blade: CANE }),
  npc_zhou: folk('白香禮', { robe: '#b02028', under: '#e8d8c0', trim: '#ffd060', sash: '#ffd060', head: [['cap', { c: HAIR.black }], ['wusha', { c: ['#121218', '#3a3a48'] }]], acc: [['goatee', { c: ['#3a3a40', '#1a1a20'] }]], skin: SKINS.fair }),
  f_yangsheng: folk('養生主', { hair: HAIR.grey, robe: '#a8b890', under: '#f0f0e0', head: HEAD.dao(HAIR.grey, ['#e8d8a0', '#8a7a4a']), acc: [['apron', { c: ['#f0ece0', '#c8c0b0'] }], ['beard', { c: ['#d8d8e0', '#9a9aa2'] }]] }),
  // 南嶽關
  f_dong: folk('董萬金', { robe: '#c89020', under: '#7a2a1a', trim: '#fff0b0', sash: '#7a2a1a', head: HEAD.scholar(HAIR.black, ['#7a2a1a', '#4a160e', '#2a0a06']), acc: [['goatee', { c: ['#2a2420', '#141210'] }], ['abacus', { c: ['#3a1a0a', '#ffd060'] }]] }),
  npc_vet: folk('憫世生', { hair: HAIR.grey, robe: '#6a3a2a', under: '#8a6a4a', trim: '#c8a060', head: HEAD.wrap(HAIR.grey, ['#a02020', '#6a1010']), acc: [['eyepatch', { c: '#0c0a0c' }], ['stubble', { c: '#6a6a70' }]], blade: { len: 9, shaft: 30, w: 2, curve: 0, edge: '#f0f4f8', body: '#9aa4b0', guard: '#c02020', gw: 2, hilt: 12, grip: '#6a4a2a', pommel: '#8a96a4' }, pose: 'pole' }),
  npc_han: folk('正聯會長', { robe: '#2a5a4a', under: '#d8d0b8', trim: '#e8c860', head: HEAD.knot(HAIR.black, '#e8c860'), acc: [['crown', { c: ['#fff0b0', '#d8b040', '#7a5a20'] }], ['beard', { c: ['#2a2420', '#141210'] }]], blade: SWORD('#e8c860') }),
  f_yihaohan: folk('一好漢', { robe: '#5a4a3a', under: '#b89878', head: HEAD.wrap(HAIR.black, ['#3a3a3a', '#1a1a1a']), acc: [['beard', { c: ['#2a2420', '#141210'] }], ['apron', { c: ['#4a3a2a', '#2a2018'] }]], blade: HAMMER, skin: SKINS.tan, robeCollar: false }),
  f_laozhu: folk('老祝', { hair: HAIR.grey, robe: '#6a6a5a', under: '#d8d0c0', head: HEAD.knot(HAIR.grey), acc: [['apron', { c: ['#f0ece0', '#c8c0b0'] }], ['goatee', { c: ['#c8c8d0', '#8a8a92'] }]], blade: CANE }),
  // 雪莊
  npc_tianzhen: folk('小天真', { robe: '#8a5a2a', under: '#e8d8b8', head: [['cap', { c: HAIR.brown }], ['topknot', { c: [HAIR.brown[0], HAIR.brown[1]], pin: '#e8d8b8' }]], blade: SICKLE, skin: SKINS.warm }),
  f_wanyue: folk('彎月狐', { robe: '#6a4a2a', under: '#a88a6a', head: HEAD.wrap(HAIR.brown, ['#8a6a4a', '#5a4428']), acc: [['stubble', { c: '#2a2018' }]], blade: BOWB, pose: 'point' }),
  f_meng: folk('夢雨涵', { robe: '#f4ecdc', under: '#e8c868', trim: '#e8c868', sash: '#c8a040', head: HEAD.lady(HAIR.black, '#ffffff', ['#ffffff', '#ffd060']), acc: [['beads', { c: ['#8a5a2a', '#c8a040', '#ffd060'] }]], skin: SKINS.fair }),
  npc_monk: folk('不像僧', { robe: '#d87a1a', under: '#8a2a1a', trim: '#ffd060', sash: '#8a2a1a', head: HEAD.monk(), acc: [['beard', { c: ['#f0f0f4', '#b0b0b8'] }], ['beads', { c: ['#3a1a10', '#6a3a1a', '#e0c060'] }]], skin: ['#ecc4a0', '#b8846a', '#7e5444'] }),
  f_huasha: folk('花紗', { robe: '#c8283a', under: '#ffe0e8', trim: '#ffd060', head: HEAD.lady(HAIR.black, '#ffd060', ['#ff80b0', '#ffffff']), skin: SKINS.fair }),
  // 梵天宮
  f_luoque: folk('羅雀', { robe: '#2a3050', under: '#c8c0a0', trim: '#e8d8a0', head: HEAD.dao(HAIR.black, ['#e8d8a0', '#8a7a4a']), acc: [['goatee', { c: ['#2a2420', '#141210'] }]], blade: WHISK }),
  f_shuang: folk('霜月嬋', { robe: '#b8c0f0', under: '#ffffff', trim: '#ffffff', head: HEAD.lady(HAIR.black, '#e8f4ff', ['#ffffff', '#c8e0ff']), blade: FANB('#c8d8ff'), skin: SKINS.fair }),
  f_xiaoxing: folk('上官星', { robe: '#e04a3a', under: '#fff0e0', trim: '#ffd060', head: [['cap', { c: RED_KID }], ['topknot', { c: [RED_KID[0], RED_KID[1]], pin: '#ffd060' }]], skin: SKINS.fair }),
  f_yizhimei: folk('一枝梅', { robe: '#4a4a5a', under: '#c8b8a8', head: HEAD.wrap(HAIR.black, ['#e86a8a', '#a03a5a']), acc: [['stubble', { c: '#1a1410' }], ['apron', { c: ['#4a3a2a', '#2a2018'] }]], blade: HAMMER, robeCollar: false }),
  f_feiyun: folk('緋雲', { robe: '#e0405a', under: '#fff0f0', trim: '#ffffff', head: HEAD.lady(HAIR.black, '#ffffff', ['#ffffff', '#ff6080']), acc: [['apron', { c: ['#f8f0e8', '#d8c8c0'] }]], skin: SKINS.fair }),
  // 藏神秘 (江湖閒人, 五花衣): a hooded cloak in five colours, a gauze veil
  npc_zang: { name: '藏神秘', noseFix: true, unarmed: true, pal: { hair: HAIR.brown, skin: SKINS.warm, cloak: ['#8a5ab0', '#5a2a7a', '#3a1458'], metal: ['#ffd040', '#2a8a5a', '#c84a2a', '#3a6ac8'], leather: ['#3a2a14', '#3a2a14'], cloth: ['#1a1410', '#2a6a4a', '#e0c040'], eye: '#ffe080' },
    acc: [['hood', { c: ['#a06ad0', '#5a2a7a', '#2a0e48'] }], ['veil', { c: '#1a1424' }], ['collar', { c: ['#ffd040', '#2a8a5a'] }]] },
};

// ---- each townsman's build and stance (render.js drawFolk). h: feet to chin (the heroes' is 30), sw: half the shoulders,
// belly, stoop, short (短打 instead of a long robe), stance (the idle pose and its loop), salute (抱拳 when the hero is near)
const BODIES = {
  f_yinhe: { h: 26, sw: 5, stoop: 3, stance: 'cane' },                      // an old diplomat, bent over his cane
  f_gu: { h: 17, sw: 3, stance: 'fidget', short: true },                   // a girl, bouncing with her wooden sword
  npc_wangling: { h: 31, sw: 4, stance: 'hilt', salute: true },            // thin old swordsman, hand on his old sword
  npc_qian: { h: 29, sw: 6, belly: 3, stance: 'pipe' },                    // the idler, puffing his flower pipe
  f_yu: { h: 28, sw: 4, stance: 'clasp' },
  f_changsheng: { h: 33, sw: 5, stance: 'hold', short: true },             // a tall hunter with his bow
  npc_quan: { h: 24, sw: 4, stoop: 3, stance: 'cane' },                    // shrunken with age
  f_siya: { h: 28, sw: 4, stance: 'clasp' },
  f_yun: { h: 30, sw: 5, belly: 2, stance: 'wipe' },                       // innkeeper wiping a table
  f_atu: { h: 26, sw: 6, belly: 1, stance: 'fidget', short: true },        // short and stout, childlike
  npc_zhao: { h: 31, sw: 6, stance: 'hilt', salute: true },                // the constable, hand on his 刀
  f_moyan: { h: 28, sw: 4, stoop: 1, stance: 'behind' },                   // a bony doctor, hands behind his back
  npc_ran: { h: 29, sw: 4, stance: 'still' },                              // blind, head tilted to listen
  npc_dojo: { h: 33, sw: 5, stance: 'hilt', salute: true },                // tall young swordsman
  f_hanlong: { h: 34, sw: 8, belly: 1, stance: 'hammer', short: true },    // the big lug at the anvil
  f_huarong: { h: 27, sw: 4, stance: 'clasp' },
  f_guanjiu: { h: 28, sw: 7, belly: 4, stance: 'abacus' },                 // round innkeeper counting
  f_qiannian: { h: 30, sw: 4, stance: 'pole' },                            // the boatwoman with her pole
  f_du: { h: 31, sw: 4, stance: 'fan' },                                   // thin scholar fanning (吟詩搖扇)
  f_nangong: { h: 30, sw: 4, stoop: 1, stance: 'cane' },                   // the watchman's stick
  npc_zhou: { h: 30, sw: 6, belly: 2, stance: 'behind' },                  // the magistrate, hands behind his back
  f_yangsheng: { h: 29, sw: 6, belly: 3, stance: 'wipe' },
  f_dong: { h: 28, sw: 8, belly: 5, stance: 'abacus' },                    // the fat merchant and his abacus
  npc_vet: { h: 31, sw: 6, stance: 'hold', short: true },                  // veteran with his spear
  npc_han: { h: 33, sw: 6, stance: 'fold', salute: true },                 // arms folded at the pass
  f_yihaohan: { h: 32, sw: 7, stance: 'hammer', short: true },
  f_laozhu: { h: 25, sw: 4, stoop: 3, stance: 'cane' },                    // the old servant on his cane
  npc_tianzhen: { h: 18, sw: 3, stance: 'fidget', short: true, seed: 2 },  // a boy with a sickle too big for him
  f_wanyue: { h: 31, sw: 5, stance: 'hold', short: true },
  f_meng: { h: 29, sw: 4, stance: 'pray' },                                // 紅雲's wife, praying with her beads
  npc_monk: { h: 30, sw: 6, belly: 2, stance: 'pray' },                    // the monk at prayer
  f_huasha: { h: 28, sw: 5, stance: 'clasp' },
  f_luoque: { h: 29, sw: 4, stoop: 1, stance: 'hold' },                    // the fortune teller with his fly-whisk
  f_shuang: { h: 30, sw: 4, stance: 'fan' },
  f_xiaoxing: { h: 19, sw: 3, stance: 'fidget', short: true, seed: 4 },    // 小星, a boy who will not stand still
  f_yizhimei: { h: 31, sw: 6, stance: 'hammer', short: true },
  f_feiyun: { h: 28, sw: 4, stance: 'wipe' },
  npc_zang: { h: 30, sw: 6, stance: 'sway' },                              // swaying in his cloak
};
for (const k in BODIES) NPC_CHARS[k].build = BODIES[k];   // (not .body: buildChar uses that name for the headless sprite)
