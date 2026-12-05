// The story: who says what, side tasks, shops and what each victory opens. Steps are run by ui.js:
//   { who, text }  a line (who: 'me', 'npc', or { name, look | hero | boss })     { narr }  narration
//   { choice: [[label, steps], ...] }   { do: fn }   { shop: kind }   { inn: true }   { card: { title, sub } }   { cols }
import { S, G, toast, gainExp, startArena, maxHp, maxQi, persist } from './game.js';
import { MAPS } from './world.js';
import { HEROES } from './cast.js';

const me = (text) => ({ who: 'me', text });
const npc = (text) => ({ who: 'npc', text });
const narr = (text) => ({ narr: text });
const act = (fn) => ({ do: fn });
const name = () => HEROES[S.hero].name;
const flag = (f) => act(() => { S.flags[f] = true; });
const money = (n) => act(() => { S.gold += n; toast('獲得 ' + n + ' 兩銀子'); });
const give = (id, n = 1) => act(() => { S.items[id] = (S.items[id] || 0) + n; toast('獲得 ' + ITEMS[id].name + ' ×' + n); });
const exp = (n) => act(() => gainExp(n));
const learn = (id) => act(() => { S.techs[id] = true; G.events.push({ type: 'learn', id }); });
const startQ = (id) => act(() => { if (!S.quests[id]) { S.quests[id] = 'active'; S.qStart = S.qStart || {}; S.qStart[id] = { ...S.kills }; toast('接下任務：' + QUESTS[id].title, 3); G.events.push({ type: 'respawnTags' }); } });
const doneQ = (id) => act(() => { S.quests[id] = 'done'; toast('完成任務：' + QUESTS[id].title, 3); });
const key = (id) => act(() => { S.keyItems[id] = true; });

export const ITEMS = {
  med: { name: '金創藥', desc: '回復四成半氣血', price: 30 },
  qiPill: { name: '回氣散', desc: '回復六十點內力', price: 25 },
  bigPill: { name: '大還丹', desc: '氣血內力全滿', price: 120 },
};
export const KEY_ITEMS = {
  jade: ['天地二書卷', '真佛所賜的天地雙卷。卷上的字，會隨著修為一頁頁亮起。'], token1: ['長城令・青石', '黑鐵令牌，刻著城垛之形，背面刻著「青石」。'], token2: ['長城令・柳河', '另一枚長城令，背面刻著「柳河」。'],
  antidote: ['解藥', '屠百節留下的蛇毒解藥。'], ledger: ['帳冊', '白香禮查到的時空長城帳冊。'], letter: ['南嶽密報', '伏駝寫給長城的密報：「地皇已除，南嶽在手。」'], sutra: ['蛇門令', '孤獨毒擲下的令牌，毒蛇門上下見令放行。'],
  seal: ['召皇令', '數理命皇香九齡所託，召五皇之令。'], basket: ['顧馡雲的竹簍', '蓋子上繫著紅繩，裡面有幾串銅錢。'], purse: ['繡花錢袋', '霜月嬋的錢袋。'],
};
// the five input slots; each hero calls them by the names of his own moves (cast.js moves), these are the plain names
export const TECHS = {
  qi: { name: '劍氣', how: 'I', desc: '凝內力為一道新月劍氣，耗二十內力。' },
  spin: { name: '旋風斬', how: '↓ + J', desc: '身隨招轉，旋身攻擊四周，耗十五內力。' },
  lunge: { name: '流星突', how: '閃身中按 J', desc: '閃身之勢化為一擊，傷害加倍。' },
  triple: { name: '三疊劍氣', how: 'I', desc: '氣招一化為三，扇形齊發。' },
  heal: { name: '回春訣', how: '↓ + I', desc: '運功療傷，耗四十內力回復三成半氣血。' },
};
export function techName(id, h = HEROES[S.hero]) { return (h && h.moves && h.moves[id] && h.moves[id][0]) || TECHS[id].name; }
export function techDesc(id, h = HEROES[S.hero]) { const m = h && h.moves && h.moves[id]; return m && m[1] ? m[1] + '（' + TECHS[id].desc.replace(/^[^，]*，/, '') + '）' : TECHS[id].desc; }
const T = (id) => '「' + techName(id) + '」';
const isHong = () => HEROES[S.hero].id === 'hong';
export const QUESTS = {
  basket: { title: '顧馡雲的竹簍', where: '白沙渡', desc: '碼頭那夥人搶走了顧馡雲的竹簍。在碼頭找回來。' },
  wolves: { title: '獵狼', where: '青石村', desc: '替長生竹打退五頭山狼（各處的狼都算）。', count: ['wolf', 5] },
  herb: { title: '採靈芝', where: '青石村', desc: '青石山道上長著三株靈芝，採來給思雅嫻。', items: ['lingzhi', 3] },
  thugs: { title: '地痞鬧事', where: '柳河集', desc: '趕走市集西頭欺負阿圖的三個地痞。' },
  deliver: { title: '送藥過橋', where: '烏篷鎮', desc: '把千年蘭的藥送給住在東橋那頭的杜鳳兒。' },
  flag: { title: '失落的軍旗', where: '南嶽關', desc: '憫世生的旗遺落在西出古道上。找回來。', items: ['banner', 1] },
  caravan: { title: '馬賊懸賞', where: '南嶽關', desc: '董萬金懸賞：打退六個狂沙馬賊。', count: ['sand', 6] },
  hunter: { title: '雪中尋父', where: '雪莊', desc: '小天真的養父彎月狐進雪嶺打獵，三天沒回來。' },
  riddle: { title: '猜燈謎', where: '梵天宮', desc: '占星游士羅雀出了三道謎。' },
  purse: { title: '錢袋', where: '梵天宮', desc: '小偷搶了霜月嬋的錢袋，往城中跑了。' },
};
export function questProgress(id) {
  const Q = QUESTS[id];
  if (Q.count) { const [t, n] = Q.count, base = (S.qStart && S.qStart[id] && S.qStart[id][t]) || 0, k = (S.kills[t] || 0) - base + (t === 'wolf' ? (S.kills.wwolf || 0) - ((S.qStart && S.qStart[id] && S.qStart[id].wwolf) || 0) : 0); return [Math.min(n, k), n]; }
  if (Q.items) { const [it, n] = Q.items; return [Object.keys(S.flags).filter((f) => f.startsWith('got_' + it)).length, n]; }
  return null;
}
// what the hero should do next (shown under the HUD)
export function objective() {
  const f = S.flags;
  if (f.cleared) return '五嶽安定，天宇任你遨遊';
  if (!f.boss1) return f.lin_talked ? (f.guard_taught ? '到東邊碼頭趕走長城的爪牙' : '找海邊的一劍忘齡學招架') : '和銀河行說話';
  if (!f.boss2) return S.visited.qingshi ? (f.shi_talked ? '上後山（村東）找那把刀' : '和玉姣容說話') : '沿海岸竹林往青石村';
  if (!f.boss3) return S.visited.liuhe ? (f.zhao_talked ? '到東頭的醉仙樓追查下毒的人' : '找洪包通打聽井水的事') : '翻過山道去柳河集';
  if (!f.antidote_given) return '把解藥交給百草堂的莫言悔';
  if (!f.boss4) return S.visited.wupeng ? '到縣衙（鎮東）見白香禮' : '沿柳河堤去烏篷鎮';
  if (!f.boss5) return S.visited.luoyan ? (f.han_talked ? '出東門，上南嶽見太陰地皇' : '見守關的正聯會長') : '西出古道，前往南嶽關';
  if (!f.boss6) return S.visited.hanmei ? '上冰潭（雪莊東）見北嶽鱗皇' : '越過北嶽雪嶺去雪莊';
  if (!f.boss6b) return '沿中嶽天道東行，求見天皇';
  if (!f.boss7) return S.visited.tianjing ? (f.gu_talked ? '到法庭（城東）見數理命皇' : '到茶樓找藏神秘') : '前往梵天宮';
  if (!f.boss8) return '穿過不毛曠地';
  if (!f.boss9) return '攻入時空長城';
  if (!f.boss10) return '直上星河觀';
  return '';
}

