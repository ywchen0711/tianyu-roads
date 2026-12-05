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
  antidote: ['解藥', '屠百節留下的蛇毒解藥。'], ledger: ['帳冊', '周知縣查到的時空長城帳冊。'], letter: ['南嶽密報', '伏駝寫給長城的密報：「地皇已除，南嶽在手。」'], sutra: ['蛇門令', '孤獨毒擲下的令牌，毒蛇門上下見令放行。'],
  seal: ['召皇令', '數理命皇香九齡所託，召五皇之令。'], basket: ['阿蓮的魚簍', '裡面有幾串銅錢。'], purse: ['繡花錢袋', '王夫人的錢袋。'],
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
  basket: { title: '阿蓮的魚簍', where: '白沙渡', desc: '水寇搶走了阿蓮爹的魚簍。在碼頭找回來。' },
  wolves: { title: '獵狼', where: '青石村', desc: '替獵戶老鄭打退五頭山狼（各處的狼都算）。', count: ['wolf', 5] },
  herb: { title: '採靈芝', where: '青石村', desc: '青石山道上長著三株靈芝，採來給草藥婆婆。', items: ['lingzhi', 3] },
  thugs: { title: '地痞鬧事', where: '柳河集', desc: '趕走市集西頭欺負小販的三個地痞。' },
  deliver: { title: '送藥過橋', where: '烏篷鎮', desc: '把小翠的藥送給住在東橋那頭的老秀才。' },
  flag: { title: '失落的軍旗', where: '南嶽關', desc: '老兵的軍旗遺落在西出古道上。找回來。', items: ['banner', 1] },
  caravan: { title: '馬賊懸賞', where: '南嶽關', desc: '胡商懸賞：打退六個狂沙馬賊。', count: ['sand', 6] },
  hunter: { title: '雪中尋父', where: '雪莊', desc: '阿雪的爹進雪嶺打獵，三天沒回來。' },
  riddle: { title: '猜燈謎', where: '梵天宮', desc: '燈謎攤主出了三道謎。' },
  purse: { title: '錢袋', where: '梵天宮', desc: '小偷搶了王夫人的錢袋，往城中跑了。' },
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
  if (!f.boss1) return f.lin_talked ? '到東邊碼頭趕走長城的爪牙' : '和林伯說話';
  if (!f.boss2) return S.visited.qingshi ? (f.shi_talked ? '上後山（村東）找那把刀' : '和村長石大娘說話') : '沿海岸竹林往青石村';
  if (!f.boss3) return S.visited.liuhe ? (f.zhao_talked ? '到東頭的醉仙樓追查下毒的人' : '找趙捕快打聽井水的事') : '翻過山道去柳河集';
  if (!f.antidote_given) return '把解藥交給百草堂的孫大夫';
  if (!f.boss4) return S.visited.wupeng ? '到縣衙（鎮東）見周知縣' : '沿柳河堤去烏篷鎮';
  if (!f.boss5) return S.visited.luoyan ? (f.han_talked ? '出東門，上南嶽見太陰地皇' : '見守關的韓烈校尉') : '西出古道，前往南嶽關';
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

