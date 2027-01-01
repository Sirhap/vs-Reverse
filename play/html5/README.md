# BVN 3.3 原生 HTML5 重建

## 当前研发目标

从 2027-01-01 起，先交付完整功能的格斗游戏：公共战斗引擎、完整招式/技能、代表阵容、练习、单人/小队对电脑及单人/小队闯关的真实游戏闭环。其他人物、援助与地图的逐个适配放在后续迭代。具体功能任务、依赖、验收及证据记录见 [功能优先开发计划 v2.0](BVN-3.3-独立任务与依赖-v1.2/功能优先开发计划-v2.0.md)；原 [279 票全量计划](BVN-3.3-独立任务与依赖-v1.2/README.md) 保留原范围，进度独立统计。

## 本地构建与检查

在仓库根目录运行。使用 Node.js 22 和带 Pillow 的 Python 3.13，可用 `make PYTHON=python3 check` 指定其他已安装依赖的解释器。

- `make progress` 按 v1.2 清单核对任务状态和验收勾选，统计各分类票数。进行中包含部分验证，百分比仅表示已验收票数占比。
- `make check` 只读校验离线清单，再运行 Node 和 Python 单元测试。浏览器验收需单独执行。
- `make build` 根据现有素材清单重建离线快照和首页版本标记。
- `make check-reference` 单独校验本地原包，默认读取 `BVN3.3-reference/main.swf`。其他路径使用 `make check-reference REFERENCE=/path/to/main.swf`。

### 已审核运行素材的签名登记

每个功能使用来自独立原版审核的 JSON 数组，路径相对 `play/html5`，例如〔结构示例，实际值必须来自原版验收〕：

```json
[{"path":"assets/character-action/actor.png","bytes":12345,"sha256":"<实际的64位小写SHA-256>"}]
```

```sh
make register-assets ROWS=/path/to/reviewed-rows.json
make register-assets ROWS=/path/to/reviewed-rows.json APPLY=1
make register-assets ROWS=/path/to/reviewed-rows.json VERIFY=1
# 已有素材确需修正时，在新签名之外提供精确旧签名：
make register-assets ROWS=/path/to/new-rows.json EXPECT_OLD=/path/to/old-rows.json APPLY=1
```

默认预演，不修改；显式 APPLY=1 才更新离线清单与首页版本标记。校验真实文件长度、SHA、路径、不相干既有 pin 和新模块完整性，冲突或未通过重建就拒绝。登记器不从导出目录盲目收集素材、不自动接受被修改的既有签名、不代替原版来源核对。原始 SWF/ZIP、工具和测试文件不得登记为运行素材。

### 通用角色浏览器验收

`test-character` 共用隔离预览、输入场景选择、运行报告、失败日志和超时清理。当前登记迪达拉、香磷；更多角色逐项核实可实际复跑的脚本后在 `tools/character_cases.py` 注册，不能把未登记测试当成通过。

```sh
make test-character CHARACTER=list
make test-character CHARACTER=didala CASE=list
make test-character CHARACTER=karin CASE=chain,projectiles
make test-character CHARACTER=didala CASE=missing-throw REPEAT=2
```

支持 CASE=all（默认）、REPEAT（默认1）、JOBS=1 或 2、TIMEOUT（秒，单场景默认120）。通用入口默认串行，同机多工作树通过共用浏览器锁协调。每次保存独立报告、运行日志和脚本所支持的音画/失败证据；失败、超时和取消不能算合格，也不会自动勾选任务票。原 `make test-didala` 保留，并使用同一运行器。

### 串行功能合并与发布

每个独立功能使用仓库外的审核清单，指向净 patch、可选的原版已审核 rows、预期基线、完整变更文件列表和必跑场景。例如（字段示意，`base` 替换为该功能审查时的完整 master SHA）：

```json
{
  "origin": "https://github.com/Sirhap/vs-Reverse.git",
  "base": "<完整 master SHA>",
  "message": "feat(html5): describe one verified feature",
  "patch": "feature.patch",
  "rows": "reviewed-rows.json",
  "files": ["play/html5/core/example.mjs", "play/html5/index.html", "play/html5/offline-inventory.json"],
  "cases": [{"character": "karin", "case": "chain"}]
}
```

`files` 必须列出最终 Git 实际变化的全部路径（若版本标记或清单不变，就不要列入）；变更的每项运行素材必须在独立审核 rows 中明确登记。无素材/新模块登记时可省略 rows，修改已有 pin 则附 `expect_old` 文件。相对文件名以清单目录为准。cases 必须列具体真实场景；仅不涉及实机行为的变更可明确使用空列表。程序会执行 patch 中的项目代码，所以仅使用已经独立审查、可信的功能净片。

```sh
make integrate-feature FEATURE=/path/to/feature.json
make integrate-feature FEATURE=/path/to/feature.json APPLY=1
make integrate-feature FEATURE=/path/to/feature.json APPLY=1 PUSH=1
make integrate-feature FEATURE=/path/to/feature.json RESUME=1 PUSH=1
```

默认只预检；APPLY=1 按顺序检查干净 master 与远端基线、原净片、登记/重建资源、完整检查及选定浏览器场景，再创建一个只包含该功能文件的本地提交。推送必须单独指定 PUSH=1，普通 Git 快进，不强推、不自动 stash/rebase/reset，不覆盖用户或其他代理的改动。发生冲突或验证失败时保留现场；普通 Git 无凭据导致无法推送时保留核验提交，凭据恢复后用原清单 RESUME=1 PUSH=1，或通过已授权的 GitHub 原生 Git 数据接口核对同父提交、同树后另行快进并确认远端。工具不会绕过认证，也不会根据测试数自动闭票。

### 迪达拉浏览器回归与问题复现

在仓库根目录首次执行 `npm ci --prefix play/html5/tests`。默认使用 macOS 的 Google Chrome、PATH 中的 Chromium 或 Playwright 已安装的 Chromium，可用 `CHROMIUM_PATH` 指定可执行文件。测试会在本机随机端口启动预览并在结束时关闭，不占用已有预览服务。多场景最多并行两项，单场景重复测试按顺序执行。

```sh
make test-didala                          # 所有迪达拉浏览器用例
make test-didala CASE=list                # 列出场景
make test-didala CASE=touch,jump,throws   # 触屏布局、二段跳和双投
make test-didala CASE=throws-keyboard     # 桌面键盘方向键与小键盘双投
make test-didala CASE=air-u REPEAT=5      # 重复检查空中投弹，逐次独立启动
make test-didala CASE=missing-throw       # 拦截投技音效，确认不能进入对战
```

