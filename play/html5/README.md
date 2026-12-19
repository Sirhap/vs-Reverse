# BVN 3.3 原生 HTML5 重建

目标是按原版 3.3 对齐界面、动作和规则，手机触控只改变输入方式。网页运行时不使用 SWF 或 Ruffle。

本目录是从既有 AS3 仓库和验收记录重新建立的实现，**不是**早先未能推送的 `26cace8`。基础模块通过测试不代表已经能玩，也不代表原版画面已经恢复。

```sh
node --test play/html5/tests/*.test.mjs
python3 play/html5/tools/verify-reference.py /path/to/authorized-bvn-3.3.swf
```

校验脚本只读取自行准备的参考档案，核对原始字节和内嵌素材目录，不启动 Flash、不复制原始素材。没有同一版本的素材或浏览器对照证据时，不将相应画面标记为还原。

## 原版参考

原始档案是上游仓库 `play/games/bvn-3.3/` 中的 3.3 启动页所引用的版本。只使用有权取得的本地副本，并通过上面的校验。第一场画面对照所需的 ZIP 条目：

- `assets/map/xianshi.swf`：实际场地。相邻 PNG 是选图缩略图，不能代替场地图层。
- `assets/fighter/ichigo.swf`：一护，首形态符号 #642。
- `assets/fighter/naruto.swf`：鸣人，首形态符号 #737。

SWF 仅用于离线核对和导出，运行时只读取由这些参考归档提取并逐帧校验的资源。

## 恢复这份重建检查点

Git 基线是 `63054ed69ea96380ca008ea232bbac308edb4447`。如果使用仅含源码的检查点 ZIP，把其中的 `play/html5/` 放回该基线仓库，再运行上面的测试。ZIP 不包含游戏素材、浏览器或旧的丢失提交。

已装 Playwright 时，可单独验证真实 Chromium 的横竖屏模拟触控：

```sh
CHROMIUM_PATH=/path/to/chromium node play/html5/tests/touch-controls.browser.mjs
```

该测试只运行触控测试页，不是原版画面对照。

## 原画对照预览（开发中）

```sh
python3 play/html5/tools/serve-preview.py --port 8765 --art-root /path/to/private/export
# 打开 http://127.0.0.1:8765/html5/
```

预览仅绑定本机。参考 SWF 保持在另一个目录，服务端不给浏览器提供 SWF。PNG 与布局需匹配源码内审定的清单摘要；未准备或未通过时，页面不显示占位画面。第一阶段只核对现世和双方站姿的取景、图层与原版像素，不包含开战动画、碰撞或实战。

有本地、经校验的原始档案与 FFDec 26.6.0 时，重做素材目录：

```sh
# 路径示例：请全部放在仓库外。
BASE=/path/to/local-research
python3 play/html5/tools/export-xianshi.py "$BASE/bvn33-main.swf" \
  --ffdec "$BASE/ffdec-26.6.0/ffdec.jar" --output "$BASE/native-private/xianshi"
# originals 只需已核验的 ichigo.swf 和 naruto.swf（上面两条 ZIP 成员）。
python3 play/html5/tools/export-fighter-idle.py "$BASE/originals" "$BASE/fighter-idle-export"
cp -R "$BASE/fighter-idle-export/fighters" "$BASE/native-private/"
python3 play/html5/tools/pack-original-scene.py "$BASE/native-private"
python3 play/html5/tools/serve-preview.py --art-root "$BASE/native-private"
```

生成的摘要应与 `preview.mjs` 中的审定值一致；不一致时不要替换审定值来让画面通过。桌面和模拟手机验收脚本是 `play/html5/tests/original-stage.browser.mjs`。本预览只证明同版素材得到了原生 Canvas 绘制，不是 Adobe Flash 整场逐像素对照。

## 单人走路验证

带经核对的走路资产时，打开 `/html5/?mode=walk`。A/D 或屏幕方向键控制一护，鸣人不移动。这个范围只验证原版地面走路、转向、松键停下和动画，不是可完成的一局；角色间交互、跳跃、普攻和脚步声音都未打开。`play/html5/tests/stock-walk.browser.mjs` 在 Chromium 键盘、竖屏和横屏模拟实际发出输入并核对步进。

走路的私有素材可用同一批已核验的两份原始角色档案重做：

```sh
python3 play/html5/tools/export-stock-walk.py "$BASE/originals" "$BASE/stock-walk-export"
node play/html5/tools/pack-original-walk.mjs \
  --export-dir "$BASE/stock-walk-export" --out-art-root "$BASE/native-private"
```

## 首次自然跳跃验证

