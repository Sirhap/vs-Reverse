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

### 分片：鸣人真实首胜中间结果、原一次第二关抽取与未签加载边界（已验，第二关不可战）

- 原 `WinnerState.as:52–68、83–104、173–269`：单人展示实际所选P1的win face、按winnerId随机原台词（|换行），先停前场BGM播放win、6500ms后winloop；原F92完整画面后才启用CONTINUE/MORE/TITLE及MENU，确认推进后 `StateCtrl.transIn` F26完成才 messionComplete、原下一关抽取/积分+5000×keyMode(.8)=4000。用户授权ZIP校验SHA256 `ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14`，原 `assets/config/fighter.xml` SHA `b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624` 内普通鸣人3句与明确 `assets/face/naruto_w.png`；300×250原face 14809字节 SHA `0e39147fc3b512ae2d0ac9d1937d49f6bcfc8954edf9e9b6dfd2723b1cc4e69c`，原ZIP通用win/winloop字节已逐一与现有项目音文件比对完全相同，本片不复制、不加或外取其它音。原独立#41边框未恢复，因此主动标注项目自有UI，不冒称原画面；原表现保留P1。
- 新 `stock-arcade-naruto-winner-media.mjs` 仅负责已签普通鸣人媒体，项目自有布局，独立Chromium RED缺模块→GREEN原face全部75000像素与原PNG逐像素零差异，F91拒按钮/F92可用，三原台词、score、hover/down不同绘制，复制pack、篡改manifest/face/win/winloop、abort及dispose皆拒。原通用音真实PCM 16000Hz/双声道/107712及459072采样非静音；日志SHA `132481e6551f26bc2896568b16b4ae7b5b7f4dd831f70c3a794dee85c25af90f`，图片SHA `74e64bd729c612e61794881148c70a454c83225080708e2d851ce87696f6e4db`。实际完整流程共用已有Winner host、一次原receipt、F92/F26时钟和原Title确认；选中普通鸣人首关仅能使用此媒体。独立 oppositeWinner 凭据与一护森林advanced凭据分离；不能借旧加载器代换玩家/对手或编造战斗六签。
- 实际正常无参首页触控/实体键盘专项设定50%/60秒/COM1，受控原首关合法抽样.1与CPU源样本.95（非自然无控制整条闯关），鸣人/魂 vs 石田/织姬真实剑场两轮普通J/U物理击倒，无HP/位置/时钟/结果注入，实际F26 `winner=1,completedRound=2,p1Wins=2,p2Wins=0,cause=ko`、score32800。旧05420222实际同一比赛结果正确但停`naruto-winner-asset-boundary`，专项RED EXIT1，日志SHA `38b64d6457ac1c0ebe08627e4ec603fae5ae937572f8e07d70d8e9d692b08a34`。新正式准入d12bf47后同样签名实战GREEN EXIT0：真实Winner F1原鸣人立绘/台词/score32800、原win PCM，F92前真实触控与键盘不能推进，F92后真实TITLE对话框NO维持胜利画面，CONTINUE真触控进入原F26过场后才恰一次原第二关抽；池仍[ichigo,rukia,renji]，真实抽中一护/魂、现世地图，累计score36800，原四加载面板[naruto,kon,ichigo,kon]、0/6、明确`opposite-stage-resource-unavailable`，稳定1秒无重复抽/加分、不假造实际加载或新回合。日志SHA `804cb577ffe105abbf2b0bbd8f42e6f9af0e58e58aa3feeae301bd1c214c93a0`，实际Winner截图SHA `7218e66833cb909eee9aedd4adc40360f2e6c56cd8b31cd5f8106aad995587b2`（私有原证保留）。原普通一护Winner流程Node实TIME WIN、F92/F26、三原下一关及末页拒首关/复制签、鸣人伪receipt/公开构造的原三R2抽不可授旧/新owner，共4/4。未完成原第二关实战资源消费/同一GameCtrl跨关时钟、两阵营自然八关、原中段续放和剩余积分规则；本片不关闭08a。
- 扩展第二次专项GREEN EXIT0，只为新增MORE/真实延迟音/不同原候选/可退出验收：相同受控原R1 .1与CPU .95，真实32800及2:0 KO；独立真实原R2抽.5→露琪亚义骸/魂、现世，累计36800，0/6和原四面板[naruto,kon,rukia,kon]，原MORE实体触控只发既有宿主事件/计数1、不触发抽取；TITLE真实NO、原win 107712非循环、原winloop 459072循环，实测两次音开始相差精确6500ms；CONTINUE源过场后只一次R2抽（合计2、score不重复加）；实际可见限制“当前加载器尚未接入。已加载0/6，未替换角色”，静止源F1加载美术不代表资源回执；实体返回标题→新独立Title generation2、旧按钮消失、draw仍2、无pageerror。整场日志SHA `05d2ee176b0d2e0878c19142144c2409ec153c0bf54405eb870439a8b7972c10`，实际Winner图仍SHA `7218e66833cb909eee9aedd4adc40360f2e6c56cd8b31cd5f8106aad995587b2`、明确R2界面图SHA `31d229d534d2085a4b812b994a80dc208330f673e55b0d0997ae22bc91d4dbea`，完整私有原证已保留。实机命令：`BVN_BLEACH_GROUND=ground-u-series BVN_BLEACH_RIVAL=uryuu BVN_BLEACH_WINNER_NEXT=1 BVN_BLEACH_SECOND_DRAW=.5 node play/html5/tests/stock-default-arcade-bleach-first.browser.mjs`（前一实际R2 .1、同签静态URL、Chromium/Playwright）。库存4337→4340，仅新增两项签原素材/manifest及一运行模块，旧库存顺序和原素材字节完全不变，重建/check release `1f53b1948fa91ca1d4445923221f7e8c9484c2761a8ba03b202f6468a800d556`。两次均受控合法池/CPU样本专项，不宣称自然整条两阵营或可战第二关。