入口场景从标题进入练习，模拟真实按键和触屏。新增的 `tests/*didala*.browser.mjs` 专项脚本会自动加入，依赖环境变量切换的入口分支在 `tools/character_cases.py` 的角色配置中登记。

结果保存在 `play/html5/test-results/didala/<时间>/`，每次运行有独立的 `report.json`，每个场景按次数保存 `run.log` 和已有的关键帧截图。默认入口出现断言或交互错误时还会保存 `failure.png` 和 `failure.json`，包括输入、失败请求和最近最多 600 条对战记录。浏览器未启动、崩溃或进程超时时可能只有日志。仅默认入口在创建浏览器上下文超过 15 秒时会记录日志并重启一次，此时尚未打开页面。任一轮失败都会返回非零退出码，并打印重跑命令。该命令重新执行相同场景，不保证随机结果逐帧相同。

## 当前发布快照

云端开发项目的相邻 `BVN3.3-reference/` 目录保留经全文件摘要认证的原始 SWF 和验证工具。历史记录中的 Mac 位置及“本地忽略素材”描述是对应历史阶段；最新正式运行素材按维护者授权随功能提交，未入清单的导出文件与原始档案仍不提交。


经仓库维护者明确确认发布权限，`assets/` 中已通过发行清单长度和 SHA-256 验证的原生运行素材纳入 Git。未入清单的输出仍忽略；原始 `main.swf`、内嵌 ZIP 和私有参考工具/档案不进入仓库。后续新增资源只逐项验证、加入发布清单并随该功能提交，不盲目添加目录里的任意文件。


默认入口、`core/`、样式和离线组件以旧试玩发布 `d3e84e93` 为基线，已将运行路径和本地目录统一为项目 `assets/`，并生成独立的本地快照。默认首页包含练习和对战电脑，下面的历史验证记录描述各自的独立入口。默认首页仍限制阵容和地图。

`offline-inventory.json` 记录发布文件的长度和 SHA-256，不含素材内容。当前标题使用 WebP，旧的 PNG 预览包无法替代完整发布资源。未提供匹配资源时，首页会显示加载失败，离线安装也无法完成。预览服务的 `/html5/offline-shell.txt` 以纯文本提供同一份 `index.html`。

修改发布文件后执行 `python3 play/html5/tools/rebuild-offline-inventory.py` 重建本地快照；可用 `--check` 检查摘要。该脚本拒绝缺失或篡改的既有素材；新增素材须先有独立校验的清单记录。

### 本地恢复与 BASE 基线（2026-12-22）

旧试玩发布 `d3e84e93` 的 229 个发布代码文件和 645 条原版资源（170,968,617 字节）均按恢复时的旧发布清单逐项核对长度及 SHA-256；当前项目的离线清单保留所有素材的原始摘要。素材仅放在本机已忽略的 `play/html5/assets/`，不进入 Git，不需要重新复制代码。原始 `main.swf` 尚未找回；基线依赖已校验的发布资源，不是所有原始角色/招式素材的证明。

```sh
python3 play/html5/tools/serve-preview.py --port 8765
# 另开终端：安装有 Playwright 的环境中运行
export BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/
BVN_DEFAULT_ENTRY=1 node play/html5/tests/stock-training-fight.browser.mjs
node play/html5/tests/stock-default-asset-failure.browser.mjs
node play/html5/tests/stock-offline-assets.browser.mjs
node --test play/html5/tests/*.test.mjs
```

从 `f57b572` 的干净 Git 导出、配套上述原版资源验证：550/550 单元测试通过；无参数首页完成更新公告、标题、练习选人、援助、现世、六项加载及实战（一护实际触屏 J 命中、鸣人 HP 1000→960→1000）。模拟缺失/修改标题资源均显示失败，不加载 SWF。另有基础地面冲刺浏览器用例，通过消耗 20 体力和动作恢复检查；这不代表 `DASH-1` 近身穿身与推挤边界已完成。下一独立票：`DASH-1`，继续使用真实输入和几何接触证据。未验收任意阵容、全招式、真机或正式发布。

`assets/` 路径迁移快照 `e2b944e2`：550/550 JavaScript 与 3/3 Python 路由测试通过；默认入口实战、缺失与损坏素材失败路径通过；实际离线安装缓存 874 项（645 素材），关闭网络后重新加载标题画面通过。旧资源 URL 返回 404。


### UI-1 默认冷启动验收（2026-12-22）

使用无查询参数首页运行 `BVN_DEFAULT_ENTRY=1 node play/html5/tests/stock-first-launch.browser.mjs`；再分别设置 `BVN_COLD_PORTRAIT=1`（390×844 竖屏触控）、`BVN_COLD_KEYBOARD=1`（键盘 J）复跑。横屏 844×390、竖屏模拟触控与键盘均通过。原版 Logo 早按不可跳过、UPDATE 确认不穿透、F75 菜单可操作；缺件与篡改失败测试通过。未验真机。


### MODE-22 默认电脑对战验收（2026-12-22）

`node play/html5/tests/stock-default-cpu-series.browser.mjs` 从无查询参数首页操作，验证 P1 顺序选双方、P2 键盘不接管、CPU 真实造成伤害、两回合实际结算（本次 0:2）并回到清空选择的 Mode22 选人画面。未固定随机种子或注入战斗状态。当前仍是固定阵容和有限 CPU，不能称完整 AI。


### DASH-1 近身穿身验收（2026-12-22）

`BVN_DASH_CROSS=1 BVN_DASH_SEAT=p2 node play/html5/tests/stock-training-ground-dash.browser.mjs` 在 Mode40 专用测试练习中以真实键盘输入走位和冲刺：鸣人 F40–42 的身体重叠为正、穿过一护而未推挤/扣血；同一次几何取消穿身标识会推挤，零宽边缘不推挤。另以 `BVN_DASH_SEAT=p2` 验证常规平地触控冲刺（位移 195、F35→F44→F49、原音效）。此为已有行为新增可复跑证据，未将冲刺启用到无参数首页。


### FIGHT-1 防守起手/方向修正（2026-12-22）

在 Mode40 专用练习修复鸣人背向防守及过晚正向起手时漏掉一护 J1 首个有效帧的缺陷。`BVN_GUARD_DIRECTION=rear` 与 `BVN_GUARD_DIRECTION=startup` 分别运行 `node play/html5/tests/stock-training-guard.browser.mjs`：真实键盘输入，两例均 F131 命中、F1033 受击、HP 1000→960、体力保持100。旧正面防守回归仍 F1018/F131 扣血2、体力92；F1021 松开后接普通受击40。552/552 JavaScript 单元测试、两个独立审查轴均无阻塞。未扩大到破防或无参数默认首页。