// ---- the folk
function innSteps(n) {
  const cost = 10 + 6 * (MAPS[G.mapId].ch - 1);
  return [npc('客官，打尖還是住店？'), { choice: [
    ['住店歇息（' + cost + ' 兩，回滿並存檔）', [act(() => { if (S.gold < cost) { G.events.push({ type: 'say', text: '銀子不夠……' }); return; } S.gold -= cost; S.hp = maxHp(); S.qi = maxQi(); G.events.push({ type: 'rest' }); })]],
    ['打聽消息', [npc(GOSSIP[G.mapId] || '這年頭不太平，客官小心。')]],
    ['不用了', []],
  ] }];
}
const GOSSIP = {
  baisha: '碼頭那夥人插的旗，畫的是一道城牆。領頭的臉白得像鬼，提著一把發青光的劍。客官要去，先備幾帖金創藥。',
  qingshi: '後山那人的刀從不入鞘，人家叫他「開眼不停刀」。',
  liuhe: '醉仙樓新來的東家，眼睛綠綠的，額上箍著一條銀蛇。',
  wupeng: '周大人是個清官。清官在這世道……難哪。',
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
    case 'lin':
      if (!f.boss1) return [npc(isHong() ? '一身紅衣、背著兩卷書……您是紅雲公子？老漢聽說書的講過您。' : '少俠是外地來的吧？背上這兩卷書，倒是少見。'), npc('眼下東邊碼頭來了一夥人，插著畫了城牆的黑旗，領頭的提一把青光鬼劍，叫什麼「鬼劍齘」。'), npc('他們搶船搶魚，說這片海岸，從此歸「時空長城」。'), me('時空長城……來得比我想的還快。'), npc('少俠若肯出手，全村都記你的情。往東走，過了那面黑旗就是碼頭。'), flag('lin_talked')];
      if (!f.lin_reward) return [npc('那夥人跑了，碼頭又能出船了！這是大夥兒湊的一點心意。'), money(100), flag('lin_reward'), npc('海岸竹林往西北，就是青石村。路上小心。')];
      return [npc('少俠一路順風。')];
    case 'alian':
      if (!q.basket) return [npc('碼頭那夥人把我爹的魚簍搶走了……裡面有給我娘抓藥的錢。'), { choice: [['我替你找回來', [startQ('basket'), npc('真的嗎？他們都聚在東邊碼頭！')]], ['……', []]] }];
      if (q.basket === 'active' && S.keyItems.basket) return [npc('是我爹的魚簍！謝謝你！'), act(() => { delete S.keyItems.basket; }), give('med', 2), money(40), doneQ('basket'), exp(30)];
      if (q.basket === 'active') return [npc('魚簍是竹編的，蓋子上繫著紅繩。就在碼頭那邊。')];
      return [npc('娘吃了藥，好多了。少俠，謝謝你。')];
    case 'ahai':
      if (!f.boss1) return [npc('那面旗上的城牆，我在夢裡見過似的……聽老人說，那是一座藏在六度空間裡的城。'), npc('怎麼會冒到咱們海邊來了……')];
      return [npc('那鬼劍一揮，海面都起了青煙。少俠好身手！')];
    // ---- 青石村
    case 'shiDaniang':
      if (!f.boss2) return [npc('外鄉人？唉，你來得不巧。'), npc('後山來了個提刀的，刀從不入鞘，還帶著一夥山賊，見人就砍，連獵戶都被砍傷了。'), npc('他腰上掛的令牌，跟碼頭那夥人一模一樣。'), me('後山怎麼走？'), npc('村子東頭，過了木牌就是。'), flag('shi_talked')];
      return [npc('那把刀總算停了！孩子們終於敢出門了。石老拳師說想見你，就在大樹那兒。')];
    case 'laoZheng': {
      if (!q.wolves) return [npc('我這腿叫狼咬了，打不了獵。少俠，幫我打退五頭狼吧，酬勞少不了你的。'), { choice: [['好', [startQ('wolves')]], ['改天', []]] }];
      const [k, nn] = questProgress('wolves');
      if (q.wolves === 'active' && k >= nn) return [npc('好！這下山路安全多了。'), money(80), give('bigPill', 1), doneQ('wolves'), exp(40)];
      if (q.wolves === 'active') return [npc('已經打退 ' + k + ' 頭了，還差 ' + (nn - k) + ' 頭。山道和後山都有狼。')];
      return [npc('等腿好了，我請你吃烤山豬！')];
    }
    case 'shiQuan':
      if (!f.boss2) return [npc('老夫年輕時也走過江湖，如今老了。'), npc('小子，若你能替村子除了後山那把刀，老夫有句話送你。')];
      if (!S.techs.spin) return [npc('好！那把刀被你打停了。'), npc('老夫看你出手，招招都留著半分，像是怕傷了身邊的人。四面皆敵的時候，就別留了——'), ...(isHong() ? [narr('背上的天地二書卷微微一熱，一頁字跡泛起了紅光。')] : []), learn('spin'), npc('按住 ↓ 再出手，' + T('spin') + '，身隨招轉。只是頗耗內力。')];
      return [npc(T('spin') + '使熟了沒有？')];
    case 'herbGran': {
      if (!q.herb) return [npc('青石山道的石縫裡長著靈芝，我老了爬不動。小伙子幫我採三株來？'), { choice: [['好', [startQ('herb')]], ['下次吧', []]] }];
      const [k, nn] = questProgress('herb');
      if (q.herb === 'active' && k >= nn) return [npc('三株都齊了！這是老婆子的回禮——熬了三天的養氣湯。'), act(() => { S.qiBonus += 20; S.qi = maxQi(); toast('內力上限 +20', 3); }), give('qiPill', 3), doneQ('herb'), exp(40)];
      if (q.herb === 'active') return [npc('採到 ' + k + ' 株了，還差 ' + (nn - k) + ' 株。靈芝會發光，好認得很。')];
      return [npc('那湯喝了，內力是不是足了些？')];
    }
    // ---- 柳河集
    case 'peddler':
      if (!q.thugs) return [npc('大俠救命！西頭那幾個地痞天天來收保護費，不給就砸攤子。'), { choice: [['我去會會他們', [startQ('thugs'), act(() => G.events.push({ type: 'respawnTags' }))]], ['……', []]] }];
      if (q.thugs === 'active' && f.thugs_done) return [npc('他們跑了！這是小人一點心意。'), money(100), doneQ('thugs'), exp(40)];
      if (q.thugs === 'active') return [npc('就在市集西頭，牌坊那邊！')];
      return [npc('大俠要不要看看我的菜？新鮮的！')];
    case 'zhao':
      if (!f.boss3) return [npc('你是外地來的？鎮上出了大事——井水被人下了毒，已經倒下十幾個人了。'), npc('孫大夫說，這是蛇毒，毒蛇門的手法。我查到前幾天有人半夜在醉仙樓後院搬東西。'), npc('醉仙樓就在鎮東頭。我人手不夠……你若肯幫忙，就去看看。'), flag('zhao_talked')];
      if (!f.antidote_given) return [npc('你拿到解藥了？快送去百草堂給孫大夫！')];
      return [npc('多虧了你，柳河集才逃過一劫。往東過河堤就是烏篷鎮，路上當心。')];
    case 'sun':
      if (!f.boss3) return [npc('這毒是用百種蛇涎調的……毒蛇門的東西，老夫解不了。'), npc('下毒的人手上一定有解藥。')];
      if (!f.antidote_given) return [npc('這、這就是解藥！老夫馬上去熬。'), act(() => { delete S.keyItems.antidote; }), flag('antidote_given'), money(150), give('bigPill', 1), exp(60), npc('柳河集上下，都欠你一條命。')];
      return [npc('喝了藥的人都醒了。百草堂的藥，你隨便挑，算便宜些。')];
    case 'teller':
      return [npc('話說天宇五嶽，真佛立了五皇——中嶽天皇、東嶽古皇、西嶽命皇、南嶽地皇、北嶽鱗皇！'), npc('五皇之上還有一位紅雲驕子，人稱「兩卷書」，一身紅衣，背負天地二書卷，死了又活，活了又死……'), npc('他的詩號是這麼念的：談文論武道玄機，春夏秋冬一色衣，遨遊江湖千萬里，身藏天地兩卷書！'), me('……'), npc('客官怎麼了？聽得出神了？')];
    case 'liuGirl':
      return [npc(f.boss3 ? '井水乾淨了，花也開得好了。送你一朵吧。' : '醉仙樓的東家？他呀，眼睛綠綠的，看人的時候像蛇一樣……')];
    // ---- 烏篷鎮
    case 'xiaocui':
      if (!q.deliver) return [npc('客官，能幫個忙嗎？東橋那頭的老秀才病了，這帖藥我送不過去——雨太大，船也不能撐。'), { choice: [['交給我', [startQ('deliver')]], ['……', []]] }];
      if (q.deliver === 'active' && f.delivered) return [npc('送到了？太好了！這是給你的謝禮。'), money(70), give('qiPill', 2), doneQ('deliver'), exp(50)];
      if (q.deliver === 'active') return [npc('老秀才就住在東橋過去那間屋子前。')];
      return [npc('雨停的時候，我撐船帶你遊烏篷河。')];
    case 'xiucai':
      if (q.deliver === 'active' && !f.delivered) return [npc('咳咳……是小翠托你送藥來的？好孩子。'), flag('delivered'), npc('老夫讀了一輩子書，只學會一件事：這世道，筆桿子不如刀把子。'), ...(isHong() ? [me('書，也能是兵器。'), npc('……呵，那你這兩卷，可別讀破了。')] : [])];
      return [npc('周大人是個好官……可好官，往往活不長。')];
    case 'gengfu':
      return [npc('天乾物燥——小心火燭——'), npc(f.boss4 ? '這兩天夜裡總算安穩了。' : '這幾夜我總看見屋頂上有個人影，手裡拎著酒葫蘆，走路搖搖晃晃，腳下卻一點聲音也沒有。')];
    case 'zhou':
      if (!f.boss4) return [npc('你就是柳河集那位俠士？趙捕快已經派人傳過話了。'), npc('本官查到，有一筆筆糧草銀錢，經幾座城鎮周轉，流進一個叫「時空長城」的地方。帳冊就在本官手上。'), npc('這些天總覺得有人盯著本官——'), { narr: '窗外，雨聲裡傳來一聲極輕的瓦響，還有一股酒氣。' }, me('退後！'), act(() => { G.events.push({ type: 'eventArena' }); })];
      return [npc('帳冊上寫著，長城的銀子都送往南嶽。收帳的人，署名是「地皇」。'), npc('南嶽地皇是真佛立的五皇之一，怎會收長城的錢？……俠士，你往西去南嶽關看看吧。')];
    // ---- 南嶽關
    case 'huShang': {
      if (!q.caravan) return [npc('狂沙馬賊劫了我三車貨！我出賞金，打退六個馬賊，一百五十兩！'), { choice: [['成交', [startQ('caravan')]], ['再說', []]] }];
      const [k, nn] = questProgress('caravan');
      if (q.caravan === 'active' && k >= nn) return [npc('痛快！說好的賞金，一分不少。'), money(150), doneQ('caravan'), exp(60)];
      if (q.caravan === 'active') return [npc('打退了 ' + k + ' 個，還差 ' + (nn - k) + ' 個！古道和關外都有。')];
      return [npc('等商路通了，我給你帶西域的葡萄酒！')];
    }
    case 'oldSoldier':
      if (!q.flag) return [npc('我在這關上守了三十年。上個月巡邊遭了埋伏，營裡的軍旗丟在了西出古道上……'), npc('軍旗丟了，是當兵的恥辱。你若撿到，替我帶回來，我教你一手看家本事。'), startQ('flag')];
      if (q.flag === 'active' && questProgress('flag')[0] >= 1) return [npc('是它……是它！'), npc('好，老兵說話算話。當年陣前見過一位高人，一招化三，三路齊至——你也試試。'), ...(isHong() ? [narr('書卷又亮了一頁。')] : []), learn('triple'), doneQ('flag'), exp(60)];
      if (q.flag === 'active') return [npc('軍旗是紅底黑字，插在古道半路的一棵枯樹附近。')];
      return [npc(T('triple') + '，練得怎麼樣了？')];
    case 'hanLie':
      if (!f.boss5) return [npc('站住！……你不是馬賊。'), npc('南嶽太陰地皇這半年不見外人，卻放任狂沙馬賊在關外劫掠。關裡的兵被調走了大半。'), npc('地皇今晚在東門外的山道上「巡山」。你若有膽，就隨我出關問個明白！'), flag('han_talked')];
      return [npc('伏駝身上搜出一封密報，寫著「地皇已除，南嶽在手」。真正的地皇……早就不在了。'), npc('他提到北嶽的鱗皇，說毒蛇門不肯聽長城的。往北越過雪嶺就是雪莊。保重！')];
    // ---- 雪莊冰潭
    case 'hunterGirl':
      if (!q.hunter) return [npc('我爹進雪嶺打獵，三天都沒回來……'), { choice: [['我去找他', [startQ('hunter')]], ['……', []]] }];
      if (q.hunter === 'active' && f.hunter_found) return [npc('爹回來了！你救了我們一家。'), give('bigPill', 2), money(60), doneQ('hunter'), exp(60)];
      if (q.hunter === 'active') return [npc('我爹穿著褐色的皮襖，雪嶺半路有個獵人歇腳的地方。')];
      return [npc('雪快停了。')];
    case 'lostHunter':
      return [npc('有人……？咳，我叫雪狼咬傷了腿，困在這裡兩天了。'), npc('我自己慢慢走回村去，謝謝你，好心人。'), flag('hunter_found'), act(() => { n.hidden = true; })];
    case 'villager6':
      if (!f.boss6) return [npc('冰潭那邊是鱗皇大人和毒蛇門的地方。'), npc('他最疼的徒弟黑蟒，前些日子被一個搖扇子的書生帶走了，從此鱗皇見了外人就拔劍。'), npc('潭在村東頭，你……你可千萬小心。')];
      return [npc('鱗皇大人讓門徒下山了，說要去找什麼長城。')];
    case 'huiming':
      if (!f.boss6) return [npc('阿彌陀佛。鱗皇並非惡人，只是失了徒弟，心如寒冰。'), npc('施主若要上冰潭，貧僧只求一件事——別傷他。')];
      if (!S.techs.heal) return [npc('冰潭的劍聲停了。多謝施主手下留情。'), npc('貧僧無以為報，教施主一門收心養氣的法子。'), ...(isHong() ? [narr('書卷上一頁淡淡的字，像雪融一樣亮了起來。')] : []), learn('heal'), npc('按住 ↓ 再運氣（I），' + T('heal') + '，以內力療傷。')];
      return [npc('寒冰也有化的一天。施主一路保重。')];
    // ---- 梵天宮
    case 'riddle': {
      if (q.riddle === 'done') return [npc('猜謎的高手！明年再來！')];
      const R3 = [['一口咬掉牛尾巴（打一字）', ['告', '吉', '牛'], 0], ['千里相逢（打一字）', ['逢', '重', '遠'], 1], ['半部春秋（打一字）', ['春', '夏', '秦'], 2]];
      const ask = (i) => {
        if (i >= R3.length) return [npc('三道全中！這盞走馬燈和賞錢歸你了。'), money(120), give('bigPill', 1), doneQ('riddle'), exp(50)];
        const [qq, opts, ans] = R3[i];
        return [npc('第' + '一二三'[i] + '道：' + qq), { choice: opts.map((o, k) => [o, k === ans ? [npc('答對了！'), ...ask(i + 1)] : [npc('不對不對，再想想！')]]) }];
      };
      if (!q.riddle) return [npc('燈夜猜謎，猜中三道有賞！'), startQ('riddle'), ...ask(0)];
      return [npc('再來？'), ...ask(0)];
    }
    case 'lady7':
      if (!q.purse) return [npc('小偷！有個蒙面的小偷搶了我的錢袋，往城裡跑了！'), { choice: [['我去追', [startQ('purse'), act(() => G.events.push({ type: 'respawnTags' }))]], ['……', []]] }];
      if (q.purse === 'active' && S.keyItems.purse) return [npc('我的錢袋！多謝少俠！'), act(() => { delete S.keyItems.purse; }), money(120), doneQ('purse'), exp(40)];
      if (q.purse === 'active') return [npc('他往雜貨鋪那邊跑了！')];
      return [npc('今晚的燈真好看。')];
    case 'child7':
      return [npc(f.boss7 ? '法庭那邊剛才好大的動靜，命皇大人的命盤轉得飛快！' : '聽說命皇大人今晚坐堂，要審一個「從天上掉下來的案子」！')];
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
    case 'guijian': return [narr('鬼劍落地，青煙散去，水寇們四散奔逃。'), narr('他身上有一枚黑鐵令牌，刻著城垛之形。背面刻著「青石」。'), key('token1'), act(() => { if (S.quests.basket === 'active') { S.keyItems.basket = true; toast('找到了阿蓮的魚簍'); } }), me('長城令……青石，是西北邊的青石村？')];
    case 'kaiyan': return [narr('那把從不入鞘的刀，終於停了。'), narr('他腰間又是一枚長城令，這一枚的背面刻著「柳河」。'), key('token2'), me('長城用一枚枚令牌，把一路的惡人串在了一起。')];
    case 'tubaijie': return [B('tubaijie', '龍……龍族的小子。解藥給你，今日之仇，毒蛇門記下了。'), key('antidote'), B('tubaijie', '長城答應過我，事成之後，天下的龍都歸我吃。哼。'), B('tubaijie', '他們下一個要殺的，是烏篷鎮的周知縣。信不信由你。'), leave(1), narr('他身形一晃，翻過屋脊不見了。')];
    case 'zuidao': return [narr('雨還在下。醉刀倒在泥水裡，酒葫蘆滾到了橋邊。'), { who: { name: '周知縣', hero: 'npc_zhou' }, text: '俠士……本官這條命，是你給的。' }, act(() => { S.keyItems.ledger = true; })];
    case 'wanlijiang': return [B('fuduo', '嘿嘿……長城的人，殺不完的。'), B('fuduo', '萬里疆早就死了，是魔空大人親手送他走的。我不過借他的臉皮用用。'), key('letter'), B('fuduo', '你以為贏了？藍霞軍師的棋盤上，我只是一顆小子。'), leave(1), narr('伏駝佝僂著背，鑽進夜色裡不見了。'), { who: { name: '韓烈校尉', hero: 'npc_han' }, text: '假的……這半年，我們守的竟是個假地皇！' }];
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