// ---- shops: what each town sells; smiths raise the weapon and the armour up to a cap
export const SHOPS = {
  baisha: { items: ['med', 'qiPill'] }, qingshi: { items: ['med', 'qiPill'], armorCap: 1 }, liuhe: { items: ['med', 'qiPill', 'bigPill'] },
  wupeng: { items: ['med', 'qiPill', 'bigPill'] }, luoyan: { items: ['med', 'qiPill', 'bigPill'] }, hanmei: { items: ['med', 'qiPill', 'bigPill'] },
  tianjing: { items: ['med', 'qiPill', 'bigPill'] }, heifeng: { items: ['med', 'qiPill', 'bigPill'], swordCap: 7, armorCap: 7 },
};
export const SMITH = { liuhe: { sword: 2, armor: 2 }, luoyan: { sword: 4, armor: 4 }, tianjing: { sword: 6, armor: 6 }, heifeng: { sword: 7, armor: 7 } };
export const swordPrice = () => 120 + 110 * S.sword;
export const armorPrice = () => 100 + 100 * S.armor;
export const SWORD_NAMES = ['舊兵', '磨利一番', '百鍊精鋼', '寒鐵加鋒', '龍泉名鍛', '玄鐵重鑄', '削鐵如泥', '神兵'];
export const ARMOR_NAMES = ['布衣', '皮甲', '鎖子軟甲', '鐵片甲', '烏金甲', '天蠶內甲', '金絲寶甲', '玄武甲'];

