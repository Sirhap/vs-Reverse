# P0-03a：地空技能/必杀与公共资源

**状态：** 已完成（按代表原标签及真实默认入口验收，见分片 A–E）

**认领方：** Dot-03a（独立云端协作者，2027-01-01 20:06 UTC+08:00；只执行本票，与 P0-02c 协作者区分）

**依赖：** P0-02a、P0-02b

**要交付：** 玩家按出招表操控普通技能、方向/空中必杀和超必杀，气/体力资源正确消耗与恢复。

**原版/现有证据：** DASH-5、FIGHT-5；R-* X；现有必杀源与真实证据。

## 验收

- [x] 选取有该类型原标签的代表，覆盖普通技能及方向、空中、超必杀、切入、慢速/独立帧和多段结算；没有该标签不发假招。
- [x] 资源下限/恰好足够/溢出/冷却恢复/低能拒绝、合法取消与被打断；练习自动恢复和正式模式资源差异原证。
- [x] 每种类型真实入口至少一完整成功和一拒绝/空挥或受击例，不能仅通过播放特效。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与进展

- 2027-01-01 20:06 UTC+08:00：核对 master `660fc564`，02a/02b 已完成，03a 未认领；02c 由另一 Dot 持有，06a 暂停保留候选。本次仅认领 03a。实现前先按现有代码与原证复现、确定共享文件交叉点；不得改写 02c 的投技治理。

### 分片 A：普通必杀优先于同帧普通键（黑崎一护 #642）

- 原证：`FighterKeyCtrl.as:129–151` 无方向 Bisha 不排除 J/U；`FighterMcCtrler.as:778–824` 投技、必杀先于普通招、跳与冲刺，`doBisha`（1519–1528）须先扣气成功。水平 J/U 仍留给现有优先投技路径，投技失败落回不作为本片已验结论。
- 红：无参数正式首页选人/选图进入练习，反向待机 U+I 同帧无任何招、F1、气300，真实无伤无切入弹体。
- 绿：`stock-ichigo-ground-bisha.mjs` 仅移除中立普通必杀对同时按下低优先键的无根据拒绝，保留原签名/气量/方向、落地、授权窗及投技优先。真实键盘反向空挥 F486，气300→200，独立切入冻结56外回调，8个原声标记；触屏 I 近距三弹 F519/F530/F551，HP1000→920→840→600，实际 Canvas draws=753。签名包专项恰好100气同时 J/U/跳/冲刺均扣至0、99.999拒绝，J1 F135–138 / 下U F328–340 授权窗不变。
- 证据：云 Chromium 158，`stock-ichigo-ground-bisha-clock.browser.mjs` 及 `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_GROUND_BISHA=1 stock-training-fight.browser.mjs`；离线清单 `703890970dc3d3296fc92712fbd60f5c3478aa23e89e1d96ecb6a2d48f841c80` 检查通过。独立复审检查原控制器顺序、输入/气量边界与无新素材修改；只改一个既有授权分支，未触碰 02c。
- 仍缺：低气失败后合法低优先技能回退、方向/空中必杀及超必杀、正式模式资源区别；本票三条验收均不能仅凭分片 A 勾选。

### 分片 B：低气拒绝后继续检查普通技能

- 原证：`FighterMain.as:525–543` 气不足直接返回 false，`FighterMcCtrler.as:794–818,1519–1528` 仍继续检查招1。只在现世练习已验签的地面普通必杀调度中，气在 [0,100) 且无水平方向时将同帧 U 交还原技能判定，不改变投技、形态、落地、取消窗和正式模式。
- 红：无参数首页实际选一护/鸣人、魂/我爱罗、现世，反向 S+I 空挥消耗300气，F727 后回到 F1，在气0按 I+U，U=true 却仍 F1。
- 绿：`BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_SUPER_BISHA=1 node tests/stock-training-fight.browser.mjs`，气0同帧 U 进入 F274/275，F281 实弹、气5、无命中。按 `TrainingCtrler.as:70–86` 首次缺气后第120个世界回调回满300，独立切入不计。随后触屏 S+I 实击 HP1000→550，击飞、落地、恢复，原声及 Canvas 通过。
- 回归：云 Chromium 156，签名 `stock-ichigo-ground-bisha-clock.browser.mjs`；Node 练习U、J3优先级、练习恢复、体力、爆气、闯关U共30项通过。离线清单 `f677e892d21ef4759a16b3cc58c895ddb920a9f9f4ebb875340579494df1b989`。未改 02c 或素材，后续仍需核对方向混合键、空中与正式资源。