带经核对的跳跃资产时，打开 `/html5/?mode=jump`。站在现世主地板，用 K 或「跳」触控键做一护的首次自然跳跃。该模式只覆盖受控单次起跳与落地，不开放空中攻击、二段跳或对局。缺少跳跃素材时不会用站姿或其他帧代替。

```sh
python3 play/html5/tools/export-stock-jump.py "$BASE/originals" "$BASE/stock-jump-export"
node play/html5/tools/pack-original-jump.mjs \
  --export-dir "$BASE/stock-jump-export" --out-art-root "$BASE/native-private"
```

`play/html5/tests/stock-jump.browser.mjs` 实际发送 K 或模拟触控，对照升降轨迹、显示帧、116.25 像素跳高和落地。如果其中任一浏览器场景未通过，不会保存进度截图。

## 首段普攻验证

原版两套攻击／被打图集准备齐全后，打开 `/html5/?mode=first-j`。近距验证使用受控站位，不是原版开局默认出生点；加上 `&range=miss` 则在原版站位测试挥空。J 或「攻」只执行一护第一段地面普攻，新开页面可再试一次。页面数值是原始血量验证读数，不是原版 HUD。玩法不包含后续连段、格挡、投技、击倒结算或完整模式。

```sh
python3 play/html5/tools/export-stock-first-j.py "$BASE/originals" "$BASE/stock-first-j-export"
python3 play/html5/tools/export-stock-naruto-hurt.py "$BASE/originals" "$BASE/stock-naruto-hurt-export"
node play/html5/tools/pack-original-first-j.mjs \
  --ichigo-export-dir "$BASE/stock-first-j-export" \
  --naruto-export-dir "$BASE/stock-naruto-hurt-export" --out-art-root "$BASE/native-private"
```

浏览器正向用例对照同一击只扣一次（1000→960）及鸣人被打和恢复帧。挥空对照在完整攻击结束后仍为 1000。用例 `play/html5/tests/stock-first-j.browser.mjs`。

首段 J 的特效／声音作为独立素材包校验。准备好同版 `effect.swf` 时，可另行生成原版挥刀声 #73、命中声 #27 和接触火花 #519：

```sh
python3 play/html5/tools/export-ichigo-first-j-effects.py \
  "$BASE/originals/ichigo.swf" "$BASE/originals/effect.swf" \
  --ffdec "$BASE/ffdec-26.6.0/ffdec.jar" --output "$BASE/first-j-effects"
node play/html5/tools/pack-original-first-j-fx.mjs \
  --export-dir "$BASE/first-j-effects" --out-art-root "$BASE/native-private"
```

用 `BVN_REQUIRE_FIRST_J_FX=1` 令首段 J 的浏览器验收同时要求原版声音和接触火花。

## 二段 J 连段与格挡验证

`/html5/?mode=j-chain&scenario=chain` 启用受控一护 J1→J2：实战按住 J，只有原作 F135 已授予下一动作后才会进入二段；F133/134 早按后再松手不会缓存。原版受击保护结束、鸣人处于已更新的 F1040 碰撞时，二段 F148 可命中，三次原始血量为 1000、960、910。使用已核验的首段音效和特效，仅在符合各自触发条件时播放。

```sh
python3 play/html5/tools/export-stock-second-j.py "$BASE/originals" "$BASE/stock-second-j-export"
node play/html5/tools/pack-original-second-j.mjs \
  --export-dir "$BASE/stock-second-j-export" --out-art-root "$BASE/native-private"
```

`play/html5/tests/stock-j-chain.browser.mjs` 检查三种输入环境。设置 `BVN_REQUIRE_SECOND_J_CONTACT=1` 才要求真实第二次扣血。

`/html5/?mode=j-chain&scenario=guard` 用 S（或「防」）控制鸣人、用 J（或「攻」）控制一护。此处 S 是验证用绑定，不是原版 P2 默认键。此模式只允许验证普通格挡一护首段 J，不包含破防、格挡反击或完整模式。

重做私有格挡素材：

```sh
python3 play/html5/tools/export-stock-naruto-guard.py "$BASE/originals" "$BASE/stock-naruto-guard-export"
python3 play/html5/tools/export-naruto-guard-effects.py "$BASE/originals/effect.swf" \
  --ffdec "$BASE/ffdec-26.6.0/ffdec.jar" --output "$BASE/naruto-guard-effects"
```

设置 `BVN_J_CHAIN_SCENARIO=guard` 运行单独的格挡浏览器验收。正常格挡仅掉 2 原始血量并消耗 8 点体力，使用专用原版火花 #571 与音效 #14，不冒充普通命中。

```sh
node play/html5/tools/pack-original-naruto-guard.mjs \
  --actor-export-dir "$BASE/stock-naruto-guard-export" \
  --effect-export-dir "$BASE/naruto-guard-effects" --out-art-root "$BASE/native-private"
```

