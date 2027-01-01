# P0-02a：地面与空中普攻/连段/取消

**状态：** 已完成（已验收（代表范围，本票三项通过；P0-02b/02c 独立验收））

**认领方：** 已归档，无当前认领

**依赖：** P0-01b、P0-01c

**要交付：** 玩家可以在近距、远距、地空切换和合法派生时完整完成普通攻击，命中后真实判定、受击和恢复。

**原版/现有证据：** FIGHT-3/4/5；R-* G/A 已验子片。

## 验收

- [x] 普攻连段、方向 J/U、空中攻击、落地接招和取消分别覆盖真实输入、帧窗口、伤害/空挥及正反面；非法窗口不发招。
- [x] 击飞、倒地、起身、短暂无敌、命中间隙、地空受创过渡通过同一接触/受击契约，至少两个不同角色交叉接招。
- [x] 对同帧双方出手、多段同一接触去重、角色状态被打断后的 recovery 留真实证据。

## 已验分片

- 混合地面普攻：原签一护 J2 F148–149 与鸣人 J1 F132–133 从同一碰撞快照独立判定。原源码 4 红 4 绿，修复后 8/8；相关 Node 67/67（新增 5/5）。正常无参 Mode40 键盘四场：间距 34 双中（HP 980/950），间距 60 单中（1000/950），远空 193 两空（1000/1000），镜像间距 35 双中（980/950）；真原挥击/命中音、签名 Canvas 攻击及受击、效果、冻结 3 回调、去重、回 F1 与退场均实测通过。复验：`node --test play/html5/tests/stock-mixed-ground-j-contact.test.mjs` 与 `BVN_PREVIEW_URL=http://127.0.0.1:端口/ BVN_MIXED_J_CASE=both|single|far|mirror CHROMIUM_PATH=实际路径 node play/html5/tests/stock-default-mixed-j-contact.browser.mjs`（四种 case 分别执行，需真实已签运行资源与 Playwright）。该分片不推广至未签技能或其他模式。
- 空中 J→U：原连续按键在授权窗口内不应由保持 J 否决；一护 F94–97、鸣人 F92–95，仍拒绝中立组合与早入。原 2 红 2 绿，修复后相关 Node 14/14。正常无参 Mode40 一护真实保持 J、F90 早 U 拒绝，F94 授权后一拍 F103 空招，原 #73/#84/#87 与 draw 37；近距空 J 命中 30、派生 U 空挥，另原远距反向空挥和近距触摸 U 命中 80（1000→920）、飞倒恢复与复位通过。正常 Mode20 鸣人保持 J、F90 早 U 拒绝，F92 后 F108 进招，J F91 命中 30、U F111 真派生命中 80（500→470→390），原声画、冻结24、重倒/落地/起身均通过。复验：`node --test play/html5/tests/stock-held-air-j-u-grant.test.mjs`，`BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_U_FOLLOW=1 BVN_HELD_AIR_J_U=1 node play/html5/tests/stock-training-fight.browser.mjs`，`BVN_BLEACH_GROUND=air-j-u-hit-link BVN_BLEACH_RIVAL=uryuu BVN_HELD_AIR_J_U=1 node play/html5/tests/stock-default-arcade-bleach-first.browser.mjs`（真实本地浏览器和签名资源）。
- 地面 J3：原一护 F152–159 授权，J+U/J+I 不应被无关 U/I 否决；保留方向招与起跳优先。原 4 红 6 绿，相关 Node 31/31。正常无参 Mode40：F151 JU 早入、F160 JI 闭窗均拒绝；F152 JU/JI 分别真实进 F164 J3、活跃 F168，原 #149 8261@22050 stereo 各1、原图集各 draw 40、HP1000/1000 真空挥后回 F1；WJU 正确优先进 F238 WJ、活跃 F245，原 #221/#230 各1、draw 82，回站及返回标题通过。复验 `node --test play/html5/tests/stock-ichigo-j3-input-priority.test.mjs`、`node play/html5/tests/stock-default-ichigo-j3-input-priority.browser.mjs`（按夹具环境指定真实原签运行资源和 Chromium）。

## 父票三项证据对照

1. 普攻连段与方向/空中/落地取消：既有 [一护地面八种真输入/正反/命空](../issues/040-r-ichigo-g.md)、[一护空 J/U 和落地授权](../issues/041-r-ichigo-a.md)、[普通露琪亚全部原空动作/落地](../issues/045-r-rukia-a.md)、[早/合法/晚取消](../issues/011-fight-5.md)、[鸣人街机四连](../issues/076-r-naruto-g.md)，加本轮三片修正现实缺口。
2. 受创契约：既有 [击飞/倒地/起身/无敌/时钟](../issues/010-fight-4.md)，一护打日番谷高低空、首站无敌和间隙恢复 [真实训练五场](../issues/121-r-toushirou-a.md)、香磷空冲刺/空招被打断后恢复且不新生弹体 [真实反例](../issues/113-r-karin-a.md)。一护与鸣人、日番谷、香磷等已有跨角色实证；本轮 Mode20 连段保留真实地空受创与重倒起身。
3. 双方同帧、去重、打断：既有 [轻击同帧/错拍/两空](../issues/009-fight-3.md)、《[P0-01b 矩阵](02-p0-01b-impact-clock.md)》重轻同帧与冻结、[一护方向招多段同框间隔](../issues/040-r-ichigo-g.md)、[持续攻击按合法间隔](../issues/088-r-yin-g.md)，以及上述真实中断恢复证据；本轮混合 J2/J1 同帧单/双/远空/镜向四场确认独立结算与去重。

A/B/C 各自独立源码正反例、真实正常入口、双轴审查均已通过。未把本票推广至所有角色、原完整回合或投射体/投技；C 新增组合键正式仅验空挥、伤害与反方向另由原签源码/历史实测覆盖，不声称本轮所有组合均实机命中；真实外扬声器/实体手机未验证。本票代表范围达标，原279票保留。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