### 分片 C：方向必杀、超必与普通键同帧的优先级

- 原版 `FighterKeyCtrl.as:144–151` 用上/下+必杀判断方向，`FighterMcCtrler.as:778–824` 先投技、再超必/上必、再普通招。签名时钟红测：站立恰好100/300气时同时 J、U、跳或冲刺均错误拒绝。修复后四种均扣至0，保留水平 J/U 投技路径、未授权动作、错形态、99.999/299.999 气拒绝。低气交还原有方向技能授权，不推进另一套时钟。
- 云 Chromium 156，无参数首页选一护/鸣人，`BVN_DEFAULT_ENTRY=1` 配合 `BVN_ICHIGO_UPPER_BISHA=1` 或 `BVN_ICHIGO_SUPER_BISHA=1` 跑 `node tests/stock-training-fight.browser.mjs`。键盘 W+U+I、S+U+I 同帧空挥正确进入 F617/F671，气300→200/0，独立冻结24/32回调。触屏 W+I 近距 F637 命中 HP1000→750，S+I F701 命中 HP1000→550，实际击飞落地、原声、切入和 Canvas 通过。上必空挥剩200气立即按 S+I+U，拒绝超必且不降级为普通必杀，F306 下U、F308 气210，反向无命中并恢复。
- `stock-ichigo-{upper,super}-bisha-clock.browser.mjs` 两向签名回归，保留 F259–264、F152–159、F328–340 授权窗。相关 Node 37 项通过。离线清单 `4cb163c8237058a4e106187c0519a16ecd4ce49137d2c464f26737ab10bc203d`。范围仅一护原形态，未修改任何 02c 投技调度。

### 分片 D：空中 U 优先、缺少标签的拒绝与真实空中必杀

- 源证：`FighterMcCtrler.as:976–1002,1546–1584` 的空中顺序为 attackAIR → skillAIR → bishaAIR。原一护 #642 只有 F87 跳砍与 F103 跳招，没有独立空中必杀（见 R-ichigo-A）。红测：真实跳起同时触屏 U+I 等不到合法跳招，Node 同输入返回空。现仅解除 I 对空中 U 的否决，同步既有冲刺前检查；保留 J 优先、F94 续接、空中次数及签名能力要求。
- 云 Chromium 156，`BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_PRIORITY=1 node tests/stock-training-fight.browser.mjs`。真实 U+I 及 U+I+L 同帧进 F103，F110 发射，体力保持100，无切入/命中并恢复。空中单 I 拒绝；四组原组合仍通过，原画和 84/87 声音均可见证。另跑 `BVN_ICHIGO_AIR_U=1`，反向空挥落地消散、触屏近距命中 HP1000→920，击飞倒地及恢复。Node 空中 J/U、冲刺与训练 U 共26项，含气298+5封顶300。
- 同一无参数首页实际选一护与白哉，`BVN_BYAKUYA_AIR=i node tests/stock-default-byakuya-chain.browser.mjs`。原 #640 F479 空中必杀扣气300→200，F521 独立 #416 在子帧7/11/15/19/23/27/31 七击至 HP740，前六次各停2、末次停23，慢速30回调、切入、Canvas、原声、落地恢复通过；真实空中U耗尽次数后再按 I 无必杀或新弹。沿用既有签名包，不新增角色适配。
- 离线清单 `ff26b4523646dc75e8d73f006a77184ed02cffe740b448075e48f3a192a8e314`。公共调度只调整一护原空中技能与冲刺的先后，未改 02c。

