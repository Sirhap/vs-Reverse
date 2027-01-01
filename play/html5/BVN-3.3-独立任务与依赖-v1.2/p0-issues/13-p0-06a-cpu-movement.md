# P0-06a：CPU 走位、防守、合法决策接入

**状态：** 认领中（C/D/E 代表原证正式验收均已发布；F 墙边追击修复与实机进行中）

**认领方：** Dot（云端，2027-01-01；当前仅本票，继续已有 C/D 补丁）

**依赖：** P0-01b、P0-01c、P0-02a

**要交付：** 玩家遇到独立的真实电脑，它通过同一公开动作路径走位、跳跃、冲刺、转向、防御和反制。

**原版/现有证据：** CPU-1/2，MODE-22。

## 验收

- [ ] 真实默认入口自然 CPU 决策，不注入随机/动作/伤害；近远距、墙边、能量/地空状态符合源门限。
- [x] 电脑输入路由与玩家公用状态/规则，受创、暂停、恢复、回合切换不会保留旧输入。
- [x] 明确原模式难度何时生效；低高等级策略对照由原配置/真实决策证据支持。

## 已验分片 C：原同向 CPU 追击（Mode22）

原 `FighterAILogic.as` moveKeep40/catchKeep15/dashKeep200、Level6 同向地面中立60回调后走位门，能量低于40时冲刺阈值0，能量≥40且异向距离>200方为9；原 `Math.random()*10 < threshold`。修正只对 Mode22 有证普通地面中立同向启用原趋近方向，保留其它模式、等级与异向原规则。真实默认首页→单人→电脑→Mode22 一护/鸣人、魂/我爱罗、现世；物理 A 左行、D+K 实际跨身后 D 右行；左 tick522/524/526 P1 371.1→359.1/CPU637.1→625.1，右 tick610/612/614 P1 602.1→614.1/CPU446.1→458.1，均自然 RNG、冲刺阈值0、真实下一拍 CPU 走位、原#737 F11/F12签名左右镜向实际绘制、原BGM 770688@16000 stereo running。释放后无旧P1输入，全场未输入P2真人控制。同源本地测试约束（异源请求阻断但未统计尝试数）。两场正式 EXIT0；40近界、低气及200界为 Node 源级精确测试，不冒称浏览器近距实证。源级旧22/22、最新关联10/10、根整合复验5/5，规格与标准双轴通过。3150原资产不变，库存4324条，Python1/1及build/check通过。

正式发布 `173ed082ab3382491307ef89ba9d07e902543a14`，父 `18d7d1bbc26dff7da9d980e60ecba02cbbf49431`，tree `4d3869dd37c4945e16d66524c893983a6096e7d5`。复验 `node --test play/html5/tests/stock-cpu-same-facing-pursuit.test.mjs`；浏览器以实际默认 Mode22 左/右场执行 `play/html5/tests/stock-default-cpu-same-facing-pursuit.browser.mjs`，真实授权资源。整票其他近远/墙地空仍继续；C自身不单独使整票闭合。

## 已验分片 D：默认 CPU 暂停输入生命周期（Mode22）

原普通默认 Mode22 的 `stock-rematch-intro-preview` 手动暂停进入/恢复/回标题时，调用既有同回合 CPU `next(enabled:false,round)` 清未来 commands/held，不主动采样 RNG、不推进世界、命中或状态时钟，不改决策概率；菜单 block 在 CPU 采样前生效，下一正常拍允许新合法自然决策。无新平行状态机。实际6项红→绿+3平绿（9/9），相关38/38，根整合9/9；原真实P1 J命中CPU后清未来指令、真实1秒配置超时至新round空缓存等源级测试，源码与标准/规格独立双轴通过。