更新离线快照 `6293248e` 后，真实离线安装缓存 874 项，645 原版资源，断网标题渲染及默认练习真实触屏击中、血量恢复均通过。


### 原始档案恢复与第二批验收（2026-12-22）

现已找回 SHA-256 完全匹配的原始 `main.swf`；详见 `work/remake/parity/ORIGINAL-SOURCE-RECOVERY.md`。本机原始档案现保存在仓库根目录的 `BVN3.3-reference/`（仅本地，已在 .git/info/exclude 忽略）。使用 `python3.13 play/html5/tools/export-stock-practice-ui.py <原版SWF> <仓库外新目录>` 可重导 UI-2 三包，11个文件共420,742字节，清单与 Loader 原 pin 完全一致。默认首页现启用练习暂停、原版出招表、返回标题再开一局。真实回归 `BVN_DEFAULT_ENTRY=1 node play/html5/tests/stock-training-title-return.browser.mjs` 验证首次受击尚待回补时退出，下一场无残留输入或恢复串场。

DASH-2/FIGHT-2/DASH-3 在专项 Mode40 真实输入与原版规则核对通过，CPU-1 在无参 Mode22 固定阵容 Level6 自主走位/跳跃/防御已验证。全量单测558/558；离线快照 `14efcc34` 缓存885项（656原版素材），断网标题及默认练习回归通过。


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

## 两胜后返回原版选人

`/html5/?mode=local-duel&opening=original&result=original&select=original`
只在原版选人素材包通过校验后启用。第二胜的转场走完才清空战斗输入、画面和音频，直接建立双人选人，不经过标题。角色棋盘有 70 格（48 位角色、3 个随机格、19 个空位）；约 500 毫秒后开放输入，双席各自确认。模拟触控先点头像定位，再点同格确认。

```sh
python3 play/html5/tools/export-stock-character-select.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/character-select"
python3 play/html5/tools/extract-select-grid.py "$BASE/bvn33-main.swf" \
  "$BASE/native-private/character-select/grid.json"
python3 play/html5/tools/export-stock-selection-portraits.py "$BASE/bvn33-main.swf" \
  "$BASE/native-private/selection-portraits"
python3 play/html5/tools/export-selection-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/selection-audio"
```

私有回环浏览器验收：`play/html5/tests/stock-local-return-select.browser.mjs`。
角色图和框使用原版素材；浏览器替代字体和文字发光不保证逐像素一致。随机格可见但不能确认。可用角色头像不代表该角色已实现战斗。

另加 `&assist=original` 才继续进入原版双人援助板。用独立校验的 60 格布局，复用同一套原版头像素材和同一个 BGM 播放实例；两个玩家默认是魂和我爱罗。援助确认不启用援助实战。

```sh
install -d -m700 "$BASE/native-private/assist-select"
python3 play/html5/tools/extract-assist-grid.py "$BASE/bvn33-main.swf" \
  "$BASE/native-private/assist-select/grid.json"
```

再加 `&map=original` 接入原版选图。14 张场景缩略图和随机图均从原版原图读取；仅 P1 可用 A/D/J，鼠标或触控也可操作实际箭头和图框。随机确认在原版 15 项序列中重抽到具体场景。确认后保留角色、援助和地图结果并锁输入；尚未接加载界面或重开对战，不把缩略图冒充实战场景。地图文字仍有浏览器字体差异。

```sh
python3 play/html5/tools/export-stock-map-select-chrome.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/map-select-chrome"
python3 play/html5/tools/export-original-map-thumbnails.py "$BASE/bvn33-main.swf" \
  "$BASE/native-private/map-thumbnails"
```

再加 `&loading=original` 验证选择地图后进入原版加载画面。保留原版 F10–F26 进场转场，加载画面确实画出后才能切换原版音乐并从 F45 播到 F61。此切片只有加载背景和装饰的已核验首帧、双方已选头像和原版边框；队列只产生待处理记录，不填假进度、不模拟资源加载、不重开对局。

```sh
python3 play/html5/tools/export-stock-loading-chrome.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/loading-chrome"
python3 play/html5/tools/export-original-loading-selection-panels.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/loading-selection-panels"
python3 play/html5/tools/export-loading-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/loading-audio"
python3 play/html5/tools/extract-loading-catalog.py "$BASE/bvn33-main.swf" \
  "$BASE/native-private/loading-model/catalog.json"
```

再加 `&loading-motion=original`，使用独立核验的原版 30 帧背景和装饰动画。该选项不改变加载队列。

```sh
python3 play/html5/tools/export-stock-loading-motion.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/loading-motion"
```

`&loading-resources=original` 额外启用已验证本地双人切片的两项真实角色资源工作：只接收 P1 一护、P2 鸣人。只有浏览器确实重读、校验并解码各自的原版原生素材包后才报一次完成，不显示推算百分比。当前会停在第一项尚未接入的援助资源；角色素材完成不等于全局加载完成，不会进入下一场。选中其他尚未支持的角色也不会用一护或鸣人顶替。

`&loading-kon=original` 在这两项通过后多执行原版队列第 3 项，仅接收 P1 的魂，实际重读并解码经过校验的角色、音效、入退场／闪光和增益素材。此前各入口保持不变，也不推测其余资源已就绪。

继续加 `&loading-garra=original`、`&loading-xianshi=original`、`&loading-bgm=original`，分别接入第 4、5、6 项。第 5 项加载的是实际原版现世图层和舞台资料，不读选图缩略图；第 6 项按原版顺序解码一护、鸣人、现世三首曲子。全部真实完成后只滑动加载面板并等待，不自动进入不受支持的新局。`play/html5/tests/stock-local-return-loading-stage.browser.mjs` 验证实际资源请求、Chromium 原生解码和面板时间。

再加 `&rematch-intro=original`，只在前一场确实以两次超时胜利结束、选定已验证组合、且 6 项资源都真正取得时新建入口。新场保留原版镜头、双方登场和 ROUND／FIGHT，先验证到 F88 边界。加载音乐只在新场建成时切换为鸣人的原版战斗曲。

`&rematch-play=original` 在此基础上启用新局已核验的一护／鸣人基础控制与命中，F88 当拍之后才接收战斗操作。`&rematch-assists=original` 再启用已核验的魂与我爱罗依次召唤；同时召唤不属于已验证范围。此重赛切片没有接入下一次结算和再重赛。`play/html5/tests/stock-local-return-loading-stage.browser.mjs` 的 `BVN_REMATCH_PLAY=1`、`BVN_REMATCH_ASSISTS=1` 分别复核新局实际触控。