// ---- the prologue and the ending
const ZHENFO = (text) => ({ who: { name: '真佛' }, text });
export function prologue() {
  return [
    { card: { title: '天宇江湖路', sub: '序' } },
    narr('真佛走遍五嶽，尋得五名絕代高手，立為五皇，分駐天宇五嶽。'),
    narr('為的是一件事——擋住異次元的時空長城。'),
    narr('如今西嶽的召皇令久未響起，南嶽的地皇閉門不出，北嶽冰封，東嶽無聲。'),
    ...(isHong() ? [
      ZHENFO('朱雯，長城的軍師已經出手。五嶽之中，有人已不是原來的人。'),
      ZHENFO('天地二書卷，你帶著。卷上的字，要你自己一頁頁走亮。'),
      act(() => { S.keyItems.jade = true; }),
      me('談文論武道玄機，春夏秋冬一色衣。這一趟，就從東海邊的白沙渡起步。'),
    ] : [
      ZHENFO(name() + '，紅雲已先往五嶽，這天地二書卷，替他再走一路。'),
      ZHENFO('長城的軍師已經出手。五嶽之中，有人已不是原來的人。'),
      act(() => { S.keyItems.jade = true; }),
      me('晚輩明白。就從東海邊的白沙渡起步。'),
    ]),
    { card: { title: '白沙渡', sub: '第一章・漁村拂曉' } },
  ];
}
export function ending() {
  return [
    { card: { title: '長城隱沒', sub: '終章' } },
    narr('藍霞合上了扇。'),
    narr('星河觀的燈一盞一盞熄滅，時空長城沒入了六度空間，不毛曠地上只剩風聲。'),
    { who: { name: '藏神秘', hero: 'npc_zang' }, text: '藏天藏地藏日月，這一回，可藏不住你的名號了。' },
    { who: { name: '藏神秘', hero: 'npc_zang' }, text: '天皇回了中嶽，古皇回了東嶽，鱗皇守著他的冰潭。五嶽，總算各有其主。' },
    ...(isHong() ? [
      me('南嶽無主，我替地皇守著。'),
      me('遨遊江湖千萬里，身藏天地兩卷書。'),
    ] : [
      me('這天地二書卷，該還給紅雲了。'),
    ]),
  ];
}

