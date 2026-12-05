# 天宇江湖路 Tianyu Roads

An unofficial fan edition of [江湖路 Jianghu Roads](https://ywchen0711.github.io/jianghu-roads/), a pixel-art wuxia side-scrolling
action RPG. The heroes, villains and the five lords of the peaks come from the Taiwanese puppet show **天宇布袋戲**
(created and voiced by 黃文耀). Play as **紅雲驕子 兩卷書**: red-and-white hair, dressed all in red, the 天地二書卷 on his back
and a book scroll in his hand. All text is in Traditional Chinese.

談文論武道玄機，春夏秋冬一色衣，遨遊江湖千萬里，身藏天地兩卷書。

真佛 set up five lords (五皇) on the five peaks of 天宇 to hold back 時空長城, the Space-Time Wall. Now the Wall's strategist has
started to move, and one of the five lords is no longer who he seems. 紅雲 sets out from the fishing village of 白沙渡. He crosses
the southern, northern, central and western peaks and the barren waste, and goes on to the Wall itself.

## Controls

| | Keyboard | Gamepad | Touch (landscape) |
|---|---|---|---|
| Move | ← → / A D | d-pad / left stick | stick (left) |
| Jump | K / Space | A | 跳 |
| Attack (three-hit combo; in the air: a rising cut) | J | X | 攻 |
| Dodge (a quick dash, invulnerable) | L / Shift | B | 閃 |
| Qi technique (costs 內力) | I | Y | 氣 |
| Guard 招架 (hold; tap just before a hit to parry) | O / F | LT / RT | 架 |
| Talk / enter a shop or inn | E / ↑ | RB / ↑ | 談 (appears near people) |
| Medicine | U | LB | 藥 |
| Menu (status, items, techniques, tasks, 江湖圖, system) | Esc / Tab · M opens the map | Start · Back | ☰ |

**Techniques.** Each hero calls the five technique slots by the names of his own moves. 兩卷書's are:

| Slot | Input | Move |
|---|---|---|
| Qi | I | 紅雲一氣 |
| Spin | ↓ + J | 紅雲風暴 |
| Lunge | J while dodging | 空體移形 |
| Triple qi | I, once learned | 萬道紅雲 |
| Heal | ↓ + I | 反璞歸真 |
| Combo finisher | third J | 金鴒舞翼 |

**Move cards.** When a hero or a boss uses a named move, its name appears as a calligraphy card over a sweep of ink.

**Guard, parry, reflect (招架・反彈).** 一劍忘齡 teaches this in 白沙渡.

- **Guard.** Hold the guard to block blows from the front. You take a little chip damage, and each block drains the guard meter (the 架 bar under the HUD). When the meter empties, the guard breaks and you are stunned for a moment.
- **Parry 「招架」.** Press guard in the last instant before a hit lands: you take no damage, the attacker reels, time slows for a beat, and your next strike counts double.
- **Reflect 「反彈」.** Parry a projectile or a qi attack and it flies back at whoever threw it.
- **兩卷書** raises his scroll unrolled as a shield, and characters from his poem ricochet off it. The other heroes guard with their own weapon.

**Boss ultimates (大招).** Before an ultimate lands:

- the boss glows and rings of light close in on him;
- the move's card appears, with how to answer it underneath: 可反彈 (parry it back), 可招架 (guard or parry it), 不可招架・閃避 or 不可招架・躍起 (only a dodge or a jump avoids it);
- markers show on the ground (a line where a beam will pass, the reach of a shockwave, the lit floor before a rush or a quake);
- the world behind the fight darkens while it plays out.

Giant projectiles go through a plain guard; only a perfect parry turns them back. Cards with a sourced name are in calligraphy. The others carry descriptive names in 〔〕 and are not canon. Some regular soldiers (spearmen, armoured soldiers, 毒蛇門 disciples, desert raiders) sometimes wind up a 重擊 (a heavy blow), marked by an orange glow.

## The journey

| | Place | Trouble | Boss | Ultimates (〔〕 = descriptive, not canon) |
|---|---|---|---|---|
| 1 | 白沙渡 | the Wall's men take the docks | 時空長城 鬼劍齘 | 〔鬼劍三連〕 rush, 〔青煙鬼火〕 barrage |
| 2 | 青石村 | a blade that never sheathes | 時空長城 開眼不停刀 | 〔不停刀浪〕 quake, 〔開眼連斬〕 rush |
| 3 | 柳河集 | the well poisoned with snake venom | 魔蛇至尊 屠百節 (flees) | 〔百蛇噴毒〕, 〔萬蛇落〕, 〔蛇毒瘴〕 |
| 4 | 烏篷鎮 | an assassin comes for the magistrate | 黓門殺手 醉刀 | 〔醉步連刀〕, 〔醉灑飛刀〕 |
| 5 | 南嶽關 | the southern lord has not come down from the peak for half a year | 南嶽太陰地皇 萬里疆 → unmasked as 獠面青公 伏駝 | 〔陰風蝕骨〕, 〔太陰鬼燐〕 → **散元線** (binding threads), 〔駝影撞山〕, 〔剝皮陰風〕 |
| 6 | 雪莊冰潭 | 鱗皇's disciple 黑蟒 has been taken | 北嶽鱗皇 孤獨毒 | **冰錐穿心** (falling ice), **冰霜衝元** (rush), **凍霜冰劍** (giant ice sword), **冷蛇飛鳳劍招** |
| — | 中嶽天道 (road) | 天皇 must be drawn out of seclusion | 中嶽 天皇 | **天地雙掛** (twin giant crescents), **右開天左闢地．開天闢地一貫長虹** (rainbow beam), **日月並行**, **倒行沌波** (waves from the edges), **急凍梅花雪裡不凋** |
| 7 | 梵天宮 | a trial at the court for the 召皇令 | 西嶽數理命皇 香九齡 | **神兵壓境**, **重兵出境**, **破霞掌箭**, **開天撥雲手**, **通真穴手**, **風捲殘霞** |
| — | 不毛曠地 (road) | the Wall's acting lord | 時空長城 魔空 | **萬幻魔體**, 〔五彩魔光〕, 〔魔空裂地〕 |
| 8 | 時空長城 | the gate guard; the strategist | 銀面劍帝 → unmasked as 東嶽八世古皇 殷無邪 · 時空長城軍師 藍霞卜萬年 | **浩力原掌**, 〔銀面劍幕〕 → **皇室大千**, 〔刀劍雙修〕, 〔古皇威壓〕 · **藍光扇**, 〔張扇天風〕, 〔扇影千羽〕, 〔合扇問天〕, 〔一扇開六度〕 |

Inns, shops, smiths, the 武館, the 江湖圖 and the side tasks work as in the original. Saves go to `localStorage` under
`tianyu-roads-v1` (the original uses `jianghu-roads-v1`).

## Characters and sources

The names, titles, poems (詩號), looks and move names follow these pages. Anything the sources do not give is this game's own
filler and is marked so in the character's in-game description (「為本作所配」): robe colours, most dialogue, and why someone is in
a given town. The five lords' looks and moves come from the user's own notes, checked against the 天宇布袋戲 summaries below.
Where a hero has no sourced move for a slot, the slot keeps its plain name (劍氣, 旋風斬, 流星突, 三疊劍氣, 回春訣).

| Character | Used as | Source of name, look and moves |
|---|---|---|
| 紅雲驕子 兩卷書 | protagonist (scroll) | [jendow 兩卷書](https://www.jendow.com.tw/wiki/兩卷書) · [newton 紅雲驕子兩卷書](https://www.newton.com.tw/wiki/紅雲驕子兩卷書) · [narkive](https://db.entmt.narkive.tw/YEpAws3A) · [pixnet 詩號](https://pshin63.pixnet.net/blog/posts/9452899280) |
| 一揮長虹 造天筆 | hero (七孔鳳凰筆) | [newton 一揮長虹造天筆](https://www.newton.com.tw/wiki/一揮長虹造天筆) |
| 應天風 秋八月 | hero (葬日劍) | [newton 秋八月](https://www.newton.com.tw/wiki/秋八月) · [narkive](https://db.entmt.narkive.tw/YEpAws3A) |
| 靜海仙龍 東方孤行 | hero | [newton 天宇布袋戲](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) · [pixnet](https://pshin63.pixnet.net/blog/posts/9452899280) |
| 天下一劍 披雪飛 | hero (渡霜劍) | [newton 天宇布袋戲](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 一生一愛一字刀 悟刀生 | hero | [jendow 兩卷書](https://www.jendow.com.tw/wiki/兩卷書) · [pixnet](https://pshin63.pixnet.net/blog/posts/9452899280) |
| 藏神秘 | ally, informant (五花衣) | [newton 藏神秘](https://www.newton.com.tw/wiki/藏神秘) |
| 真佛 | voice in the prologue | [newton 天宇布袋戲](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 鬼劍齘, 開眼不停刀 | bosses 1–2 (時空長城) | [pttstudios 時空長城](https://pttstudios.com/SKYU/17Kc5hrW) |
| 魔蛇至尊 屠百節 | boss 3 (毒蛇門) | [jendow 天宇布袋戲](https://www.jendow.com.tw/wiki/天宇布袋戲) |
| 醉刀 (黓門) | boss 4 | [jendow 天宇布袋戲](https://www.jendow.com.tw/wiki/天宇布袋戲) |
| 萬里疆 / 獠面青公 伏駝 | boss 5 | user notes · [pttstudios](https://pttstudios.com/SKYU/17Kc5hrW) · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 北嶽鱗皇 孤獨毒 | boss 6 | user notes · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 中嶽 天皇 | the trial on the central road | user notes · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 西嶽數理命皇 香九齡 | boss 7 (梵天命盤) | user notes · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 魔空 | boss on the barren waste | [pttstudios](https://pttstudios.com/SKYU/17Kc5hrW) · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 銀面劍帝 / 東嶽八世古皇 殷無邪 | boss 9 | user notes · [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) |
| 時空長城軍師 藍霞卜萬年 | final boss (fan) | [newton](https://www.newton.com.tw/wiki/天宇布袋戲/5145216) · [pttstudios 詩號](https://pttstudios.com/SKYU/1MEC5Gsv) · [pttstudios](https://pttstudios.com/SKYU/17Kc5hrW) |

### Townsfolk

Every named townsperson is a 天宇 character. The show has almost no shopkeepers, innkeepers or fishermen, so most of these are
canon characters placed in a plausible role (a gentle or comic character as an innkeeper, a healer as the herb-seller). All are
drawn on the hero sheet as people of the 江湖 (`folk()` in `js/chars.js`): crossed-collar robes and sashes, 短打 and aprons, an
official's 烏紗帽, a constable's tasselled hat, 袈裟, buns with pins and flowers, 頭巾 and 斗笠, with canes, fans, hammers,
abacuses, baskets and medicine boxes. Their bodies are drawn in code (`drawFolk` in `js/render.js`, builds in `BODIES` in
`js/chars.js`). Each has a height, shoulder width, belly, stoop, a long robe or 短打, and a stance with its own idle loop:
- hands behind the back, arms folded, a hand on the hilt, leaning on a cane;
- fanning, smoking the pipe, counting on the abacus;
- wiping a table, hammering, the boatwoman's pole, praying with beads;
- children fidgeting, blind 冉七 tilting his head, 藏神秘 swaying;
- the 江湖 types greet the hero with a 抱拳 salute when he comes near.

Their own head pixels sit on top, so hats and faces attach as on the heroes. Their looks are this game's own unless noted as
sourced. Source keys:

- **NW** = [newton 天宇布袋戲](https://www.newton.com.tw/wiki/天宇布袋戲/5145216)
- **JD** = [jendow 天宇布袋戲](https://www.jendow.com.tw/wiki/天宇布袋戲)
- **JD-兩卷書** = [jendow 兩卷書](https://www.jendow.com.tw/wiki/兩卷書)
- **JD-千少一** = [jendow 千少一九九九](https://www.jendow.com.tw/wiki/千少一九九九)
- **JD-杜** = [jendow 杜鳳兒](https://www.jendow.com.tw/wiki/杜鳳兒)
- **JD-銀河** = [jendow 銀河行](https://www.jendow.com.tw/wiki/銀河行)
- **JD-秋八月** = [jendow 秋八月](https://www.jendow.com.tw/wiki/秋八月)
- **JD-上官星** = [jendow 上官星](https://www.jendow.com.tw/wiki/上官星)
- **PTT-花經** = [pttstudios 花經七王](https://pttstudios.com/SKYU/1WsYSe5b)
- **PIX** = [pixnet 詩號](https://pshin63.pixnet.net/blog/posts/9452899280)

| Town | Role | Character | Source |
|---|---|---|---|
| 白沙渡 | elder, main quest | 銀河行 (八衡之首) | JD-銀河 |
| 白沙渡 | girl, 竹簍 task | 顧馡雲 (顧天缺's daughter) | NW, JD-秋八月 |
| 白沙渡 | teaches 招架 | 一劍忘齡 (old swordsman; worn sword after 「一孔殘劍」) | NW |
| 白沙渡 | innkeeper | 千少一九九九 (lazy, half-shut eyes, flower pipe: sourced look) | JD-千少一 |
| 青石村 | village head | 蟠日龍妃 玉姣容 | NW |
| 青石村 | hunter, wolf task | 萬年不死 長生竹 | NW |
| 青石村 | teaches the spin | 血指老人 (turned down the 天皇 seat) | NW |
| 青石村 | herbs task | 思雅嫻 (a 神手, healer) | JD-千少一 |
| 青石村 | innkeeper | 雲瀟灑 | JD-秋八月 |
| 柳河集 | stall keeper, thugs task | 阿圖 (childlike after a heavy blow) | NW, JD |
| 柳河集 | constable | 鬼衙判官 洪包通 | NW |
| 柳河集 | doctor | 醫怪 莫言悔 | NW, JD |
| 柳河集 | storyteller | 冉七 (musician; blindfold from a single unverified snippet) | JD-秋八月 |
| 柳河集 | 武館, teaches the lunge | 天涯舞劍塵 | NW |
| 柳河集 | smith | 憨龍 (a big lug) | NW, JD |
| 柳河集 | flower girl | 華容嫣然 (花神令) | JD-上官星 |
| 柳河集 | innkeeper | 管九 | JD-兩卷書 |
| 烏篷鎮 | boatwoman, delivery | 彩衣女聖 千年蘭 | NW, JD |
| 烏篷鎮 | the sick scholar | 碧海春霖 杜鳳兒 | JD-杜 |
| 烏篷鎮 | night watchman | 臉無形 南宮秋 (紅雲's undercover man) | NW |
| 烏篷鎮 | magistrate | 思遠人 白香禮 (Confucian judge) | JD-杜 |
| 烏篷鎮 | innkeeper | 養生主 | JD-兩卷書 |
| 南嶽關 | merchant, bounty | 董萬金 (金磚大道) | NW, JD |
| 南嶽關 | veteran, teaches triple | 嘆無情 憫世生 | NW, JD |
| 南嶽關 | holds the pass | 正聯會長 | JD-兩卷書 |
| 南嶽關 | smith | 一好漢 | NW, PIX |
| 南嶽關 | innkeeper | 老祝 (old servant) | NW |
| 雪莊 | boy, lost father | 破雲虬龍 小天真 (carries the 虎骨彎鐮) | NW |
| 雪莊 | the lost hunter | 彎月狐 (traded his sickle for medicine) | NW |
| 雪莊 | 紅雲's wife | 夢雨涵 | NW, JD-兩卷書 |
| 雪莊 | monk, teaches heal | 慈悲狂人 不像僧 | NW, JD-兩卷書 |
| 雪莊 | innkeeper | 花紗 (紅粉聯盟) | NW, JD-兩卷書 |
| 梵天宮 | riddles | 占星游士 羅雀 (one of 藍霞's 甲魚十八智) | PIX |
| 梵天宮 | the robbed lady | 天香王 霜月嬋 | PTT-花經, NW |
| 梵天宮 | boy | 上官星 (小星, 紅雲's son, raised by 千少一) | JD-上官星 |
| 梵天宮 | smith | 頂天立地 一枝梅 | NW |
| 梵天宮 | innkeeper | 緋雲 | JD-秋八月 |
| 梵天宮, 時空長城 | informant, camp | 江湖閒人 藏神秘 | [newton 藏神秘](https://www.newton.com.tw/wiki/藏神秘) |

Series overview: [Wikipedia 天宇布袋戲](https://zh.wikipedia.org/wiki/天宇布袋戲).

## Development

Plain HTML, canvas and ES modules, with no build step. Serve the folder over HTTP (ES modules do not load from `file://`).

- `js/cast.js`: the cast. It holds palette remaps, code-drawn hair, crowns, masks, the 天地二書卷 on the back, the 梵天命盤
  and 魔空's five-coloured hair. It draws the book scroll (`drawScroll`: rolled when idle, unrolled with columns of ink when it
  strikes) and the folding fan. Each hero's `moves` are listed here.
- `js/chars.js`: bosses (`mvNames`, `styles`, `unmask`), their men and the townsfolk.
- `js/story.js`: every line and side task.
- `js/render.js`: the technique styles: script, glyph, wind, palm, ice, thread, sun and moon, plum blossom, falling blades.
- `js/ui.js`: the move cards (`showMove`).
- `tools/fonts.py`: re-subsets 源雲明體 after any text change.
- `tools/smoke.mjs [hero]`: plays the whole game to the ending.
- `tools/tianyu.mjs [WxH] [hero]`: takes a screenshot of every boss, each technique, a town and the ending.
- `tools/closeup.mjs`: close-ups of the characters.
- `tools/ult.mjs`: one contact sheet per boss of every ultimate (telegraph and move).
- `tools/folk.mjs`: the townsfolk with their names, in every town.
- `tools/npcs.mjs`: all townsfolk on one sheet (`shots/npcs.png`).
- `tools/balance.mjs [hero]`: the autopilot without god mode, counting deaths.
- `tools/thumb.mjs`: makes the thumbnail.

Credits and licences: [CREDITS.md](CREDITS.md).