```sh
python3 play/html5/tools/export-stock-fight-bgm.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/fight-bgm"
python3 play/html5/tools/export-stock-intro-actors.py "$BASE/originals" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/intro-actors"
python3 play/html5/tools/export-stock-intro-actor-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/intro-actor-audio"
```

## 魂的实战对照（独立入口）

`/html5/?mode=local-duel&opening=original&kon=original` 只接入本地双人场内的一护援助试验。原版素材都通过校验后，P1 用 O 或「援」在地面召唤，消耗独立的援助槽。验证原版魂角色帧、音效、F15–29 黑场与暂停、F30 恢复、退场及受限的非格挡／非致死站立命中。追加 `&kon-effects=original` 可看原版入退场传送门和黑场加色闪光；`&kon-guard=original` 验证鸣人的稳定正面格挡（原始血量 −0.5、体力 −2，不包含破防、背击、墙边反冲或致死）。此入口不推进加载队列或开始重赛。

`&kon-power=original` 只接入一护 J1/J2 的不格挡、不致死增益伤害：基础招式仍为 40/50，F69 增益生效时为 52/65，原始回气和受击节奏不靠倍率改变。`&kon-power-effects=original` 加载独立校验的原版增益闪光和光环。格挡或致死情况下的增益结算不由此切片覆盖。

```sh
python3 play/html5/tools/export-stock-kon-actor.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/kon-actor"
python3 play/html5/tools/export-kon-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/kon-audio"
python3 play/html5/tools/export-stock-kon-effects.py "$BASE/originals/effect.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/kon-effects"
python3 play/html5/tools/export-stock-kon-owner-buff.py "$BASE/originals/effect.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/kon-owner-buff"
```

## 我爱罗援助的实战对照（独立入口）

`/html5/?mode=local-duel&opening=original&garra=original` 仅启用 P2 鸣人的原版我爱罗援助（配置 ID `garra`）。小键盘 6 或触控「援」消耗独立援助槽。已验收黑场停顿、独立沙攻击的实际出生和退场、首个非致死 Type 5 命中（原始伤害 50）及原版音画。没有接入受防、致死或与魂同时催动的战斗逻辑；也不会从这里重开对战。

```sh
python3 play/html5/tools/export-stock-garra-assist.py "$BASE/bvn33-main.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/garra-assist"
python3 play/html5/tools/export-stock-garra-effects.py "$BASE/originals/effect.swf" \
  "$BASE/ffdec-26.6.0/ffdec.jar" "$BASE/native-private/garra-effects"
python3 play/html5/tools/export-garra-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/garra-audio"
python3 play/html5/tools/export-garra-hit-audio.py "$BASE/bvn33-main.swf" \
  --output "$BASE/native-private/garra-hit-audio"
```

The private mode-21 rematch result slice additionally accepts
`rematch-win-marks=original` with `rematch-results=original`. It requires the
pinned `battle-win-marks/sprite-123.png` atlas (22 exact source cels), generated
offline with `tools/export-stock-win-marks.py`. The marker starts at the
original winner presentation cue, not the instant the score is awarded. It
holds its terminal cel across the next round in the same bout. This is a
private preview flag, not a claim that all KO, roster or menu paths are ported.

For the private native rematch, `rematch-ko=original` admits the original
ordinary grounded J KO branch with verified authored card, effects, poses
and audio. `rematch-return=original` (also requires original win marks and
results) admits a new selector after the second win. At its first verified
paint, it replaces the old battle and changes the BGM. It opens original
fighter input after the authored delay; it does not authorize a third
loading sequence or third bout. Run the landscape CDP proof with
`BVN_REMATCH_RETURN=1` in `tests/stock-local-return-loading-stage.browser.mjs`.

Separately opt in to `rematch-third=original` for one additional native
battle from that fresh selector. It requires a one-use authenticated series exit
and six resources issued by the new loading executor, not earlier assets
that happen to have matching fighter IDs. Add `rematch-third-results=original`
with the original grounded KO path enabled to create independent result,
KO, winner audio and marker owners for that third battle; it still does
not admit a fourth bout. Browser scenarios: `BVN_REMATCH_THIRD=1`,
`BVN_THIRD_RESULTS=1` and `BVN_THIRD_KO=1`.

For the original local-mode result preview, private `timeout-world=original`
covers separated ordinary ground movement and a pre-admitted single K
jump at natural timer zero. Score/HP lock precedes the actor callback;
old velocity, gravity, child animation and the dual camera continue.
It deliberately excludes attacks that overlap the zero wall, assists
and other unverified contact/velocity branches. Optionally add
`timeout-jump-fx=original` for the two verified ordinary jump cues
and native dust. Real landscape tests: `BVN_TIMEOUT_EDGE=walk`,
`BVN_TIMEOUT_EDGE=jump BVN_TIMEOUT_JUMP_FX=1` with
`tests/stock-local-timeout-draw.browser.mjs`.

`timeout-contact=original` is a separate narrow addition to
`timeout-world=original`: one already-started, ordinary grounded Ichigo
J1 may meet neutral Naruto at source F131 on the exact TIME OVER wall.
The real strict overlap and authored hit reaction are retained, but
actual HP loss is zero and no KO is admitted. This does not authorize
new input at zero or cover guard, trade, and other move cases. Compare
real CDP touch scripts with `BVN_TIMEOUT_EDGE=contact` and
`BVN_TIMEOUT_EDGE=prior-contact`.

Private CPU evidence is currently split: `mode=cpu-select` renders the
signed Mode22 fighter panel (one physical P1 controller selects both
roles, P2 uses the authored PLAYER 2 chrome). Independently,
`mode=local-duel&opening=original&cpu-opening-trial=original` runs a
bounded original Level6 stock Naruto walk-to-J1 case with an explicit
diagnostic tape, authenticated AImain geometry and actual native combat.
It neither claims original menu/loading integration nor a complete or
globally seeded equivalent CPU. Browser proofs:
`stock-mode22-selector.browser.mjs` and
`stock-cpu-opening-trial.browser.mjs`.

The separate private `mode=cpu-flow` route starts at the validated Mode22
fighter selector after a trusted preview gesture. The same P1 input
owns both fighter and assist selections; the real map choice, six
Mode22-bound source resource receipts and F26 build are preserved.
Battle uses a new clock (no fabricated prior result) and a P2-only
controlled Level6 opening that consumes no human P2 input.
`BVN_CPU_FLOW=1 stock-mode22-selector.browser.mjs` validates the full
same-page selection/loading/start/first-hit path and actual BGM/CPU cues.
The original cold title/menu and complete CPU decision history are still
separate scopes.