// ---- the folk: every named townsman is a 天宇布袋戲 character (README lists who, why there, and the sources)
const INNKEEP = {
  baisha: '動小星，沒明天！……喔，客官是來住店的？床上花間，請——別吵醒我就好。',
  qingshi: '客官請進。緋雲說我這人太瀟灑，開客棧最合適，反正也不收貴。',
  liuhe: '紅雲的朋友？那更要住店了，管九我向來給朋友打個折。',
  wupeng: '養生之道，在於早睡。客官，住店吧。',
  luoyan: '老祝伺候過一位舞劍的少爺，伺候客官也是一樣的。',
  hanmei: '紅粉聯盟收了攤，花紗就開了這間客棧。客官，暖暖身子。',
  tianjing: '雲瀟灑那家住過了？我們家的燈，看得見梵天宮。',
};
function innSteps(n) {
  const cost = 10 + 6 * (MAPS[G.mapId].ch - 1);
  return [npc(INNKEEP[G.mapId] || '客官，打尖還是住店？'), { choice: [
    ['住店歇息（' + cost + ' 兩，回滿並存檔）', [act(() => { if (S.gold < cost) { G.events.push({ type: 'say', text: '銀子不夠……' }); return; } S.gold -= cost; S.hp = maxHp(); S.qi = maxQi(); G.events.push({ type: 'rest' }); })]],
    ['打聽消息', [npc(GOSSIP[G.mapId] || '這年頭不太平，客官小心。')]],
    ['不用了', []],
  ] }];
}
const GOSSIP = {
  baisha: '碼頭那夥人插的旗，畫的是一道城牆。領頭的臉白得像鬼，提一把發青光的劍。……呼，說完了，我再睡會兒。',
  qingshi: '後山那人的刀從不入鞘，人家叫他「開眼不停刀」。',
  liuhe: '醉仙樓新來的東家，眼睛綠綠的，額上箍著一條銀蛇。',
  wupeng: '白大人是個講理的人。講理的人在這世道……難哪。',
  luoyan: '南嶽的地皇大人，這半年從沒下過山。上山的人，也沒一個回來。',
  hanmei: '冰潭那邊，是毒蛇門的地方。鱗皇大人脾氣冷，冷得像他的劍。',
  tianjing: '梵天宮法庭審案，向來不動情。今晚燈會，命皇大人卻親自坐堂呢。',
  heifeng: '',
};
export function npcTalk(n) {
  const f = S.flags, q = S.quests;
  switch (n.id) {
    case 'innkeeper': return innSteps(n);
    // ---- 白沙渡
    case 'lin': // 銀河行: head of 八衡, the diplomat who once held 天宇 together
      if (!f.boss1) return [npc('豪氣橫掃三千年，壯志直擊九重天……老夫銀河行，八衡之首，如今在這漁村算算星斗。'), npc(isHong() ? '紅雲，你來得正好。' : '少俠背上這兩卷書，老夫認得——是紅雲的。'), npc('東邊碼頭來了一夥人，插著畫了城牆的黑旗，領頭的提一把青光鬼劍，叫「鬼劍齘」。'), npc('他們說，這片海岸從此歸「時空長城」。八衡講和講了一輩子，可長城不講和。'), me('那就由我去講。'), npc('往東走，過了那面黑旗就是碼頭。出手之前，先去找海邊的一劍忘齡，學一學招架。'), flag('lin_talked')];
      if (!f.lin_reward) return [npc('碼頭又能出船了。這是漁村湊的盤纏，老夫替他們交給你。'), money(100), flag('lin_reward'), npc('海岸竹林往西北，就是青石村。來往銀河算星斗，這一路的星，老夫替你看著。')];
      return [npc('非神非仙非聖賢，老夫只是個看星的人。一路順風。')];
    case 'alian': // 顧馡雲: 顧天缺's daughter (later 秋八月's disciple)
      if (!q.basket) return [npc('我是顧馡雲。碼頭那夥人把我的竹簍搶走了……裡面是給我爹抓藥的錢。'), { choice: [['我替你找回來', [startQ('basket'), npc('真的嗎？他們都聚在東邊碼頭！')]], ['……', []]] }];
      if (q.basket === 'active' && S.keyItems.basket) return [npc('是我的竹簍！謝謝你！'), act(() => { delete S.keyItems.basket; }), give('med', 2), money(40), doneQ('basket'), exp(30), npc('等我長大，也要拜一位劍法很好的師父。')];
      if (q.basket === 'active') return [npc('竹簍蓋子上繫著紅繩。就在碼頭那邊。')];
      return [npc('爹吃了藥，好多了。我每天都在海邊練劍喔。')];
    case 'ahai': // 一劍忘齡: a mild old swordsman — he teaches the guard
      if (!f.guard_taught) return [npc('莫笑痴武而忘齡，一孔殘劍伴我行。年輕人，要去碼頭？'), npc('老夫這把劍破了個孔，殺不了幾個人了，倒是擋了一輩子的刀。'), npc('聽好：按住招架（O，或手機上的「架」），正面來的刀劍掌風都能擋下，只是架勢會一點點耗去。'), npc('最要緊的是——在對方出手的前一瞬才按下。那叫「招架」：不傷分毫，對方失了重心，你正好反擊。'), npc('飛來的暗器、氣勁，招架得準，就「反彈」回去。有些大招擋不住，只能閃、只能跳——看清楚對方出手前亮出的招名。'), flag('guard_taught'), act(() => { toast('習得「招架・反彈」：按住 O 招架，出手前一瞬按下反彈', 4); })];
      if (!f.boss1) return [npc('先擋，再打。凌虛御風的身法，是擋出來的。')];
      return [npc('那鬼劍被你架開的時候，老夫看見了。好！')];
    // ---- 青石村
    case 'shiDaniang': // 蟠日龍妃 玉姣容: a gentle widow
      if (!f.boss2) return [npc('我是玉姣容。外鄉人，你來得不巧。'), npc('後山來了個提刀的，刀從不入鞘，還帶著一夥山賊，見人就砍，連長生竹都被砍傷了。'), npc('他腰上掛的令牌，跟碼頭那夥人一模一樣。'), me('後山怎麼走？'), npc('村子東頭，過了木牌就是。'), flag('shi_talked')];
      return [npc('那把刀總算停了！孩子們終於敢出門了。血指老人說想見你，就在大樹那兒。')];
    case 'laoZheng': { // 萬年不死 長生竹
      if (!q.wolves) return [npc('萬年不死長生竹，說的就是我——可狼咬起人來也是會疼的。'), npc('幫我打退五頭狼吧，千年蘭還在烏篷鎮等我回去呢。'), { choice: [['好', [startQ('wolves')]], ['改天', []]] }];
      const [k, nn] = questProgress('wolves');
      if (q.wolves === 'active' && k >= nn) return [npc('好！這下山路安全多了，我又能去見她了。'), money(80), give('bigPill', 1), doneQ('wolves'), exp(40)];
      if (q.wolves === 'active') return [npc('已經打退 ' + k + ' 頭了，還差 ' + (nn - k) + ' 頭。山道和後山都有狼。')];
      return [npc('死不了的人，最怕的是見不到想見的人。')];
    }
    case 'shiQuan': // 血指老人: the elder who turned down the 天皇 seat
      if (!f.boss2) return [npc('老夫血指，當年真佛請老夫坐中嶽，老夫嫌高。'), npc('小子，若你能替村子除了後山那把刀，老夫有句話送你。')];
      if (!S.techs.spin) return [npc('好！那把刀被你打停了。'), npc('你招招都留著半分，像是怕傷了身邊的人。四面皆敵的時候，就別留了——'), ...(isHong() ? [narr('背上的天地二書卷微微一熱，一頁字跡泛起了紅光。')] : []), learn('spin'), npc('按住 ↓ 再出手，' + T('spin') + '，身隨招轉。只是頗耗內力。')];
      return [npc(T('spin') + '使熟了沒有？天皇那位子，比你想的冷。')];
    case 'herbGran': { // 思雅嫻: the 神手 of the Ghost City's Eight Immortals, a healer
      if (!q.herb) return [npc('我是思雅嫻，人家叫我神手，其實也只是會採藥。青石山道的石縫裡長著靈芝，幫我採三株來？'), { choice: [['好', [startQ('herb')]], ['下次吧', []]] }];
      const [k, nn] = questProgress('herb');
      if (q.herb === 'active' && k >= nn) return [npc('三株都齊了！這是我的回禮——熬了三天的養氣湯。'), act(() => { S.qiBonus += 20; S.qi = maxQi(); toast('內力上限 +20', 3); }), give('qiPill', 3), doneQ('herb'), exp(40)];
      if (q.herb === 'active') return [npc('採到 ' + k + ' 株了，還差 ' + (nn - k) + ' 株。靈芝會發光，好認得很。')];
      return [npc('那湯喝了，內力是不是足了些？欠人的情，總要還的。')];
    }
    // ---- 柳河集
    case 'peddler': // 阿圖: once a blade-master (瘋刀流 魏青圖), childlike since a heavy blow
      if (!q.thugs) return [npc('阿圖賣菜……阿圖不打架。西頭那幾個人天天來拿阿圖的菜，還踢阿圖的攤子。'), { choice: [['我去會會他們', [startQ('thugs'), act(() => G.events.push({ type: 'respawnTags' }))]], ['……', []]] }];
      if (q.thugs === 'active' && f.thugs_done) return [npc('他們跑了！阿圖請你吃菜，這些錢也給你。'), money(100), doneQ('thugs'), exp(40)];
      if (q.thugs === 'active') return [npc('就在市集西頭，牌坊那邊！')];
      return [npc('阿圖以前好像也拿過刀……想不起來了。要不要看看我的菜？')];
    case 'zhao': // 鬼衙判官 洪包通
      if (!f.boss3) return [npc('鬼衙判官洪包通，奉命查案。鎮上的井水被人下了毒，已經倒下十幾個人了。'), npc('莫言悔說，這是蛇毒，毒蛇門的手法。我查到前幾天有人半夜在醉仙樓後院搬東西。'), npc('醉仙樓就在鎮東頭。我人手不夠……你若肯幫忙，就去看看。'), flag('zhao_talked')];
      if (!f.antidote_given) return [npc('你拿到解藥了？快送去給莫言悔！')];
      return [npc('案子結了。往東過河堤就是烏篷鎮，路上當心。')];
    case 'sun': // 醫怪 莫言悔
      if (!f.boss3) return [npc('醫怪莫言悔，治過的怪病不少。這毒是用百種蛇涎調的……毒蛇門的東西，老夫言之有悔，解不了。'), npc('下毒的人手上一定有解藥。')];
      if (!f.antidote_given) return [npc('這、這就是解藥！老夫馬上去熬。'), act(() => { delete S.keyItems.antidote; }), flag('antidote_given'), money(150), give('bigPill', 1), exp(60), npc('柳河集上下，都欠你一條命。')];
      return [npc('喝了藥的人都醒了。老夫的藥，你隨便挑，算便宜些。')];
    case 'teller': // 冉七: the musician who once brought 秋八月 back to his senses with music
      return [narr('二胡聲停了。拉琴的人蒙著眼，側過頭來。'), npc('冉七。不說書，只拉琴。不過今天，就替你說一段——'), npc('天宇五嶽，真佛立了五皇：中嶽天皇、東嶽古皇、西嶽命皇、南嶽地皇、北嶽鱗皇。'), npc('五皇之上還有一位紅雲驕子，人稱「兩卷書」，一身紅衣，死了又活，活了又死……'), npc('談文論武道玄機，春夏秋冬一色衣，遨遊江湖千萬里，身藏天地兩卷書。'), ...(isHong() ? [npc('……這腳步聲，我認得。紅雲，你又回來了。')] : [me('……'), npc('看不見你的臉，倒聽得見你在出神。')])];
    case 'liuGirl': // 華容嫣然: holder of the 花神令
      return [npc(f.boss3 ? '我是華容嫣然。井水乾淨了，花也開得好了。這朵送你，別告訴上官星。' : '醉仙樓的東家？他看人的時候像蛇一樣……我的花一靠近他就謝了。')];
    // ---- 烏篷鎮
    case 'xiaocui': // 彩衣女聖 千年蘭
      if (!q.deliver) return [npc('千年蘭。不撐船的時候，我也拿劍。'), npc('東橋那頭的杜鳳兒病了，這帖藥我送不過去——雨太大，船也不能撐。'), { choice: [['交給我', [startQ('deliver')]], ['……', []]] }];
      if (q.deliver === 'active' && f.delivered) return [npc('送到了？太好了！這是給你的謝禮。'), money(70), give('qiPill', 2), doneQ('deliver'), exp(50)];
      if (q.deliver === 'active') return [npc('杜鳳兒就住在東橋過去那間屋子前。')];
      return [npc('長生竹那個傻子，說要從青石村回來看我。雨停了，就該到了吧。')];
    case 'xiucai': // 碧海春霖 杜鳳兒, the Confucian scholar
      if (q.deliver === 'active' && !f.delivered) return [npc('咳咳……碧海連青天，春霖惟吾儒——咳。是千年蘭托你送藥來的？'), flag('delivered'), npc('病中讀書，讀到一句：筆桿子不如刀把子。我不信。'), ...(isHong() ? [me('書，也能是兵器。'), npc('……哈，正是。那你這兩卷，可別讀破了。')] : [])];
      return [npc('白大人是個講理的人……可講理的人，往往要人護著。')];
    case 'gengfu': // 臉無形 南宮秋: 紅雲's man among the dark side, here as the night watchman
      return [npc('天乾物燥——小心火燭——'), ...(isHong() ? [npc('（低聲）紅雲，是我，南宮秋。打更的臉，沒人多看一眼。')] : []), npc(f.boss4 ? '這兩天夜裡總算安穩了。' : '這幾夜屋頂上總有個人影，手裡拎著酒葫蘆，走路搖搖晃晃，腳下卻一點聲音也沒有。')];
    case 'zhou': // 思遠人 白香禮, the Confucian judge
      if (!f.boss4) return [npc('思遠人白香禮。洪包通已經派人傳過話了。'), npc('我查到，有一筆筆糧草銀錢，經幾座城鎮周轉，流進一個叫「時空長城」的地方。帳冊就在我手上。'), npc('這些天總覺得有人盯著我——'), { narr: '窗外，雨聲裡傳來一聲極輕的瓦響，還有一股酒氣。' }, me('退後！'), act(() => { G.events.push({ type: 'eventArena' }); })];
      return [npc('帳冊上寫著，長城的銀子都送往南嶽。收帳的人，署名是「地皇」。'), npc('南嶽地皇是真佛立的五皇之一，怎會收長城的錢？……你往西去南嶽關看看吧。')];
    // ---- 南嶽關
    case 'huShang': { // 董萬金 of 金磚大道
      if (!q.caravan) return [npc('金磚大道董萬金！狂沙馬賊劫了我三車貨，我出賞金，打退六個馬賊，一百五十兩！'), { choice: [['成交', [startQ('caravan')]], ['再說', []]] }];
      const [k, nn] = questProgress('caravan');
      if (q.caravan === 'active' && k >= nn) return [npc('痛快！說好的賞金，一分不少。'), money(150), doneQ('caravan'), exp(60)];
      if (q.caravan === 'active') return [npc('打退了 ' + k + ' 個，還差 ' + (nn - k) + ' 個！古道和關外都有。')];
      return [npc('等商路通了，金磚大道上什麼都有。')];
    }
    case 'oldSoldier': // 嘆無情 憫世生: the one who never betrayed, who served the dragon clan
      if (!q.flag) return [npc('嘆無情，憫世生。我這輩子沒背叛過誰，連一面旗也不肯丟。'), npc('上個月巡邊遭了埋伏，旗子丟在了西出古道上……你若撿到，替我帶回來，我教你一手本事。'), startQ('flag')];
      if (q.flag === 'active' && questProgress('flag')[0] >= 1) return [npc('是它……是它！'), npc('好，說話算話。當年陣前見過一位高人，一招化三，三路齊至——你也試試。'), ...(isHong() ? [narr('書卷又亮了一頁。')] : []), learn('triple'), doneQ('flag'), exp(60)];
      if (q.flag === 'active') return [npc('旗是紅底黑字，插在古道半路的一棵枯樹附近。')];
      return [npc(T('triple') + '，練得怎麼樣了？')];
    case 'hanLie': // 正聯會長: one of 紅雲's friends, holding the pass here
      if (!f.boss5) return [npc('站住！……是你？' + (isHong() ? '紅雲老友，' : '') + '正聯會長在此守關。'), npc('南嶽太陰地皇這半年不見外人，卻放任狂沙馬賊在關外劫掠。關裡的人被調走了大半。'), npc('地皇今晚在東門外的山道上「巡山」。你若有膽，就隨我出關問個明白！'), flag('han_talked')];
      return [npc('伏駝身上搜出一封密報，寫著「地皇已除，南嶽在手」。真正的地皇……早就不在了。'), npc('他提到北嶽的鱗皇，說毒蛇門不肯聽長城的。往北越過雪嶺就是雪莊。保重！')];
    // ---- 雪莊冰潭
    case 'hunterGirl': // 破雲虬龍 小天真, the adopted son of 彎月狐
      if (!q.hunter) return [npc('我叫小天真！我爹彎月狐進雪嶺打獵，三天都沒回來……'), npc('他把虎骨彎鐮留給我了，可我還使不動。'), { choice: [['我去找他', [startQ('hunter')]], ['……', []]] }];
      if (q.hunter === 'active' && f.hunter_found) return [npc('爹回來了！你救了我們一家。'), give('bigPill', 2), money(60), doneQ('hunter'), exp(60)];
      if (q.hunter === 'active') return [npc('我爹穿著褐色的皮襖，雪嶺半路有個獵人歇腳的地方。')];
      return [npc('等我使得動這把彎鐮，就跟你去打長城！')];
    case 'lostHunter': // 彎月狐, one of the 風雲十雄
      return [npc('有人……？咳，我是彎月狐。叫雪狼咬傷了腿，困在這裡兩天了。'), npc('鐮刀換了藥，藥用完了，人也差點交代在這。我自己慢慢走回去，謝了。'), flag('hunter_found'), act(() => { n.hidden = true; })];
    case 'villager6': // 夢雨涵: 紅雲's wife, a disciple of 真佛
      if (!f.boss6) return [...(isHong() ? [npc('……朱雯。你又活過來了。'), me('雨涵，你怎麼在這裡？'), npc('真佛要我來雪莊唸經。鱗皇心裡結了冰，經聲化得開。')] : [npc('我是夢雨涵。你背著的……是紅雲的書。他還好嗎？')]), npc('鱗皇最疼的徒弟黑蟒，前些日子被一個搖扇子的書生帶走了，從此鱗皇見了外人就拔劍。'), npc('冰潭在村東頭。別傷他。')];
      return [npc(isHong() ? '鱗皇讓門徒下山了。……朱雯，這回別再死了。' : '鱗皇讓門徒下山了，說要去找什麼長城。')];
    case 'huiming': // 慈悲狂人 不像僧: a kindly monk of the dragon clan
      if (!f.boss6) return [npc('口唸彌陀不像僧，慈悲為懷是狂人。阿彌陀佛。'), npc('鱗皇並非惡人，只是失了徒弟，心如寒冰。施主若要上冰潭，貧僧只求一件事——別傷他。')];
      if (!S.techs.heal) return [npc('冰潭的劍聲停了。多謝施主手下留情。'), npc('貧僧無以為報，教施主一門收心養氣的法子。'), ...(isHong() ? [narr('書卷上一頁淡淡的字，像雪融一樣亮了起來。')] : []), learn('heal'), npc('按住 ↓ 再運氣（I），' + T('heal') + '，以內力療傷。')];
      return [npc('寒冰也有化的一天。施主一路保重。')];
    // ---- 梵天宮
    case 'riddle': { // 占星游士 羅雀 — one of 藍霞's 甲魚十八智, here telling fortunes in riddles
      if (q.riddle === 'done') return [npc('屈指推算天地中……你的星，我算不準。明年再來！')];
      const R3 = [['一口咬掉牛尾巴（打一字）', ['告', '吉', '牛'], 0], ['千里相逢（打一字）', ['逢', '重', '遠'], 1], ['半部春秋（打一字）', ['春', '夏', '秦'], 2]];
      const ask = (i) => {
        if (i >= R3.length) return [npc('三道全中！這盞走馬燈和賞錢歸你。……軍師說過，會猜謎的人最難對付。'), money(120), give('bigPill', 1), doneQ('riddle'), exp(50)];
        const [qq, opts, ans] = R3[i];
        return [npc('第' + '一二三'[i] + '道：' + qq), { choice: opts.map((o, k) => [o, k === ans ? [npc('答對了！'), ...ask(i + 1)] : [npc('不對不對，再想想！')]]) }];
      };
      if (!q.riddle) return [npc('占星游士羅雀，屈指推算天地中。燈夜猜謎，猜中三道有賞！'), startQ('riddle'), ...ask(0)];
      return [npc('再來？'), ...ask(0)];
    }
    case 'lady7': // 天香王 霜月嬋, one of the flower kings
      if (!q.purse) return [npc('小偷！有個蒙面的小偷搶了我的錢袋，往城裡跑了！我霜月嬋竟然沒追上！'), { choice: [['我去追', [startQ('purse'), act(() => G.events.push({ type: 'respawnTags' }))]], ['……', []]] }];
      if (q.purse === 'active' && S.keyItems.purse) return [npc('我的錢袋！多謝了。'), act(() => { delete S.keyItems.purse; }), money(120), doneQ('purse'), exp(40)];
      if (q.purse === 'active') return [npc('他往雜貨鋪那邊跑了！')];
      return [npc('今晚的燈，比花經七王的花還好看。')];
    case 'child7': // 上官星 (小星): 紅雲's spirit-embryo son, raised by 千少一
      return [...(isHong() ? [npc('你就是紅雲？哼。千少一說，我長得像你。我才不像。')] : [npc('我叫小星。千少一說，動我的人沒明天！')]), npc(f.boss7 ? '法庭那邊剛才好大的動靜，命皇大人的命盤轉得飛快！' : '聽說命皇大人今晚坐堂，要審一個「從天上掉下來的案子」！')];
    case 'gu':
      if (!f.gu_talked) return [npc('藏天藏地藏日月，藏山藏海藏神秘。'), ...(isHong() ? [npc('紅雲，你又活過來了？這回打算活多久？'), me('活到長城退回六度空間為止。')] : [npc('這兩卷書……是紅雲的。他讓你來的？'), me('前輩是藏神秘？')]),
        npc('江湖閒人一個，消息倒是不少。聽好了——'), npc('長城的軍師，叫藍霞卜萬年，長生學府出身，甲魚十八智之首。'), ...(isHong() ? [npc('也是你的師兄。')] : []),
        npc('西嶽數理命皇手握召皇令，今晚在法庭坐堂。他不動情，只認真本事——想要召皇令，就得過他的堂。'), npc('法庭在城東。去吧，我在這裡替你聽著風聲。'), flag('gu_talked')];
      if (!f.boss7) return [npc('快去法庭！')];
      return [npc('不好的消息：你一走，藍霞就進了梵天宮……命皇他，凶多吉少。'), npc('長城就立在北面的不毛曠地。我隨後就到。'), ...(isHong() ? [me('……師兄。')] : [])];
    case 'guCamp':
      return [npc('我在這裡替你守住退路。要歇息、買藥，跟我說。'), { choice: [['歇息（回滿並存檔）', [act(() => { S.hp = maxHp(); S.qi = maxQi(); G.events.push({ type: 'rest' }); })]], ['買東西', [{ shop: 'shop' }]], ['打鐵（強化）', [{ shop: 'smith' }]], ['走吧', []]] }];
    case 'dojo':
      if (!S.techs.lunge) return [npc('想學武館的身法？閃身之中出手，一擊破敵。學費兩百六十兩。'), { choice: [['拜師學藝（260 兩）', [act(() => { if (S.gold < 260) { G.events.push({ type: 'say', text: '銀子不夠。' }); return; } S.gold -= 260; S.techs.lunge = true; G.events.push({ type: 'learn', id: 'lunge' }); })]], ['再想想', []]] }];
      return [npc(T('lunge') + '，要快，要準。多練。')];
  }
  return [npc('……')];
}

