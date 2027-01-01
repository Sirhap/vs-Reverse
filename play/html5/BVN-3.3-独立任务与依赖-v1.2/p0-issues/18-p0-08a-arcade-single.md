# P0-08a：单人闯关全流程

**状态：** 认领中（05b已完成，先复核原两阵营任务和真实首关阻塞）

**认领方：** 原 Dot（独立云端协作者，2027-01-02 03:35 UTC+08:00；07b 已释放，当前仅本票）

**依赖：** P0-05b

**要交付：** 从相应菜单、教程/选人，进入原版关卡配置，真实战胜对手晋级至最终通关并可失败续关。

**原版/现有证据：** ARC-1 已有限验证、ARC-2 部分；第三关/结算缺口。

## 验收

- [ ] 有界支持阵容/配置显式标注，原 mission 数据、关数、难度、对手/地图约束不修改；不得跳关或假造关卡。
- [ ] 实际从首关至末关运行、含中段败北续关/放弃、积分及真实终局；两种阵营配置的功能流程有覆盖。
- [ ] 缺原胜利美术可用明示项目自有界面实现功能，原表现单独保留 P1；未能完成的关不宣称通过。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。


## 06b 代表验收后留给本票的真实首关阻塞（未认领、未修）

- 实际正式 Mode20 木叶村：真实 OPTION 50%/30s/COM1、一护/Kon 对原随机鸣人/Sai，无状态或随机注入。tick588 CPU J1 源阈.5/10 roll .02586149；tick596 F132 原k1真20伤，P1 HP480/Qi1.6，P2 Qi3.4；tick608 P2 F137、P1 F782 state21，原连段阈1/10 roll .004818739232766434 真通过，明确 `naruto-j2` 尚未接入而暂停，未完成首关两胜，不能作为完整闯关验收。真实原日志 SHA256 `d3b1a28427160a10b9823dc84ee9812c87770c43a030d8bab6146e3f61e146c9`；截图 `311fc02833ec01e365ef55bff975dfdb73318b71b78177577993a56f19f8fb48`。
- **可直接接续的未合并交接分支**：[work/p0-08a-j2-handoff-20270102](https://github.com/Sirhap/vs-Reverse/tree/work/p0-08a-j2-handoff-20270102)，commit `bfe9dd4536ed754d1e7cce2e50614ef320906781`、parent `6c8fad6b0aec14ad8ae5de39f72228999a95e060`、tree `1df4ee73cd9bafdbda4dd885513c217629fb1c30`；内含完整真实 I fixture、focused J2 未验草稿、源 RED 0/2 及精确签名原证（`p0-issues/08a-j2-handoff.md`），**没有生产改动，不直接合并失败测试**。原签J链F145–162、F149原#58及F151/152原20伤；本票正式就绪/认领后再按最新代码实证修复。06b代表范围已关闭，此处不改变05b/07a/08a认领与14/20统计。

## 正式认领与执行顺序

- 基线 `6c77191e`，05b/07b已真实完成。先独立复审 Mode20 的原 mission/阵营/关数/难度/对手及地图约束、已签可玩角色组合/入口，明确 P0 有界适配与拒件展示，不能改原任务数据、跳关或以重抽/测试随机伪造完整原闯关。按已知实际阻塞、可接续原证及原回合→关卡→终局/续关机制拆分真实垂直验收，保留 `work/p0-08a-j2-handoff-20270102` 未验交接，另审已有zhao3候选，不直接合失败代码。真实首关至末关、两阵营、合法中败续关/放弃/积分及明确功能结局为整票门槛；缺原胜利美术仅按票内允许的明示自有UI独立验收。08b、09a等待此票不抢占。


### 分片：死神阵营代表八关真实终KO与明确项目自有结算（已验，非完整自然路线）

- 原 GameCtrl.as:641–664、388–413：单人两胜后，原 MessionModel.missionAllComplete 在末关直接 goCongratulations，不进 WinnerState；MessionModel.as:93–111 原中间关推进时 messionComplete 才增stage并奖励，末关不能重抽/再加分。CongratulateState.as:50–64、71–115 原 #225内#25/#20/#23 背景、滚动画及帧音仍缺（P1原表现保留）；原最终分及返回Logo语义明确。本分片不模拟源滚动所需缺图尺寸、不补帧音、不添加替代音乐。
- 新最小 `stock-arcade-final-result.mjs` 仅接受 `isStockArcadeSeriesExit(receipt,activeMission)` 的原F26真实结算品牌、Mode20 ready、8关最后index7、P1两胜且真实KO/TIME、合法score；拒非末/复制/跨mission/伪凭据/重复领取，不触发messionComplete、下一关抽样或额外分。项目自有Canvas以明显文字标注原画与帧音尚缺，显示实际最终分、真正可信触控/键盘返回。route原终局回执后旧战斗停并释放，再挂接自有结算；Back调用原host returnLogo，旧Scene清理。其他普通胜利/Continue原路径、任务数据未改。新Node用实际签首关两胜证明仍不能开末页、原终局伪造/抄旧凭据/错score拒绝，与原任务/普通Winner合计9/9。
- 正常无参首页真实输入完整死神代表路线：历史回放夹具明确固定合法整池抽样和原CPU随机分支以复现受控路线，50%生命/30秒/原Level1；不注入战斗HP、时间、位置或结果。按照原顺序小樱→卡卡西→我爱罗→重吾→鼬→仙人鸣人→Pain→Madara，每关实际原选定敌/地图/援助六签、真普通击倒2:0。各场累计积分32832、69664、106496、143328、180160、216992、253824、290656；原中间Winner推进+4000；最终真实Madara F972死亡、末回执winner1/p1Wins2/cause ko、index7最终分仍290656。自有页真Canvas BACK色RGBA[143,227,207,255]、实际分值ARIA/明确项目自有文字、稳定1秒不重复推进/加分；实际可信触控Back→原Logo→新title generation2、无旧按钮；整场EXIT0。
- 实机复验：`BVN_ARCADE_TEST_DRAW=.4 BVN_CANDIDATE_SERIES=player BVN_ARCADE_NEXT_DRAW=.1 BVN_ARCADE_THIRD_DRAW=.1 BVN_ARCADE_FOURTH_DRAW=.8 BVN_ARCADE_SIXTH_DRAW=.1 BVN_ARCADE_SEVENTH_DRAW=.1 BVN_FOREST_TRIAL=p1 BVN_FOREST_SERIES=1 BVN_ROOFTOP_TRIAL=series BVN_WATERFALL_TRIAL=series BVN_UCHIHA_TRIAL=series BVN_HOT_SPRINGS_TRIAL=series BVN_FIVE_KAGE_TRIAL=series BVN_MADARA_TRIAL=series node play/html5/tests/stock-default-arcade-tutorial.browser.mjs`（原签本地静态URL、Chromium、Playwright）。实际候选 `71e4a8f2`，日志SHA256 `49271840da15afe3b4308961338e5a328c238fa86d2f06c82e44e646d35265b2`，自有结算页截图SHA256 `a359827a9782fe8a473acb9f148383f756f65c2f7185609100bca95b956b0cbf`；云在真实退出后重置，原日志/图本地已丢，关键实测工具结果与确切通过代码私有patch保留。恢复后 runtime/test blob仍分别 c5459821/ed7f51fa/a21775a6/39dd7db3，一项新增运行时清单、重建/check库存，3153原资产完全不变。未因环境重置重复八关实机。
- 此仅终局UI和死神受控完整路线代表实证，不把旧固定/受控抽样等同两阵营自然全部关卡可达；火影路线仍缺后续正常晋级、完整有界真实战斗，真中段失败续关和放弃跨局后实机、原各命中积分规则/跨关单例时钟另核。08a三项仍不得整体打勾，继续认领，P0仍17/20。

### 分片：正常单人首关前置有界准入（已验，非全路线）

- 原 `GameLogic.canSelectFighter/Assist` 与签名原选人目录不变，全部48角色/34援助/随机原格仍可浏览；原mission按主角comicType、SINGLE gameMode=1、原始8关/原三人首关池/固定援助地图，未修改数据、抽样函数或难度。初次Mode20在实际确认前使用同一已签候选gate与可见 `闯关选择范围`，明确仅一护＋魂、鸣人＋魂首关有限接入，不代表自然八关已完成；对当前未接入组合拒绝确认且不初始化原mission。随机选人仍从原完整目录显示当前候选，拒未接入者不换成另一个已签角色。原Continue重选维持原合法名单、跨阵营和一次原抽的语义，明确未接入组合会在原抽后停止；不借本片宣称实际中段续关已验证。其他mode沿用各自guide和gate。
- 实际无参正式首页→单人→闯关教程→Mode20，原基线05420222正常进入原选人，但可见guide断言RED（line57，EXIT1）。修复后实际两个独立首关入口（原随机返回不替换/不固定，只旁观`initSingle`）：原D浏览露琪亚义骸/真实J拒，48目录/无mission/抽0/无loading；确认合法主角进入原34援助目录，原D浏览织姬/真实J拒，仍抽0；之后真实确认魂才各原一次抽。实际一护＋魂 `.23412168120901344`→鸣人、佐井、木叶，原完整池 `[naruto,sakura,sasuke]`；实际鸣人＋魂 `.7444221620684051`→内虚一护、织姬、剑场，原完整池 `[uryuu,chad,ichigo_zero]`。二者真实index0/COM1/score0；两路EXIT0，未打整关。
- 实机命令：`BVN_ARCADE_ADMISSION_HERO=ichigo|naruto node play/html5/tests/stock-default-arcade-admission.browser.mjs`（无参本地预览/真实Chromium）。实际RED日志SHA256 `686f5504cf9f52b6c245315ab5db0940531fdeb92ace4be267d6a0d80d22c225`；Ichigo GREEN `b43f641e28b88993e3eef7f2291e719b539309a061668f2ad34019c1f0150586`；Naruto GREEN `9e73a380665135e90d839db15a3360d8c13b48043128a3880af9c2754e50c88c`；相关Node40/40（原角色/援助/随机/地图/小队/加载迁移/Arcade mission）。库存重建/check `55a19f3515f9b4ae130b7aaa616a47284108787780d4efcdb94eb4132789b810`，原素材不变。此片只验正常选择准入范围与原抽取，08a两阵营全自然路径、鸣人中间/高级关、真实中败继续与终局仍需逐项完成。
- 云电脑在完成净提交 `57dabb59` /tree `c3c33a8e` 后重置：原两个GREEN与Node文件未完成私有上传，真实EXIT0工具回执及上述原SHA仍有，RED原日志已保存。以通过前已私有备份的原patch恢复后，完整净tree重新计算完全等于上述tree；仅增加此恢复说明，不重复已过实机、不伪造日志。