Private `mode=cpu-title&touch-menu=original` enters the already
acknowledged original title. It uses native packed source rasters of
F2–50, menu F65–75, and the independently animated held phases;
Chinese labels and highlight state are composed on Canvas. The browser
unlocks OP/cues on the first trusted gesture. After the confirmed
Single → VS CPU menu delay it enters the same Mode22 flow without
a second start button. Original cold logo/UPDATE, unrelated menu
leaves, and unrestricted timing parity are not claimed. The private
package is reproducible with `tools/export-stock-title-menu.py`.

Private `mode=cpu-cold&touch-menu=original` adds first-launch common UI
Logo #26 (F2–65 at 30 Hz; F66 transfers synchronously) and the default
configuration UPDATE over the already advancing title. The original logo,
bitmap headings, and selector arrow are offline raster exports, checksum
pinned; no Flash files are loaded by the browser. The body and footer use
browser font fallbacks, not pixel-identical system type. Browser audio
unlocks on a trusted gesture and late modal keyboard ACK is deliberately
consumed instead of also opening the title. Verified in Chromium landscape
touch emulation; not evidence of an unrestricted cold startup or real phone.

The private cold route also admits the original OPTION main screen. Its
background, glyphs, arrows, and back music come from pinned offline packs.
SOUND and BGM are independently adjustable; APPLY stores those two values
in the local preview and returns to title F2. In this private Mode22
flow the two saved gains are passed to selection, loading, and the
admitted first battle (music, intro, round cues and first-J audio).
Tests seed the persisted pair separately from the actual APPLY test:
SOUND 0 still emits signed swing/hit buffers at gain 0 during a real
CPU hit, while select/loading/battle BGM graph gains are .5. Other
settings and unserved combat routes are not included in this proof.
The host renders the Chinese captions with font fallback.

The private cold route also admits Single → 2P 对战. Mode21 keeps the
human second seat and shares the signed first-fight loading/intro
resources, but not Mode22 CPU control or a previous-round clock.
Checked the fixed Ichigo/Naruto, Kon/Garra, Xianshi pair through genuine
six-job loading, a new 60-second clock and F88, and a human P2 keyboard
approach and J hit. This validates the fresh first fight, not the entire
battle roster or the results path through this particular entry.

Adding `local-results=original` to the private cold route enables the
scoped first local duel's native results. Two actual browser runs
covered P2's real 20-HP hit followed by natural TIME OVER and P1's
25 physical J1 hits with 45 seconds left followed by ordinary KO.
Both advanced to the original Round 2 with full HP, a 60-second timer
and the F88 input gate. CPU flow, two-win fresh-series reentry, and
unported actions are separate.

Private `local-series=original` includes local results and returns
the authored covered transition to a fresh two-player selector after
two wins. Tested from a positive-time first-round KO and a natural
second-round TIME OVER, through F26, to separately controllable new
P1/P2 cursors, with no playable third round. Reopening a match after
this specific fresh entry is not part of that witness.

Private `local-series-reopen=original` further proves one clean
Mode21 2:0 series ending in a timed win, through original selector,
six fresh signed loads, then bout 2. The verified GameCtrl clock
authority is one-shot and resets to round 1 while retaining the
source timer phase; both actors and audio owners are newly built.
Physical P2 movement and J damage (20) were verified after F88.
Final-KO residue, extended series, arbitrary roster and unlimited
repeat series are not part of this admission.

Private `local-ko-reopen=original` adds the narrow clean 2:0 ordinary
final-KO route. The real run used 50 touch J contacts, then fresh
selector and six loads. On the reused one-shot authentic countdown,
the final KO retained divider 27; the next series opened at 60 seconds
and reached 59 on its fourth eligible animation callback (31−27).
This checks the gameplay countdown, not unrestricted Flash outer
animation parity, enhanced KOs or extended series.

