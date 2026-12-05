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
  spear: { name: '槍兵', pal: P({ hair: hair('#2a2420', '#1a1614', '#0e0c0a'), skin: SKIN, cloak: ['#7a2a1a', '#4a160e', '#3a100a'], metal: ['#b8c0c8', '#7a8490', '#525a64', '#3a4048'], leather: ['#2a1a10', '#2a1a10'], cloth: ['#14181c', '#3a424a', '#6a747e'], eye: '#ffcc30' }),
    acc: [['helmet', { c: ['#b8c0c8', '#7a8490', '#3a4048'], plume: ['#c01818', '#ff4a3a'] }]], blade: SPEAR, pose: 'pole', reach: 58 },
  archer: { name: '弓手', pal: P({ hair: hair('#3a2c20', '#261c14', '#18120c'), skin: SKIN, cloak: ['#4a6a3a', '#2a4022', '#20321a'], metal: ['#a09078', '#6e6250', '#4a4236', '#363026'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#141a10', '#34402a', '#566a44'], eye: '#ffe080' }),
    acc: [['scarf', { c: ['#6a5a3a', '#9a8a5a'], len: 6 }], ['strawhat', { c: ['#c8a868', '#9a7a3e', '#5e4420'] }]], blade: BOW, pose: 'point', ranged: true },
  assassin: { name: '黓門刺客', pal: P({ hair: hair('#2a2230', '#141018', '#0a080e'), skin: ['#e0b090', '#b07a5a', '#7a4a34'], cloak: ['#2a2a3a', '#14141e', '#0e0e16'], metal: ['#6a6a7a', '#44444e', '#2a2a32', '#1e1e24'], leather: ['#14141a', '#14141a'], cloth: ['#08080c', '#1e1e28', '#34344a'], eye: '#ff3a3a' }),
    acc: [['hood', { c: ['#34344a', '#1c1c28', '#0e0e16'] }], ['mask', { c: ['#121218', '#24242e'], tails: false }]], blade: SHORT, pose: 'reverse', fast: true },
  agent: { name: '長城密探', pal: P({ hair: hair('#2a2430', '#18141e', '#0e0a12'), skin: ['#f4e0d0', '#d0b0a0', '#a08070'], cloak: ['#8a5a2a', '#5a3a18', '#462c12'], metal: ['#e0c070', '#a08030', '#6e5420', '#4e3a14'], leather: ['#2a1a0e', '#2a1a0e'], cloth: ['#1a120a', '#4a3420', '#7a5a38'], eye: '#ff4050' }),
    acc: [['eunuchhat', { c: ['#2a1a10', '#a08030', '#c02030'] }]], blade: NEEDLE, pose: 'point', fast: true },
  monk: { name: '毒蛇門徒', pal: P({ hair: hair('#2a3a2a', '#1a241a', '#0e140e'), skin: ['#e8d8c0', '#c0a88c', '#86705a'], cloak: ['#e8f0f0', '#a8c0c0', '#88a0a0'], metal: ['#a0e080', '#5a9a40', '#3a6a28', '#2a4a1c'], leather: ['#1a2a1a', '#1a2a1a'], cloth: ['#0e1a0e', '#2a4a2a', '#5a7a5a'], eye: '#80ff40' }),
    acc: [['hood', { c: ['#c8d8d8', '#8aa0a0', '#4a5a5a'] }], ['mask', { c: ['#3a5a3a', '#5a7a5a'], tails: false }]], blade: { ...SPEAR, edge: '#c8ffb0', body: '#5a9a40', guard: '#3a6a28' }, pose: 'pole', reach: 56 },
  soldier: { name: '長城甲兵', pal: P({ hair: hair('#1a1614', '#100e0c', '#080606'), skin: SKIN2, cloak: ['#2a2a2e', '#141416', '#0e0e10'], metal: ['#7a7a84', '#4a4a52', '#2e2e34', '#202024'], leather: ['#1a1410', '#1a1410'], cloth: ['#0c0c0e', '#26262c', '#40404a'], eye: '#ff6030' }),
    acc: [['helmet', { c: ['#5a5a64', '#3a3a42', '#1e1e24'] }], ['beard', { c: ['#2a2420', '#141210'] }]], blade: { ...DAO, len: 28, w: 3, body: '#5a6070', edge: '#c8ccd8' }, pose: 'shoulder' },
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

// ---- townsfolk on the hero sheet (no blade unless they carry one)
export const NPC_CHARS = {
  npc_quan: { name: '血指老人', pal: { hair: ['#d8d8dc', '#a8a8b0', '#78787e'], skin: ['#f0b88a', '#c88454', '#8a5430'], cloak: ['#5a6a7a', '#36424e', '#2a343e'], metal: ['#a09078', '#6e6250', '#4a4236', '#363026'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1a1e', '#3a3a44', '#5a5a66'], eye: '#3a2a2a' },
    acc: [['cap', { c: ['#e8e8ec', '#b0b0b8', '#7a7a82'] }], ['topknot', { c: ['#f0f0f4', '#b0b0b8'] }], ['beard', { c: ['#e0e0e6', '#9a9aa2'] }]], unarmed: true },
  npc_zhao: { name: '洪包通', pal: { hair: ['#3a2c20', '#261c14', '#18120c'], skin: SKIN, cloak: ['#2a2a34', '#18181e', '#121216'], metal: ['#c02a2a', '#8a1a1a', '#5a1010', '#400a0a'], leather: ['#1a1410', '#1a1410'], cloth: ['#14141a', '#2a2a36', '#4a4a5a'], eye: '#2a1a14' },
    acc: [['eunuchhat', { c: ['#1a1a1e', '#c02a2a', '#c02a2a'] }], ['stubble', { c: '#2a2018' }]], blade: DAO, pose: 'down' },
  npc_dojo: { name: '天涯舞劍塵', pal: { hair: ['#3a3430', '#1a1614', '#0e0c0a'], skin: ['#ffe0c4', '#e8b08a', '#a87050'], cloak: ['#e8e0d0', '#b8b0a0', '#9a9284'], metal: ['#c8d4e0', '#8a96a8', '#5e6a7a', '#424c5a'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1a1e', '#3a3a44', '#5a5a66'], eye: '#2a1a14' },
    acc: [['ponytail', { c: ['#3a3430', '#1a1614', '#0e0c0a'], len: 11, ribbon: '#e8e0d0' }], ['cap', { c: ['#3a3430', '#1a1614', '#0e0c0a'] }]], blade: { len: 34, w: 2, curve: 0, edge: '#f0f4f8', body: '#8a96a4', guard: '#c8a040', gw: 2, hilt: 5, grip: '#3a2010', tassel: '#e8e0d0' }, pose: 'down', noseFix: true },
  // 千少一九九九 (臥花奇人): lazy, eyes half shut, a flower-smoke pipe; robes the colour of the roses he lies on
  npc_qian: { name: '千少一九九九', pal: { hair: ['#6a5a6a', '#3e3242', '#24202a'], skin: ['#ffe0c8', '#e8b08e', '#a87458'], cloak: ['#ff6a8a', '#c02a52', '#9a1e40'], metal: ['#ffd0dc', '#d88aa0', '#a05a70', '#784458'], leather: ['#3a1a24', '#3a1a24'], cloth: ['#2a1018', '#6a2a3a', '#c86a80'], eye: '#3a2a2a' },
    acc: [['strands', { c: ['#8a7a8a', '#3e3242'] }], ['cap', { c: ['#6a5a6a', '#3e3242', '#24202a'] }], ['sleepy', { c: '#3a2420' }], ['pipe', { c: ['#8a5a2a', '#ff6a8a'] }]], unarmed: true, noseFix: true },
  // 冉七: a musician; one source calls him blind (a cloth over his eyes here)
  npc_ran: { name: '冉七', pal: { hair: ['#8a8a92', '#5a5a62', '#3a3a42'], skin: SKIN, cloak: ['#7a6a5a', '#4a3e32', '#3a3028'], metal: ['#a09078', '#6e6250', '#4a4236', '#363026'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1a1e', '#3a3a44', '#5a5a66'], eye: '#3a2a2a' },
    acc: [['longhair', { c: ['#9a9aa2', '#5a5a62', '#3a3a42'], len: 10 }], ['cap', { c: ['#9a9aa2', '#5a5a62', '#3a3a42'] }], ['blindfold', { c: ['#2a2420', '#5a4a3a'] }], ['goatee', { c: ['#8a8a92', '#5a5a62'] }]], unarmed: true },
  // 一劍忘齡: a mild old swordsman (「一孔殘劍伴我行」): white hair, a worn sword with a hole in the blade
  npc_wangling: { name: '一劍忘齡', pal: { hair: ['#f0f0f4', '#b8b8c0', '#80808a'], skin: ['#f0c8a8', '#c89070', '#8a5a40'], cloak: ['#6a7a6a', '#3e4a3e', '#2e382e'], metal: ['#b0b8b0', '#7a827a', '#4e564e', '#383e38'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1a1e', '#3a3a44', '#5a5a66'], eye: '#2a1a14' },
    acc: [['cap', { c: ['#f0f0f4', '#b8b8c0', '#80808a'] }], ['topknot', { c: ['#ffffff', '#b8b8c0'] }], ['longbeard', { c: ['#f4f4f8', '#b8b8c0'] }]], blade: { len: 30, w: 2, curve: 0, edge: '#d8dce0', body: '#7a8088', guard: '#8a6a3a', gw: 2, hilt: 5, grip: '#3a2010', rings: '#1a1a1a' }, pose: 'down', noseFix: true },
  // 破雲虬龍 小天真: a boy carrying the 虎骨彎鐮 he cannot yet wield
  npc_tianzhen: { name: '小天真', pal: { hair: ['#4a3a2a', '#2e2418', '#1a140e'], skin: ['#ffd8b8', '#e8a880', '#a86a48'], cloak: ['#8a6a3a', '#5a4422', '#46341a'], metal: ['#e8dcc0', '#b8a888', '#7a6e58', '#5a5040'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a140e', '#4a3a2a', '#7a6448'], eye: '#2a1a14' },
    acc: [['spiky', { c: ['#6a5a4a', '#2e2418', '#1a140e'] }]], blade: { len: 12, shaft: 8, w: 2, curve: 7, edge: '#f4ecd8', body: '#d8ccb0', guard: '#7a6e58', gw: 1.5, hilt: 6, grip: '#e8dcc0' }, pose: 'down', noseFix: true },
  npc_zhou: { name: '白香禮', pal: { hair: ['#3a3a40', '#24242a', '#16161a'], skin: ['#f4d4b4', '#d0a07a', '#9a6a4a'], cloak: ['#3a5a9a', '#24386a', '#1c2c54'], metal: ['#e0c070', '#a08030', '#6e5420', '#4e3a14'], leather: ['#1a1410', '#1a1410'], cloth: ['#14182a', '#2a3456', '#4a5a8a'], eye: '#2a1a14' },
    acc: [['eunuchhat', { c: ['#121218', '#121218', '#e0c070'] }], ['goatee', { c: ['#3a3a40', '#1a1a20'] }]], unarmed: true },
  npc_vet: { name: '憫世生', pal: { hair: ['#9a9aa0', '#6a6a70', '#44444a'], skin: SKIN2, cloak: ['#6a3a2a', '#42221a', '#341a14'], metal: ['#8a8a8e', '#5a5a60', '#3e3e44', '#2c2c30'], leather: ['#2a1c10', '#2a1c10'], cloth: ['#1a1410', '#3e3024', '#5e4a38'], eye: '#2a1a14' },
    acc: [['cap', { c: ['#aaaab0', '#6a6a70', '#44444a'] }], ['eyepatch', { c: '#0c0a0c' }], ['stubble', { c: '#6a6a70' }]], blade: SPEAR, pose: 'pole' },
  npc_han: { name: '正聯會長', pal: { hair: ['#2a2420', '#1a1614', '#0e0c0a'], skin: SKIN2, cloak: ['#9a1818', '#580c0c', '#440a0a'], metal: ['#dce4ec', '#8a96a4', '#58626e', '#3e464e'], leather: ['#2a1a10', '#2a1a10'], cloth: ['#14181c', '#3a424a', '#6a747e'], eye: '#2a1a14' },
    acc: [['helmet', { c: ['#dce4ec', '#8a96a4', '#4a525c'], plume: ['#c01818', '#ff4a3a'] }], ['stubble', { c: '#1a1410' }]], blade: { len: 30, w: 2, curve: 0, edge: '#f0f4f8', body: '#8a96a4', guard: '#c8a040', gw: 2, hilt: 5, grip: '#3a2010' }, pose: 'down' },
  npc_monk: { name: '不像僧', pal: { hair: ['#ecc4a0', '#b8846a', '#7e5444'], skin: ['#ecc4a0', '#b8846a', '#7e5444'], cloak: ['#c8a050', '#8a6a2a', '#6a501e'], metal: ['#8a6a4a', '#6a4a2a', '#4a3018', '#341e0c'], leather: ['#3a2a14', '#3a2a14'], cloth: ['#3a3a40', '#5a5a64', '#8a8a96'], eye: '#2a1a14' },
    acc: [['bald', { c: ['#fcdcbc', '#b8846a', '#7e5444'] }], ['monkdots', { c: '#a8664c' }], ['beard', { c: ['#f0f0f4', '#b0b0b8'] }], ['beads', { c: ['#3a1a10', '#6a3a1a', '#e0c060'] }]], unarmed: true },
  npc_zang: { name: '藏神秘', pal: { hair: ['#5a4a3a', '#3a2e24', '#241c16'], skin: SKIN, cloak: ['#ffd040', '#c84a2a', '#2a8a5a'], metal: ['#5a8aff', '#2a5ac8', '#e04a8a', '#8a2a5a'], leather: ['#3a2a14', '#3a2a14'], cloth: ['#1a1410', '#2a7a4a', '#e0c040'], eye: '#2a1a14' },
    acc: [['strands', { c: ['#7a6450', '#3a2e24'] }], ['cap', { c: ['#5a4a3a', '#3a2e24', '#241c16'] }], ['headband', { c: ['#e04a8a', '#ffd040'], len: 6 }], ['goatee', { c: ['#3a2e24', '#1a1410'] }]], unarmed: true },
};