### 分片：木叶村 CPU 普通鸣人招3原动作、双段实际伤害与恢复（代表实机已验；J2另保留）

- 真实源阻塞：旧无参Mode20 原随机鸣人/佐井、P1一护/魂、真实OPTION 50%/30秒/COM1。J2专项的第一次原随机抽中小樱，未进入目标样本；第二次自然抽中鸣人，tick582 F132 J1真20→480，F136–139的四次连段原阈1/10均未通过，tick612 自然招3阈.1/10 roll .009680286775796909 真通过却停`zhao3`（JSON SHA `65ef6c2daa0f1f46e9cdbd07de9a38bf9a60be5ef3d43ecc22efeec297a19a8c`，原无参日志 SHA `ca1d3c0a0778e1ed0aa1f04389bd0f4c7235efb1254d56ba92cf73ecd3873ac9`，实机图 `ac041e35fecbe27645e6cce815abc4e565ce48364b9cec6a5d0b78a6cefe3cf5`）。最新源码针对该值RED：旧仍reason zhao3，真实木叶Mode20动作start拒；修复后原阈值、冷/错mission/map/主动状态/早优先技能/受害者不可击和低HP边界通过，原Level1 dash/高等级阈值不回归。原 FighterMcCtrler.as 769–836 顺序为assist/catches、supers、skill2/skill1/zhao3/zhao2、attack、zhao1，FighterAILogic.as 原阈和 targetCanBeHit；未用一个新动作代换竞争失败。
- 真原签 #737 `assets/naruto-zhao3/manifest.json` SHA `4e362b821bd62bbf5b9fdd4cb5b436bd484b9d27d9e667142ebb14546ba21378`，F490–510、F491 +5Qi/钢体、F496解除钢体/原(-19.2)垂直速度、原帧F496–498 zh3 30/type1、F504–505 zh32 60/type3，原声F494/#84、F495/#58、F503/#84、F505/#115。正式原签Mode20木叶首关、真mission/map/1倍率、双方对应资源加载、低气/可击暖地面、同向/墙边/低HP及未接其他动作原拒件；复用原Mode22动作/物理/受击/钢体/原hitstop/effects模块并透传真地图，招3致死和反击墙边/致死不冒称真实KO，保留实际边界。独立真实签包/源clock测试明示为组件：真实两段原HitVO 30+60，P1 500→410、P2 Qi20.3/P1 7.2、四原动作cue ID84/58/84/115及两席恢复、跨mode/错stage/致死拒绝；不作为浏览器证明。
- 两片独立自然样本曾互阻：上述招3阻塞；单独招3候选实际代表原池测试（仅一次合法initSingle抽.1→鸣人，立即restore且后续AI完全自然），tick628 P2 F138/P1 F783，原J2阈1 roll .09863848144257392 真获选，停仍未接J2，JSON SHA `9cd735f41b3cf320a15b5ff41ee21d86be95dc1116c46c89796b046ac684bd49`、日志 SHA `5decfe74c20f5c38ecd7cfb1604e5543ddaa5c5d2797ec39d6ad5b44e8aead3e`。为突破两个互挡，独立联合候选 `ce8d2a8c6b0e454d2b4fd07654ce081914402917` 的两个源消费者合并相关Node68/68，实际同一正常无参Mode20仅专项合法原池 Naruto 选择一次（.1，原完整[naruto,sakura,sasuke]，实际调用数1、立即restore=true；未改变原阵容、援助、地图、HP、时钟、结果，后续CPU自然、P1实际走位/无P2输入）。原OPTION 50%/30秒/COM1、六签真实加载，实际同一连续源对局。
- **联合树实际正向招3完整验收**：自然tick556原阈.1/10 roll .006487214435833 真获选，tick557 F490真入，F496/tick568 zh3真30（P1 500→470、P1 Qi2.4/P2 Qi10.1，源freeze计数3）；F504/tick586 zh32真60（470→410、P1 Qi7.2/P2 Qi20.3，源freeze计数24），源F69在空、F74–78落地并于tick699双输送原F1/idle恢复；实际原57×502鸣人atlas draw68、101×649一护受击draw50、#519原接触draw19、#651原重击draw33；原#84 8064@22050双声道×2、#115 8261@22050 mono、受击voice #2 11635@22050 mono、F496真实#27 hit PCM7423@22050 mono、F504真实#9重击PCM8064@11025 mono，AudioContext运行；无pageerror/外链或P2 input。联合树的招3专项proof=true。同场第二次自然tick709 roll .003578846948885883 再次获选，同样F496/tick721、F504/tick739实伤30+60（410→320）及两套原效果/PCM；但tick776实际 P2 x47.575/y458.95 F1仍inAir，P1 x7.625/y501.55 F790/22，明确停`actor-state`，未称该次双方最终恢复或完场。此为新真实平台/空中源动作边界，下一独立片再验，未做跳过。
- 实际联合命令 `node play/html5/tests/stock-default-arcade-naruto-combined.browser.mjs`（临时未发布联合树；原签静态无参URL及Chromium/Playwright，测试专用合法原任务选择一次而非自然全池验收）。整体专项报告PARTIAL/EXIT1，因为本次**J2未自然获选、未执行**，绝无J2实机通过；实际正向招3子证已完整通过。完整报告 SHA `fb15a08abe29436baf802a4eea3a84b00c7681f1f8a02268324be5ddeb4f5e8f`、原日志 SHA `b9e7abd4ef2109d7d9fe73c5acef5c552a3abe7a3552956b9e9323e97059bd48`、实际最后边界图 SHA `1a846c8bd6537558552fc75cecdeffb27f444c70fe37455796314e9c90304c76`，私有原证均保存。仅隔离已验招3生产片，`local-naruto-zhao3`、`stock-cpu-naruto-zhao3`、`stock-naruto-zhao3-contact`、`stock-naruto-zhao3-counter`、`stock-naruto-zhao3-victim` 五个源码与上述联合树逐字节完全相同；实际源优先/低级签名/可击判断、zhao3Grant和原host回调/音画/拒件相同，差异仅删除未发生J2的actor/loader/分支/媒体/测试，正确保留J2原边界。独立净候选不重复随机抽样、不谎称整树再实机，保留聚焦的 `stock-default-arcade-naruto-zhao3.browser.mjs` 可正常复验受控合法阵容与后续自然CPU；该隔离版本脚本未另跑。原正常J2源码组件已RED→GREEN，但本分片未推、未关闭J2，也不称两阵营完整路线；08a三项整票继续未勾。

