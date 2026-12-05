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

## The journey

| | Place | Trouble | Boss | Sourced moves (name cards) |
|---|---|---|---|---|
| 1 | 白沙渡 | the Wall's men take the docks | 時空長城 鬼劍齘 | — |
| 2 | 青石村 | a blade that never sheathes | 時空長城 開眼不停刀 | — |
| 3 | 柳河集 | the well poisoned with snake venom | 魔蛇至尊 屠百節 (flees) | — |
| 4 | 烏篷鎮 | an assassin comes for the magistrate | 黓門殺手 醉刀 | — |
| 5 | 南嶽關 | the southern lord has not come down from the peak for half a year | 南嶽太陰地皇 萬里疆 → unmasked as 獠面青公 伏駝 | 散元線 (binds: slows, no dodge) |
| 6 | 雪莊冰潭 | 鱗皇's disciple 黑蟒 has been taken | 北嶽鱗皇 孤獨毒 | 冷蛇飛鳳劍招, 凍霜冰劍, 冰霜衝元, 冰錐穿心 |
| — | 中嶽天道 (road) | 天皇 must be drawn out of seclusion | 中嶽 天皇 | 天地雙掛, 右開天左闢地．開天闢地一貫長虹, 日月並行, 倒行沌波, 急凍梅花雪裡不凋 |
| 7 | 梵天宮 | a trial at the court for the 召皇令 | 西嶽數理命皇 香九齡 | 通真穴手, 開天撥雲手, 風捲殘霞, 破霞掌箭, 重兵出境, 神兵壓境 |
| — | 不毛曠地 (road) | the Wall's acting lord | 時空長城 魔空 | 萬幻魔體 |
| 8 | 時空長城 | the gate guard; the strategist | 銀面劍帝 → unmasked as 東嶽八世古皇 殷無邪 · 時空長城軍師 藍霞卜萬年 | 浩力原掌, 皇室大千 · 藍光扇 |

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
- `tools/thumb.mjs`: makes the thumbnail.

Credits and licences: [CREDITS.md](CREDITS.md).