### 分片 E：公共资源、取消与中断、模式差异

- 原证：`FighterMain.as:19–21,367–374,458–543`，`FighterActionState.isAttacking`，`TrainingCtrler.as:22–31,70–86`。正式初始气0，练习初始化为300，后者首次缺气后再过120个世界回调补满。气不足不扣，获得气量封顶300。体力先等24个动画回调，再按过载/防御/攻击/其余分别加0.6/0.8/1.1/2；超过30才解除过载，原版先比较再加，99.5→101.5 后停加。现有引擎符合该基线，本片补真实正式入口与边界测试。
- `node tests/stock-default-cpu-qi.browser.mjs` 从无参数首页进入单人对电脑，实选一护/鸣人、魂/我爱罗、现世，Mode22 无脚本操控 CPU。双方初始气0，键盘 U 在 F275 得5气、F281 发弹，本次命中 HP1000→920、气13。得气后156个外回调含66次动画推进，无练习自动补满。CPU 决策不固定，断言只要求原技能发射、得气和真实经过恢复期仍未补满；练习同技反例及精确补气见 B。
- `node tests/stock-default-ichigo-dash-energy.browser.mjs` 真实六次 L 体力80/60/40/20/0/0，第五次恰好足够，第六次过载，第七次拒绝；冷却后首次0.6，越过30恢复，原 HUD 字图2→1、六次原声及返回标题通过。新增 `stock-guard.test.mjs` 配合 `stock-training-dash-energy`、`stock-training-restore`、`stock-energy-burst` 共23项通过，含过载时已回到20可再次冲刺。
- `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_BISHA_GRANTS=1 node tests/stock-training-fight.browser.mjs`：真实 J1 F135→F486、J2 F152→F671、上J F259→F617、下U F328→F671，取消无中间待机；另有下U→普通必杀实击。键盘与可信触屏均覆盖。
- `BVN_DIDALA_GROUND_ROUTE=bisha node tests/stock-default-didala-ground.browser.mjs`：一护真实 J1 在迪达拉三次 F478 扣气后、切入前命中，HP960/920/880，气203.2/106.4/9.6，无切入或后续必杀伤害；再次按 I 低气拒绝，原恢复窗回满。近距多段 HP1000→700，F546 后不可提前取消，远距触屏空挥、声音、回标题均通过。

### 验收复核

- 规格：地面普通技能的实击/空挥见 E/B，空中普通技能及无空必标签反例见 D；普通必杀见 A/E，上必和超必见 C，空中必杀见 D。气、体力、取消与受击、练习和正式模式差异均有实测或原证边界。
- 规范：云端 Linux Chromium 156，命令在 `play/html5` 下执行，浏览器设置 `CHROMIUM_PATH=/usr/bin/chromium` 和 `BVN_PREVIEW_URL=http://127.0.0.1:8092/`。真实输入和签名专项分列，触控用 Chromium CDP，未做物理手机验收。复用现有签名音画、命中及恢复时钟，无新增媒体或独立战斗系统。仅按本票代表验收；正式模式全招式、全角色与整局闭环不由本票推定。未改 P0-02c、06a、原279票或 P0-03 父目标。

分片 B–E 合并回归（Bash，72 项通过）：

```bash
node --test --test-concurrency=1 tests/stock-ichigo-{down-u,up-u,first-guard-grants,air-j,air-u,j3-input-priority}.test.mjs tests/stock-guard.test.mjs tests/stock-training-{ground-dash,restore,dash-energy,ichigo-u}.test.mjs tests/stock-energy-burst.test.mjs tests/stock-arcade-ground-u-entry.test.mjs tests/stock-didala-bisha.test.mjs
python3 tools/rebuild-offline-inventory.py --check
```