`mode=rukia-walk` is a separate private locale/ground-movement lab
for base Rukia (義骸, outer F2, main actor #499) against a static
signed Naruto reference. The source pose atlas is checksum pinned.
Real simulated touch confirmed facing, horizontal 3px source steps,
F10–24 looping with F25 only a control callback, opposite directions
cancel, and release returns to F1. Footstep timing is observable but
not played in this slice. No Rukia fight or roster admission is granted.

Private `mode=rukia-j&range=near|far` separately exercises one base
Rukia grounded first J against the signed first-form Naruto body.
The authored F151–153 marker and independent F153/#72 swing are
preserved; near physical touch hits once for 30 (1000→970), shows real
Naruto hurt and type-2 freeze, while distant touch whiffs and still
reaches the swing frame and F1 recovery. This lacks reciprocal attacks,
guard, chains and battle roster admission.

Private `mode=rukia-jump` checks the isolated base Rukia grounded,
vertical K. Physical keyboard and Chromium touch both admit F48
before release, launch at F53, reach y453.75 from y570, descend
naturally in F58 and land at F68; F76 returns directly to idle F1.
The original shared jump/land media are used at launch and true
floor contact. Air jump, steering, roofs and fights are separate.

Private `mode=rukia-practice` keeps the same verified Rukia, target,
Xianshi scene and input loop across walk, neutral grounded K and
grounded J1. Real Chromium touch walked, jumped and rejected a
sampled airborne ground-J press without buffering it. After landing,
a physical walk approached the unchanged Naruto target to a 38px
gap, and a physical J landed exactly once at F151 (1000→970).
No teleport, live two-player roster, reciprocal attack, or full moves.

Private `mode=rukia-hurt&range=near|far` verifies the reciprocal
direction only: trusted P2 Naruto first J vs original standing Rukia.
A near F132 collision gives one unguarded 20 HP hit, signed Rukia
F854→861, hitstop, old −1px movement on first resumed world and
regular F1 recovery. Far physical J swings without contact. No
Rukia voice is synthesized for the ordinary type-2 hit; this scene
does not admit Rukia into full battles.

Private `mode=rukia-duet` permits sequential human-controlled first
ground J strikes in both directions in one practice scene. P1 physically
walks from the authored birth, then an original Rukia F151 hit changes
Naruto to 970; after recovery, actual P2 Naruto F132 drops Rukia to
980 while Naruto stays at 970. Shared media remain signed, no teleport,
HP reset or opponent AI. Overlapping actions/trades, P2 movement,
guard, round/results and roster admission are outside this witness.

Private `mode=rukia-guard&range=near` demonstrates warm ordinary
front guard using signed Rukia F830–833/F836 and a human Naruto J1.
Trusted keyboard S was held while physical Chromium touch Numpad1
hit at F132: exactly one chip HP (1000→999), four stamina (100→96),
signed #571/#14, and a two-wall frozen hold before source recovery.
Release traverses F836 to F1. This is not a guard-break, directional
edge, or live roster eligibility check.

Private `mode=rukia-duet-guard` adds an ordinary warmed front guard
to the same ongoing duet. A real F151 P1 J leaves Naruto at 970;
after ordinary recovery, held S and independent physical P2 J
produce the original F132 block, Rukia at 999 HP / 96 stamina and
Naruto still 970. F836 release and typed #571 block FX are verified
on the same canvas. It excludes rear hits, guard break, trades and
roster admission.

The private `mode=rukia-j-chain&range=near|far` keeps the ground
J1 blade and adds only original held-J J2 after the genuine F157
grant. F178–199 art, F180 actor cue and F180–182 marker are signed.
At the near 40px fixture (warm originally standing Naruto), one
held touch gives F151 and F181 contacts and leaves HP940; F180 is
a real swing without overlap. Early release leaves HP970 with no
J2. A held far attack still chains and cues, but never damages.
J3, live practice chain admission and full-match behavior are out of scope.

Private `mode=rukia-j-third&range=far` is a no-contact visual/audio
witness. Genuine held J through F184 admits original F204–239 J3;
F211–215 use source-derived registered FFDec composites (not a SWF
at runtime). At F211 the original #142 then #143 audio buffers
actually start, retaining #143's authored left/right envelope.
Early release after J2 does not queue J3; far held moves and swings
without HP loss. Near J3 remains unavailable pending genuine heavy
contact, impact, freeze, and victim response coverage.

Private `mode=rukia-j-third&range=near&impact=original` separately
checks living unguarded heavy J3. Physical held J at the signed near
fixture hits F151 −30, F181 −30 and F212 −80, leaving Naruto at 860.
The third hit uses signed #651/#9, 24-count hitstop (23 held worlds),
the medium-quality additive flash and screen-space source Y shake.
The original ordinary victim-voice chance is live, not forced.
This is not guard, KO, trade, or general battle admission.

Private `mode=rukia-practice-chain` enables the three-hit chain from
the actual Xianshi births in the continuous practice owner. Real
touch walks 225px and releases to gap38; one held J hits F151/F181/F211
to give Naruto 860 HP. Rukia returns to the original idle and walks
again in the same canvas without resetting positions or health.
The earlier fixed near gap40 J3 proof hits F212 instead, correctly
reflecting the geometry. No live roster unlock.

Private far-only `mode=rukia-air-j` proves a real K launch then one
base #499 Air J, original attached eight-phase slash, actual F87
#71 and F88 #72 cropped at its authored 5286 OutPoint (first 5286 samples), and real
F68 ground contact followed by F76→F1. Early grounded J is not queued.
It leaves the distant Naruto target unchanged and does not yet admit
damage, the separate blue shadow, or a full roster match.

Private `mode=rukia-air-j-near` validates living unguarded contact
against signed standing Naruto. Real touch walks Rukia from
x374.1 to x608.1 including the last residual step (gap29), then
actual K→J at y548.25 gives F87's single strict contact for 40 HP
and original #690/#3 type4 effect, 50ms world hitstop, genuine
F68 floor return and F76→F1. The distant mode still whiffs.
No shadow layer, air-vs-air, multi-contact, or admitted roster.

Private `mode=rukia-air-j&shadow=original` and `mode=rukia-air-j-near&shadow=original`
enable the source-derived blue afterimage only if the original projection pack
verifies. F87 registers the effect; a separate 30 Hz callback takes the prior
actor-and-slash pose every third tick, including through actor hitstop. New
stamps paint behind older stamps and both fighters, then fade out after the
actual landing stops capture. Colors use the authored parent offsets
`[0,100,255,0]` projected offline with FFDec; this is not a pixel-parity claim
against Adobe Flash's BitmapData renderer. Without the opt-in, the previous
far/near proof routes and the default roster are unchanged.

Private `mode=rukia-air-u` verifies one original Rukia Gigai air skill from
the actual Xianshi births. K must reach real airborne state before fresh U.
The original attached F111–132 ice sequence, F112 +5 Qi, F114/#77 and
F116/#82, F116 recoil and teal scene darken, and F133 transfer to ordinary
fall are reproduced. There is no detached projectile and no hit admission in
this far-only route. Signed art and audio packs stay private; the route fails
closed if either is absent or modified.

The separate private `mode=rukia-air-u-near` adds one signed warm grounded
Naruto contact after walking naturally to gap 101. F116–119 use the two
source tzatm matrices; only true overlap may emit type 5 (#679/#6),
120 HP damage and 400 ms freeze. The authentic nonlethal grounded branch
uses F1033, F1051–52, direct F1070 (30 animation callbacks), F1079–85 and
F1086→F1, with #280 heavy floor plus #246 lighten smoke. This is not a
KO, guard, or arbitrary opponent roster path. Both assets remain private.

Private `mode=rukia-ground-u` verifies one settled, neutral `招1` without a
contact. Use actual A retreat, release and wait for the original idle-facing
callback, then U: the original birth gap 263 is within F345's final marker,
so the far test walks to gap 323. F337–367 use the signed attached ice
projection, F338 adds 5 Qi, F339 #77 is uncut and F341 #82 has an authored
2800-sample InPoint on the 44.1 kHz reference grid; F341 also triggers the
teal scene darken. F349 ends the active grants and F368 redirects to F1.
No projectile, roster, guard, or target HP mutation is admitted in this route.

Private `mode=rukia-ground-u-spawn` retains both authentic birth coordinates.
The first four grounded ice markers (F341–344) miss, and the expanded F345
alone overlaps the warm standing target for 100 HP. Type 5 then holds the
world for 23 outer callbacks before the 24th resumes. Naruto's ordinary
living fly uses static F1046 with its own #592 cursor, F1061 normal bounce,
F1070 for 15 animated holds and F1079–1085 to standing. #543/#16 and #261/#22
are independent true floor callbacks. Do not equate this 0-Y path with
Air U heavy-down, or play F1047's embedded sound while the actor is on F1046.

Private `mode=rukia-j1-ground-u` uses only the original prior F157–162
J1 neutral-skill grant. The signed far proof walks to x332.1, naturally
faces right, and pays the old J1 velocity exactly once before cancelling
into normal ground U. A U released before the grant does not buffer;
a simultaneous eligible J+U executes the real J2 branch first. The
test covers actual two-pointer CDP input and has no contact admission.

Private `mode=rukia-j1-ground-u-spawn` checks the original chain from
unchanged Xianshi births. J1 itself misses, its own lunge reaches x387.3
and has no remaining travel at the F157 grant. The separate signed chain
proof has a 26.610044 px overlap only on F345; it cannot be substituted for
the direct-from-spawn or far proof. The victim follows the same ordinary
living fly, normal and low floor sounds, and recovery as the direct path.

Private `mode=rukia-j3-ground-u-spawn` follows the same warm births with
one held J traversing all three owned timelines. J2 has no neutral U
grant; after J is released, the committed J3 F223–235 grant can enter U
from x439.5 without relocation. All three sword swings miss. The chained
ground U first contacts at F344 (24.082328 px strict overlap), applies
100 HP once and runs the same living fly; F345 is not a second hit.
Both signed original F211 cues are preserved in their authored order.

In the private continuous `mode=rukia-practice-air-u`, the same live canvas
owns walk, K, first-form grounded J and one safely far original Air U per
jump. Holding U into an eligible airborne world follows the classic held
command; a released early U is never buffered. Far admission requires a
true warm standing target and safe authored retreat corridor. The signed
Air U, K and J art/audio share one owner; F63/F68 lead back to the same walk
position with +5 Qi. Later grounded J contact preserves state, awards the
source normal-strike Qi (+5.1/+2.4 for 30 raw power) and leaves the target
at 970 HP in the verified route. This opt-in does not admit near Air U
contact, consider it a projectile, or change the normal practice defaults.

Private `mode=rukia-practice-air-u-contact` shares that same continuous
practice loop. After the first far U, physical D release settles x537.35
from x360.35, without moving the warm target. A second K with U at the
audited rise uses the original F116 tzatm and living type-5 reaction:
Rukia Qi 5→10→25, Naruto 1000→880 and Qi9.6. The signed visual and audio
owners are reused; F1070 holds 30 callbacks before true F1 recovery.
Only this warm grounded cohort is admitted; near guards, airborne
victims, lethal results and a default roster are not part of this route.

Private `mode=rukia-practice-air-j-u` adds original Air J, including the
signed actor/slash and the independently clocked blue afterimage behind both
fighters. It supports two natural jumps in the same practice canvas: far
Air J and its drain, then far Air U and +5 Qi; a later ground J remains
available. Ground #72 (8064 samples) and Air J #72 (authored OutPoint at
5286) take distinct playback keys despite their common source sound id.
Targets stay planted and undamaged for this signed far-only route.

Private `mode=rukia-practice-air-j-contact` keeps the first far Air J,
then a real ground approach and second K/J on the same canvas. The second
Air J at x608.1 only hits F87, reducing the untouched warm Naruto to
960 and awarding the normal-hit Qi (+6.8/+3.2). The original #690 spark
paints above fighters and the shadow remains behind; #71 precedes #3,
then the independently cropped #72 plays after the two held walls.
The subsequent grounded normal hurt uses signed F1033–1040 and true idle
recovery, not Air U's heavy floor branch.

Private `mode=rukia-practice-air-links` retains both near Air J and near
Air U on one continuous canvas. A real F87 Air J leaves Naruto at HP960
with ordinary hurt; only the original normal-hurt recovery can brand the
later genuinely warmed stationary F1 at x660.35. Rukia physically backs
to x560.1, turns normally and uses a new K/U. F116 then takes the **same**
target to 840 with the original heavy-down path. Both QI totals and audio
carry across (Rukia 26.8, Naruto 12.8), while default and individual
practice routes do not widen their original admission scope.

Private `mode=rukia-practice-ground-u-links` continues from the same
recovered actors after both prior air contacts. The true warm positions
x546.35 versus x659.35 are kept: F341 misses, F342 first overlaps for
100 damage (840→740); F343–345 cannot consume the contact again.
F338 adds the original 5 Qi and the hit contributes another 15 (result
46.8/20.8). This ordinary grounded U launches normal F1061 bounce with
#16/#22, independent of earlier heavy landing #19. Shared playback keeps
Air U #82 (12691 samples) distinct from ground U #82 (11291).

Private `mode=rukia-practice-ground-u-hud` adds the original signed stable
fight-HUD visual template over that continuous practice: mirrored #112 HP
components, the authenticated Rukia Gigai and Naruto portraits masked by
#113, original ∞ timer, and signed lower Qi track/fills. The UI reads prior
combat state once per real outer callback, including hitstop, and paints
outside camera transforms but before root shine. The live and delayed
red bars follow their original separate smoothing; touch controls are in
independent safe-area gutters. This does not admit original Training mode
auto-refill, energy/stamina, assist portraits, win count, or full-Qi effects.

Private `mode=rukia-practice-pause` retains the continuous practice and
signed fight HUD, and adds the original PauseDialog blackout (.5), three
authored bitmap labels, shared #8 animated arrow and selected gold line.
Desktop Esc toggles, source menu keys select the default CONTINUE, and
a separate mobile pause adapter plus the signed row's touch coordinates
allow real touch resume. Opening pauses the active game/HUD/effects while
the separate menu continues ticking. Resume does not catch up old worlds
or leak a held menu confirmation as a ground/air attack. First focus #223,
Continue #224, and silent direct Escape resume are independently verified.
GAME TITLE remains preview-only here; the original MOVE LIST can be opened and returned from. Chinese device-font rendering
is a placement approximation and the first proof deliberately does not
admit pause during transient hitstop.

Original paused MOVE LIST uses raw main #2219 JPEG (800×600, no re-encode).
Its signed BACK lives in the original translated/scaled child group.
First construction is already enabled and plays the nested focus before
outer confirm; an actual reopen waits 100ms and has no duplicate focus cue.
Fresh keyboard or touch BACK returns to the existing pause focus, never
advancing combat; Escape safely clears both overlays before resuming.
The browser proof checks 1.6 million source image channels unchanged
away from the authored BACK overlay.

Private `mode=rukia-practice-title-return` enables the final authored Pause
menu action. The signed BACK TITLE / YES / NO bitmap labels, independent
#8 arrow, .3 scrim and .8 sliding confirm panel use the source default NO.
NO preserves the paused scene; explicit YES retires the same practice
owner and rebuilds the already-acknowledged original title on the same
canvas. The accepted menu cue tail is not cut off. No cold Logo/UPDATE
restart or direct title switch occurs on NO; Esc safely resumes/clears
the confirmation without approving it. The source only associates
release with the new physical press; this browser proof also consumes
menu key holds so they do not become combat inputs.

Private `mode=training-title&touch-menu=original` opens the acknowledged
original TRAINING row and actual Mode 40 select UI, not the separate
zero-Qi practice. The title confirmation lasts the original second.
A single human first-seat input chooses both fighter slots in sequence
(the second visual cursor remains P2), then both assists, then the map.
The original OP→SELECT audio handoff stays in the same canvas. At this
scope the signed choice stops at the loading handoff; it does not claim
an executing Mode 40 fight, Training restore, or a new battle roster.

Private `mode=training-load&touch-menu=original` continues the tested
Ichigo/Naruto, Kon/Garra, Xianshi fixture through six real authenticated
loading jobs, but doesn't start the fight. Private
`mode=training-fight&touch-menu=original` also admits that fixture to
the native training scene on the same canvas, after the incoming source
transition at F26. It plays the map track, skips character and round
openings, and shows the original stable HP/Qi HUD with infinite time.
Two human-controlled seats support walking, jumping, and the first
grounded normal attack; the source practice recovery counters do not run
on held hitstop callbacks. This does not admit assist calls, every roster
choice, pause, full combo sets, or the source's lethal training behavior.

With `training-pause=original` the private Mode 40 fixture uses the
signed pause screen and Move List; a physical Escape or the optional web
button opens it, and an authentic Continue hit target resumes. Actors,
effects, HUD, and training recovery stop while the menu advances; the
already-playing map music remains uninterrupted. This slice excludes
manual pause during hitstop, source player-deactivation behavior, and
the Game Title confirmation route.

Independently opt in to `training-kon=original` (P1) or
`training-garra=original` (P2). The same signed Mode 40 training roster
is required, only that seat gets its assist control, and combining the
switches fails closed. Actual Chromium touch tests verify Kon's F63
nonlethal hit, F69 buff, F101 exit, and Garra's separate F44 detached
spawn at the target's current X, F7 nonlethal type-5 contact, and two
independent exits. Each owner spends its original FZ and restores it
after 120 eligible world callbacks, excluding frozen callbacks. These
are scoped first-hit/released-input trials, not full overlapping assist,
held re-summon, or all target-state behavior. `training-fz=original`
adds both signed original masked assist gauges and READY animation fed
from pre-world FZ; it does not grant summon behavior by itself.

With `training-pause=original&training-return=original`, the verified
return confirmation defaults to NO. NO preserves the paused match;
YES retires the old Mode40 owner and reopens the acknowledged original
title at F2 on the same canvas and URL without Logo or UPDATE. The
prewarmed original OP starts after the old city loop stops, followed
by the accepted pause confirm audio (kept alive until its tail drains).
The new title accepts a fresh, actual second Training entry.

`training-assists=sequential&training-fz=original` is an experimental,
explicitly non-overlapping same-bout trial, not the source concurrency
policy. Both seats use one fight clock and one map BGM with separate
FZ owners. Both source moves make their real contact when played
sequentially; a denied request is not replayed on the next free wall.
The previous lane must drain its effects and buff before the next call.

`training-pause=original&training-hitstop-pause=original` adds the
source ordinary-hitstop manual pause edge (assist trials are excluded).
Actual F131 contact creates the 3-callback freeze; opening Escape
holds the real remaining counter. A second Escape resumes the world
on the same wall even while the count is still positive. Real evidence
tracks 3 held → 2 → 1 → 0 and uninterrupted map music.

`training-guard=original` enables the signed Naruto grounded-defense
window without combining it with assist branches. Native P2 ArrowDown
or the dedicated mobile button holds the source F1018 pose. A real
Ichigo F131 block applies 2 chip HP and spends 8 stamina, then release
passes through F1021. Another real attack after releasing deals the
ordinary 40 HP. This route paints the admitted original stamina bars
from the same authoritative pre-world samples as the rest of the
HUD, with the signed guard effect and sound on authentic contact.

`training-ground-dash=original-p1` / `original-p2` enables a bounded
private Mode 40 ground L scenario for first-form Ichigo / Naruto.
From the warm Xianshi births with a stationary partner and full
stamina, trusted KeyL / Numpad3 or that seat's touch control spends
20 on F34. F35 writes the launch vector and admits the original
`#386` dust and `#18` sound once. Displacement begins on the next
world sample; the original brake frames are F46 / F44 and F49 returns
the same fighter to real idle. At birth-facing motion the travel is
176.25 / 195 stage units. The source-only exporter produces pinned
actor, dust, and PCM assets under the private art root; the browser
does not execute the SWF.

This proof reserves the standing partner for one dash, and does not
cover afterimages, low stamina, held repeats, close contact, walls,
aerial dashes, or command cancels. Other modes do not expose these
controls or consume this optional pack.

Add `training-dash-shadow=original` to that route for source-derived
afterimages. F35 starts an independent effect clock; every third
30 Hz effect callback captures the previous displayed actor position
and cel. The copies keep their original color offsets and sit behind
both actors. F49 stops capture but leaves the existing copies to fade.
Browser tests cover both first-form fighters; this does not certify
Flash bitmap interpolation, collision, or cancellation during dash.

### 角色地面动作接入：香磷试点

香磷沿用候选角色的 `profiles` 表：`stock-training-karin.mjs` 登记身份、首段 J 和地面动作接口；招式帧、弹道及原画仍各自归原模块所有。常规连段的输入和资源选择、派生窗口、身体和命中形状、音效帧都从这个角色入口调用。`original-stock-karin.mjs` 的 `karinStageTwo` 负责签名素材的装载、分组准入及释放。普通 CPU 不加载训练扩展；缺一组方向素材不会用其他角色或其他动作冒充。

共享宿主决定输入与碰撞的先后、停帧和最终伤害/气量结算。角色返回 `undefined` 表示未接管，允许下一个处理器检查；返回 `null` 命中或身体、或 `false` 绘制表示已经检查，没有结果，不能再用通用逻辑补一个。当前仅迁移香磷地面动作。对手受击派生、TEAM 席位规则和部分训练界面仍由宿主管理，其他角色不要只改注册表就算迁移完成。

回归入口：`make test-character CHARACTER=karin`。连段、方向、弹道、镜像及派生在实际训练入口验证；另有独立的冲刺、原素材与弹道时钟检查。原素材检查也覆盖缺少可选包、释放后的准入及非训练装载。