// ---- events
export function bossIntro(id) {
  return null;
}
const B = (id, text) => ({ who: { name: bossName(id), boss: id }, text });
function bossName(id) { return { guijian: '鬼劍齘', kaiyan: '開眼不停刀', tubaijie: '屠百節', zuidao: '醉刀', wanlijiang: '伏駝', fuduo: '伏駝', gududu: '孤獨毒', tianhuang: '天皇', xiangjiuling: '香九齡', mokong: '魔空', yin_m: '殷無邪', yin: '殷無邪', lanxia: '藍霞' }[id]; }
const leave = (face) => act(() => { if (G.boss) { G.boss.st = 'leave'; G.boss.t = 0; G.boss.face = face; } });
// what a boss says when his mask comes off (shown as calligraphy columns at half strength)
export function unmaskLine(id) {
  return { wanlijiang: ['這張皮，', '本來就不是我的。'], yin_m: ['面具……', '我是誰？'] }[id] || null;
}
export function onBossDown(id) {
  switch (id) {
    case 'guijian': return [narr('鬼劍落地，青煙散去，水寇們四散奔逃。'), narr('他身上有一枚黑鐵令牌，刻著城垛之形。背面刻著「青石」。'), key('token1'), act(() => { if (S.quests.basket === 'active') { S.keyItems.basket = true; toast('找到了顧馡雲的竹簍'); } }), me('長城令……青石，是西北邊的青石村？')];
    case 'kaiyan': return [narr('那把從不入鞘的刀，終於停了。'), narr('他腰間又是一枚長城令，這一枚的背面刻著「柳河」。'), key('token2'), me('長城用一枚枚令牌，把一路的惡人串在了一起。')];
    case 'tubaijie': return [B('tubaijie', '龍……龍族的小子。解藥給你，今日之仇，毒蛇門記下了。'), key('antidote'), B('tubaijie', '長城答應過我，事成之後，天下的龍都歸我吃。哼。'), B('tubaijie', '他們下一個要殺的，是烏篷鎮的白香禮。信不信由你。'), leave(1), narr('他身形一晃，翻過屋脊不見了。')];
    case 'zuidao': return [narr('雨還在下。醉刀倒在泥水裡，酒葫蘆滾到了橋邊。'), { who: { name: '白香禮', hero: 'npc_zhou' }, text: '……我這條命，是你給的。帳冊，請收下。' }, act(() => { S.keyItems.ledger = true; })];
    case 'wanlijiang': return [B('fuduo', '嘿嘿……長城的人，殺不完的。'), B('fuduo', '萬里疆早就死了，是魔空大人親手送他走的。我不過借他的臉皮用用。'), key('letter'), B('fuduo', '你以為贏了？藍霞軍師的棋盤上，我只是一顆小子。'), leave(1), narr('伏駝佝僂著背，鑽進夜色裡不見了。'), { who: { name: '正聯會長', hero: 'npc_han' }, text: '假的……這半年，我們守的竟是個假地皇！' }];
    case 'gududu': return [B('gududu', '……你的招裡，沒有殺意。'), me('前輩的徒弟黑蟒，是被時空長城的軍師帶走的，不是龍族。'), B('gududu', '藍霞……'), B('gududu', '這面蛇門令拿去。毒蛇門不與長城為伍。往東是中嶽天道，天皇在那裡閉關。'), key('sutra'), leave(-1)];
    case 'tianhuang': return [B('tianhuang', '夠了。'), B('tianhuang', '天皇不敗——今日也不算敗。只是你的紅雲，夠格請我出關。'), B('tianhuang', '去梵天宮，向命皇取召皇令。五皇齊至之日，長城必退。'), leave(1)];
    case 'xiangjiuling': return [B('xiangjiuling', '堂下之人，招不虛發，心不虛偽。本皇判你——過。'), B('xiangjiuling', '召皇令交給你。命盤上說，長城的軍師今夜會來找我。'), key('seal'), B('xiangjiuling', '數理有定，人心無定。去吧，別回頭。')];
    case 'mokong': return [B('mokong', '呵呵呵……有意思。真佛的臉、地皇的命，我都拿過，偏偏拿不下你。'), B('mokong', '長城的門開著，藍霞在裡面等你。我嘛——還不想死。'), leave(1)];
    case 'yin_m': return [B('yin', '……我是殷無邪。東嶽八世古皇。'), B('yin', '藍霞擒了我，給我戴上這張面具，讓我替他守門。'), B('yin', '星河觀就在前面。我的劍，從此不再為長城出鞘。'), leave(-1)];
    case 'lanxia': return [B('lanxia', isHong() ? '師弟……你終究，還是走到了這裡。' : '紅雲沒來，倒派了你……也好。'), ...(isHong() ? [me('師兄，你要的不死命格，從來不在長城裡。')] : [me('紅雲托我帶一句話：回頭吧。')]), B('lanxia', '合扇不問事。'), act(() => { if (G.boss) { G.boss.st = 'leave'; G.boss.t = 0; G.boss.face = 1; } })];
  }
  return [];
}
export function onBlocked() {
  if (G.mapId === 'baisha') return '碼頭被長城的爪牙佔著，先解決他們再說。';
  const ob = objective();
  return ob ? '還有事未了：' + ob : '前方的路還被擋著……';
}
export { persist };
