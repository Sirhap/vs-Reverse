# P0-06a：CPU 走位、防守、合法决策接入

**状态：** 已完成（代表原证范围；C/D/E/F正式验收、独立双轴及发布完成）

**认领方：** 已归档（Dot，2027-01-01；无当前认领）

**依赖：** P0-01b、P0-01c、P0-02a

**要交付：** 玩家遇到独立的真实电脑，它通过同一公开动作路径走位、跳跃、冲刺、转向、防御和反制。

**原版/现有证据：** CPU-1/2，MODE-22。

## 验收

- [x] 真实默认入口自然 CPU 决策，不注入随机/动作/伤害；近远距、墙边、能量/地空状态符合源门限。
- [x] 电脑输入路由与玩家公用状态/规则，受创、暂停、恢复、回合切换不会保留旧输入。
- [x] 明确原模式难度何时生效；低高等级策略对照由原配置/真实决策证据支持。

## 已验分片 C：原同向 CPU 追击（Mode22）

原 `FighterAILogic.as` moveKeep40/catchKeep15/dashKeep200、Level6 同向地面中立60回调后走位门，能量低于40时冲刺阈值0，能量≥40且异向距离>200方为9；原 `Math.random()*10 < threshold`。修正只对 Mode22 有证普通地面中立同向启用原趋近方向，保留其它模式、等级与异向原规则。真实默认首页→单人→电脑→Mode22 一护/鸣人、魂/我爱罗、现世；物理 A 左行、D+K 实际跨身后 D 右行；左 tick522/524/526 P1 371.1→359.1/CPU637.1→625.1，右 tick610/612/614 P1 602.1→614.1/CPU446.1→458.1，均自然 RNG、冲刺阈值0、真实下一拍 CPU 走位、原#737 F11/F12签名左右镜向实际绘制、原BGM 770688@16000 stereo running。释放后无旧P1输入，全场未输入P2真人控制。同源本地测试约束（异源请求阻断但未统计尝试数）。两场正式 EXIT0；40近界、低气及200界为 Node 源级精确测试，不冒称浏览器近距实证。源级旧22/22、最新关联10/10、根整合复验5/5，规格与标准双轴通过。3150原资产不变，库存4324条，Python1/1及build/check通过。

正式发布 `173ed082ab3382491307ef89ba9d07e902543a14`，父 `18d7d1bbc26dff7da9d980e60ecba02cbbf49431`，tree `4d3869dd37c4945e16d66524c893983a6096e7d5`。复验 `node --test play/html5/tests/stock-cpu-same-facing-pursuit.test.mjs`；浏览器以实际默认 Mode22 左/右场执行 `play/html5/tests/stock-default-cpu-same-facing-pursuit.browser.mjs`，真实授权资源。整票其他近远/墙地空证据见F与最终矩阵；C自身不单独使整票闭合。

## 已验分片 D：默认 CPU 暂停输入生命周期（Mode22）

原普通默认 Mode22 的 `stock-rematch-intro-preview` 手动暂停进入/恢复/回标题时，调用既有同回合 CPU `next(enabled:false,round)` 清未来 commands/held，不主动采样 RNG、不推进世界、命中或状态时钟，不改决策概率；菜单 block 在 CPU 采样前生效，下一正常拍允许新合法自然决策。无新平行状态机。实际6项红→绿+3平绿（9/9），相关38/38，根整合9/9；原真实P1 J命中CPU后清未来指令、真实1秒配置超时至新round空缓存等源级测试，源码与标准/规格独立双轴通过。