正式默认 Mode22（固定18d7及正式同一C两blob）物理输入三场：自然CPU旧走位 tick522→Esc，暂停不推世界/CPU样本，首恢复523全idle、524自然新dash、525消费；自然旧J tick904→真实触屏Continue，暂停冻结，首恢复905 idle、906新合法J+左、907消费，实际场地屋顶高度y493.2；自然S防御 tick663（P1真U F275、距离68），Esc暂停保留世界、首恢复664 idle、665新自然防御、666消费。三场实际EXIT0及截图；另真实普通暂停5000ms冻结、招表、继续、NO/YES同Canvas回标题及实际两胜回合结束回选角两项回归EXIT0。后两场验证合法流程和结果，不冒称逐拍断言旧CPU指令；受创/换轮首拍清空由上述9/9真实源路径证明。三新场均未注入状态/RNG。
 
独立发布 `f1916774d73c2ffad97483d5e7e84701c383c12f`，父 `ef99ae44e0ce8afd55603180dab2f0f49c01d8a2`，tree `ee98bd135a3d1b1a345ca9a59915cef1e35a048a`。重建库存/--check+Python1/1，4324路径，3150原资产摘要不变。复验 `node --test play/html5/tests/stock-default-cpu-pause-input.test.mjs`，真实入口测试 `play/html5/tests/stock-default-cpu-pause-input.browser.mjs`。本次只覆盖普通默认Mode22手动暂停及其真实回合/受创边界，Sasuke/Arcade/训练/双人未纳入，visibility hidden/BFCache不同路径未验，不冒称涵盖；整票第一项仍需 F 等验收，第三项见 E。

## 已验分片 E：真实难度设置与生效时机

原 `MessionModel.as` L10单例 LEVEL 初始6、L63–82 `initMession` 读取 `GameData.config.AI_level`、L85–91 reset不清；`SelectFighterStage` L880–883仅Arcade选人初始化，`GameCtrl` L326–331 VS CPU/Arcade读取该单例，训练40排除。正式设置菜单真实 OPTION → 1/6 → APPLY → 再开菜单复查。当两个独立冷页面进入默认 Mode22，实际 sourceLevel均6、远gap263/近约22的J阈值10、招3阈值.2，均符合原冷启动的固定单例；不将设置直接强加到Mode22。实际默认 Naruto 闯关 Mode20、配置1/6后正常选择；两个自然随机敌人（雨龙/一护虚化）同初态state0、gap263、energy≥40、对向。实际 Level1 的J/dash/jump阈值.5/.5/.01、Level6阈值10/9/0；对应自然roll未替换，实际host tick2分别walk/dash，签名画面真实，实际原音频运行。仅使用 CDP 在原采样函数真实调用之后一次只读观察（无改变RNG、actor、等级或路由，不宣称性能测定或统计决策频率）。四场真实 EXIT0，源级8/8，双轴独立通过。旧 CPU-2 已有相同茶渡低/高首关原瞬步对照可佐证，未重复旧场。
 
仅新增正式浏览器可复验文件 `play/html5/tests/stock-default-arcade-difficulty-natural.browser.mjs`，代码生产未改。发布 `cb930dfd06afd72bcb97d42daef6d993221e58e3` 父 `1af9a0a38485baa7b41ffcc69cbf8d90ccbb67fe` tree `8090f284db94ab8b8f7089d7882028342f91b7be`；正式验证基线 ef99ae44（D仅改手动暂停及库存，非难度前置）。第三项按代表原配置与真实低高策略验收通过。
 
**未实现/未实证边界：** 原 MainGame.goMenu/goLogo 不重建 MessionModel 单例，故同进程先 Arcade 初始化再回 VS CPU 可能继承该任务难度；当前实现同页重新构造Mode22固定6。尚未借由真正已签自然胜负/退回链复现此模式继承，不能宣称全部模式原版统一。待正式关卡退出/续关链（08a等）具备完整原证时单独复验并按原规则修复，不直接将设置值套到冷Mode22，不伪造KO或替代缺失画面。旧CPU-2整票亦不自动关闭。 

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