### 分片：招3结束真实平台接触移交给普通步行（源回归已验；AI高度差待接）

- 上述同场第二次实机：tick775 P2 F510、x49.775/y454.5、inAir=true；tick776 已吸附原木叶第1层平台 `x=27.3..154.393505859375,y=458.95000000000005` 的 x47.575/y458.95，却发布 F1/grounded=true/inAir=true；同时P1保持实际 x7.625/y501.55 F790/state22/inAir=true。根因不在原平台几何：`stepStockJumpPhysics` 当次已经返回真实落地接触，`local-naruto-zhao3` 旧idle分支的新walk未携带该接触及物理字段，外层actor还保留旧inAir。原 `GameMainLogicCtrler.as:276–298` 先fix位置、`GameLogic.as:53–92` 实际floor hitTest及缓存、`BaseGameSprite.as:418–426` 落地gravity=4，之后才角色render/animate；`FighterMcCtrler.as:149–193` idle按真实着地决定落/站立，并归零主速度/阻尼。修复仅将本次原物理核的inAir、gravity、原FloorVO身份、底/侧接触、阻尼移交到新walk和actor，grounded按该回执推导，不硬清空中/改平台/跳过原fall。
- 原签#737真实资产、原签地图和同真实实机T709的x186.025/y570起始位置，在独立source组件回放中执行完整招3；不补写RNG、不模拟完整浏览器对手推挤/伤害。新测试在旧d03f6ff4复现相同F1 stale inAir=true，8/9 RED（日志SHA256 `cf5b418a0de90d5b49176814937c3d0dee8c7bc4448eb02ac30cf9888b8232fc`）；修复后两条原平台/主地面路径9/9 GREEN（`8fd0f55d0dc8e9d47403ead3f61bd06f73809f9232140078fe3ce423f73d86aa`），真实站立/速度零/阻尼零/重力4、保留同一FloorVO给下一普通world callback、jumpTimes2、原动作声音cue四ID84/58/84/115每次。组件仅mock bitmap/PCM解码，真实原manifest与媒体字节仍执行SHA签验；并非新实机音画。相关旧Mode22招3/原受击和钢体/CPU/基础移动/边缘落地 Node90/90（`ca03fc497d673caf528638428ff1328f3aefae8b13f127b04fdfb020a2b2308a`）。实际云重置后恢复原私有patch，代码/测试树精确一致，不重复随机实机。
- 本片不因随机重抽重复已证招3，也未重新跑浏览器；仅是真实历史RED与独立源码回归。T776 真正的P1飞伤＋P2平台高度差并非已支持站姿攻击；下一片必须按原FighterAI的飞伤不允许抓取、真body和可击性、实际高度差/原floor/drop/jump及动作许可分别处理，不把飞伤或空中当普通地面、不可直接消除世界状态。此前J2未实机、两阵营完整路线及整票三项均仍未关闭。