正式默认 Mode22（固定18d7及正式同一C两blob）物理输入三场：自然CPU旧走位 tick522→Esc，暂停不推世界/CPU样本，首恢复523全idle、524自然新dash、525消费；自然旧J tick904→真实触屏Continue，暂停冻结，首恢复905 idle、906新合法J+左、907消费，实际场地屋顶高度y493.2；自然S防御 tick663（P1真U F275、距离68），Esc暂停保留世界、首恢复664 idle、665新自然防御、666消费。三场实际EXIT0及截图；另真实普通暂停5000ms冻结、招表、继续、NO/YES同Canvas回标题及实际两胜回合结束回选角两项回归EXIT0。后两场验证合法流程和结果，不冒称逐拍断言旧CPU指令；受创/换轮首拍清空由上述9/9真实源路径证明。三新场均未注入状态/RNG。
 
独立发布 `f1916774d73c2ffad97483d5e7e84701c383c12f`，父 `ef99ae44e0ce8afd55603180dab2f0f49c01d8a2`，tree `ee98bd135a3d1b1a345ca9a59915cef1e35a048a`。重建库存/--check+Python1/1，4324路径，3150原资产摘要不变。复验 `node --test play/html5/tests/stock-default-cpu-pause-input.test.mjs`，真实入口测试 `play/html5/tests/stock-default-cpu-pause-input.browser.mjs`。本次只覆盖普通默认Mode22手动暂停及其真实回合/受创边界，Sasuke/Arcade/训练/双人未纳入，visibility hidden/BFCache不同路径未验，不冒称涵盖；整票第一项见 F 与最终矩阵，第三项见 E。

## 已验分片 E：真实难度设置与生效时机

原 `MessionModel.as` L10单例 LEVEL 初始6、L63–82 `initMession` 读取 `GameData.config.AI_level`、L85–91 reset不清；`SelectFighterStage` L880–883仅Arcade选人初始化，`GameCtrl` L326–331 VS CPU/Arcade读取该单例，训练40排除。正式设置菜单真实 OPTION → 1/6 → APPLY → 再开菜单复查。当两个独立冷页面进入默认 Mode22，实际 sourceLevel均6、远gap263/近约22的J阈值10、招3阈值.2，均符合原冷启动的固定单例；不将设置直接强加到Mode22。实际默认 Naruto 闯关 Mode20、配置1/6后正常选择；两个自然随机敌人（雨龙/一护虚化）同初态state0、gap263、energy≥40、对向。实际 Level1 的J/dash/jump阈值.5/.5/.01、Level6阈值10/9/0；对应自然roll未替换，实际host tick2分别walk/dash，签名画面真实，实际原音频运行。仅使用 CDP 在原采样函数真实调用之后一次只读观察（无改变RNG、actor、等级或路由，不宣称性能测定或统计决策频率）。四场真实 EXIT0，源级8/8，双轴独立通过。旧 CPU-2 已有相同茶渡低/高首关原瞬步对照可佐证，未重复旧场。
 
仅新增正式浏览器可复验文件 `play/html5/tests/stock-default-arcade-difficulty-natural.browser.mjs`，代码生产未改。发布 `cb930dfd06afd72bcb97d42daef6d993221e58e3` 父 `1af9a0a38485baa7b41ffcc69cbf8d90ccbb67fe` tree `8090f284db94ab8b8f7089d7882028342f91b7be`；正式验证基线 ef99ae44（D仅改手动暂停及库存，非难度前置）。第三项按代表原配置与真实低高策略验收通过。
 
**未实现/未实证边界：** 原 MainGame.goMenu/goLogo 不重建 MessionModel 单例，故同进程先 Arcade 初始化再回 VS CPU 可能继承该任务难度；当前实现同页重新构造Mode22固定6。尚未借由真正已签自然胜负/退回链复现此模式继承，不能宣称全部模式原版统一。待正式关卡退出/续关链（08a等）具备完整原证时单独复验并按原规则修复，不直接将设置值套到冷Mode22，不伪造KO或替代缺失画面。旧CPU-2整票亦不自动关闭。 

## 已验分片 F：自然双墙追走与真实原攻击