## 同一场本地双人验证

`/html5/?mode=local-duel` 在同一场现世中保留两位玩家各自的键盘／触控输入。经典键位：一护 A/D、J、K，鸣人左右方向键、下方向键防御、小键盘 1 普攻、2 跳跃。当前只启用通过验证的一护首两段地面 J、鸣人首段地面 J、双方走路和首次自然跳、鸣人普通地面格挡。顶栏绘制同版血条、头像和倒计时；这仍不是原版全模式，不含完整开场、气槽、KO、胜负画面或其他角色／招式。

```sh
python3 play/html5/tools/export-battle-hud.py "$BASE/bvn33-main.swf" \
  --ffdec "$BASE/ffdec-26.6.0/ffdec.jar" --output "$BASE/native-private/battle-hud"
```

`play/html5/tests/stock-local-duel.browser.mjs` 用实际按键与模拟手机触控在同一会话走到交战距离，验证移动、跳跃、格挡及命中。未签原版 HUD/素材时不启用双人入口。

鸣人的首段 J 使用独立的原版受击与音画资源；`play/html5/tests/stock-local-reciprocal.browser.mjs` 在同一双人模式里用键盘及模拟触控验证 F132 命中、一护 F777 受击、原始 HP 1000→980 及 #662 火花与两段真音效。

## 原版开场字卡对照

`/html5/?mode=local-duel&opening=original` 通过页面的启动对照按钮进入原版 ROUND／FIGHT 段落。按钮只为取得浏览器音频手势，不是原版选人菜单。原版逐帧视觉和三段开场音分别校验；F88 同帧仍锁输入和倒计时，后一个世界回调才开放。不包含角色入场对白或完整回合结算。

```sh
# 从已核对的 main.swf 离线读取 #226，只写入仓库外。
python3 - "$BASE" <<'PY_SOURCE'
from pathlib import Path
from runpy import run_path
import sys
base = Path(sys.argv[1])
hud, _ = run_path("play/html5/tools/export-battle-hud.py")["read_sources"](base / "bvn33-main.swf")
with (base / "fight-ui.swf").open("xb") as handle:
    handle.write(hud)
PY_SOURCE
python3 play/html5/tools/export-stock-round-opening.py "$BASE/fight-ui.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/stock-round-opening-export"
node play/html5/tools/pack-original-round-opening.mjs \
  --export-dir "$BASE/stock-round-opening-export" --out-art-root "$BASE/native-private"
python3 play/html5/tools/export-round-opening-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/round-opening-audio"
```

浏览器验收脚本：`play/html5/tests/stock-local-opening.browser.mjs`。

## 原版超时／平局对照

`/html5/?mode=local-duel&opening=original&result=original` 在已经启用原版开场的基础上，验证真实 60 秒游戏时钟到零后绘制原版 TIME OVER。双方相同原始 HP 时继续 DRAW、保留零比分并进入下一回合原版开场；原版两条声音由提取后的 #190／#193 触发。存在胜者时已核对结果牌原图，但角色胜利动作、KO、切换选人等流程在本切片不启用。

```sh
python3 play/html5/tools/export-stock-round-result.py "$BASE/fight-ui.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/stock-round-result-export"
node play/html5/tools/pack-original-round-result.mjs \
  --export-dir "$BASE/stock-round-result-export" --out-art-root "$BASE/native-private"
python3 play/html5/tools/export-round-result-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/round-result-audio"
```

非平局超时已接原版胜利牌和角色胜利演出：镜头切到实际胜者，胜者在对应角色帧播放原版语音。原版转场从置信素材绘制；没有原版选人画面的情况下，不拿占位界面冒充返选人。此段仍不开放 KO。

```sh
python3 play/html5/tools/export-stock-winner-actors.py "$BASE/originals" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/stock-winner-actors-export"
```

胜利演出复核脚本：`play/html5/tests/stock-local-timeout-winner.browser.mjs`。它用实打的一击领先，等待浏览器原生逻辑超时；`BVN_REQUIRE_WINNER_TRANSFER=1` 另要求原版转场和下一回合出现。

```sh
install -d -m700 "$BASE/native-private/winner-actors"
install -m600 "$BASE/stock-winner-actors-export/winner-actors/"*.png "$BASE/native-private/winner-actors/"
install -m600 "$BASE/stock-winner-actors-export/stock-winner-actors.json" "$BASE/native-private/winner-actors/manifest.json"
python3 play/html5/tools/export-winner-actor-audio.py "$BASE/originals" \
  --output "$BASE/native-private/winner-actor-audio"
python3 play/html5/tools/export-stock-settlement-transition.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/settlement-transition"
```