原 `GameLogic.as` L280–327 图与相机墙夹限、设置 touchSide；`FighterAILogic.as` L119–188 的普通走位无触墙禁止。同向追逐 formerly 在P1抵真实墙后错误停在142.1/99.9距离。最小移除已签同向 gate 两个墙veto，保留 Mode22、暖地面、地面570、普通中立、平台/援助/受创/冲刺/距离的原门限，不改变地图移动与壁碰撞。源2红1平绿→3/3通过，邻测36/36，根整合3/3，双轴独立复审通过。

正式原首页 Mode22 原物理 A 左墙：tick644 P1 x7、CPU 161.1 gap154.1，15个自然合法同向向左决策（dash阈0），tick672 CPU49.1 gap42.1，tick680 原 F132/k1 Type2 伤20，P1 HP1000→980。右场真实 D+K 越位后持续 D：tick740 P1 x993、CPU881.1 gap111.9→tick760 CPU953.1 gap39.9，10个自然原决策（dash阈0），tick768 真实原同一命中伤20。两场正式EXIT0；原#737 walk左右镜向实绘、8064@44100 swing、16128@22050 hit、770688@16000 stereo原BGM实际running，全场没有P2真人输入，物理释放验证。固定roll .95仅用于源码TDD，正式场自然随机；x7/993为当前夹墙/步进坐标，不宣称原Flash逐像素。
 
发布 `e646fb415a7efa3aa20618d0f0e7c99406d5c552`，父 `c6f051e9587f866e1ea21bc8d570d0d54d0b079c`，tree `f803548ad77d4fe89d448cd04bffb00b38b20efa`，4324库存/3150原资产摘要不变，重建、--check、Python1/1。复验 `node --test play/html5/tests/stock-cpu-wall-pursuit.test.mjs`，真实双向测试 `play/html5/tests/stock-default-cpu-wall-pursuit.browser.mjs`（左右分别正常入口运行）。

## 第一项最终代表证据矩阵、范围与剩余边界

- 真近/远自然AI：既有 [CPU-1](../issues/023-cpu-1.md) L16–20 正常默认CPU走位、近gap约29停/J、远J≥100拒、近U防守、跳落；C真左右同向远距追、F真左右墙追及原J命中；E真实远gap263低/高难度的原走/冲阈。
- 真资源/地空：[CPU-2](../issues/024-cpu-2.md) L35–45 原冲刺100→80与24冷却、原真实音画、屋顶上下三次F69落回地面570，L49–57 普通受创目标追击与J2合法防御，L55–57原能量消耗；CPU-1 L20 Mode20 原三个签名角色跳跃/落地及原PCM。D真S防御、屋顶高度y493.2与恢复，以及正式退出/两胜回合；既有 [MODE-22](../issues/022-mode-22.md) L16–17 正常入口键盘与CPU实际对战。严格39.99/40、200/200.01、50/50.01、100及40墙边相向为源级覆盖，不能冒称全部实机。
- **低能事实边界：** CPU自身<40且远距异向的自然样本未另证。调查合法普通U破防→退远路径，按原#107 guard组件接触和真实 CPU 时钟完成源探针（初始15体力为明确组件快照，不是实机）：破防0/hold42/CD24，远353.75；n42受创E36仍waiting，n43 idle E38但不可击仍waiting，n44首次可采样E40、canBeHit、neutral，dash阈9。因此此特定恢复路径不能产生<40合法CPU抽样，未盲跑实机，不能泛称所有自然情况都不可达。低于40拒绝已有精确源级门限与实际资源支付/恢复链佐证；相向墙远距dash、高阶动作、跨mode难度继承、其它适配器及visibility/BFCache仍非此代表实机范围。
- 综合已验：C/D/E/F和既有原签正常入口涵盖第一项代表门限、第二项生命周期、第三项难度时机；均已正式发布，本详细票关闭。CPU-1/2原279票的额外能力与06b高阶AI、后续正式模式链另验，不自动关闭。 

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
