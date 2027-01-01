# P0-07a：三人队伍选队、顺序与真实切换

**状态：** 已完成（A/B 四项按已签代表范围真实验收，活弹结算、独立时钟、原 owner 回气与新成员隔离均已通过）

**认领方：** 原 Dot（独立云端协作者；2027-01-02 A/B 完成并释放）

**依赖：** P0-04b、P0-03c、P0-06b

**要交付：** 双方合法三人一援助、选择顺序并真正进行队伍下一位交接和原版状态继承。

**原版/现有证据：** TEAM-1 部分、CAT-F。

## 验收

- [x] 双方3个合法原ID、一援助、资源队列和进入顺序；同队去重/跨队允许、无效选择或缺件退回。
- [x] 真实 P1、P2 首位战斗后败者下场后继主动接管，HP/气/援助/时钟继承符合原规则；未换人不伪造新角色。
- [x] 独立成员身份、同角色跨队缓存与声音不串；禁止借单人两胜制或诊断入口代替。
- [x] 从 [P0-02b](05-p0-02b-projectile.md) 延后的真实带活弹换人（用户 2027-01-01 19:45 批准）：在正常 TEAM 入口用真实输入、原签投射体和真实回合结算触发换人，验证旧弹是否按原版自然续存/消失、独立时钟、旧 owner 命中回气归属与新角色受击隔离，旧回合资源不得错误串到新成员。覆盖有弹/无弹两种边界和真实正反例，不把当前 `projectile-settlement-boundary` 的静态拒绝当成该真实集成已经实现，也不得无原证一律删除合法脱体弹。原 GameCtrl.nextFighter 只删旧Fighter，Bullet原owner/HitVO独立；B 已实际验证旧普通箭依自身时钟自然退场、非直接清空。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与实证

- 基线 `d3a7eef5`，04b/03c/06b 依赖均已完成发布。先复用真实正式 Mode12 原签队列、换人和CPU接管证据，核实实际双方队员身份/继承、无效和缺件拒绝、同角色跨队，再针对02b延期带活弹分片以原 Bullet/Fighter owner 生命周期实际红绿及音画验收。不扩大到07b完整队伍对局或08b闯关。原Dot只认领本票，不抢05b，其他执行方按实际未认领状态接续。

### A：前三项已签正式代表证据复审（不重复跑已充分验收的场景）

- 选队、顺序及签名契约：历史 TEAM-1 `25711bdc`／`d2f28c13`／`d55c9a5c`／`69cb1a63` 真实同队重复拒绝、跨队一护独立缓存、10加载任务/8头像、早晚原顺序以及缺件/错误交接拒绝、真实返回。04b `f965f09d`／`29f3fe69` 确证有限代表真实三独立ID、六槽独立签资源、确认前显示仅预载/真正可战、实际无效资源拒绝及重新选择恢复；原目录保留，不以未签组合冒造战斗。原 `stock-team-loading.mjs` 同一 handoff 内明确拒绝重复实例、复制签名、错误席位。已有 `BVN_TEAM_ORDER=early|late`、`BVN_TEAM_BATTLE=representative-roster` 等无参数默认入口场景及历史故障报告，未重复跑所有缺件变体。
- 双方真首位及败者替换：历史 `2731e47b` 的 `BVN_TEAM_BATTLE=ko|timeout` 实际回合；`2d4bcd57` 的 `series-ko`、`c23fb678` 的 `p1-series-ko-second|p1-series-ko-last` 实际成员顺序、胜负而非替换标签；`8868eca9` 的 `p1-series` 同漫画原气101/202/239及异漫画0；`0b2309f6` 真实 DRAW 双替换；胜者原 HP 回复、相同视频时钟/画布以及旧 actor 消失。新06b `12198e41` (`player-naruto-ko`, `BVN_TEAM_CPU_REBUILD=1`) 真败者CPU一护移除，新鸣人500HP/0Qi及独立控制器后真首击20；`4b7d2c62` (`player-naruto-loss`, `BVN_TEAM_CPU_PRESERVE=1`) 真P1败后新成员、保持原存活P2 CPU追击时钟并重绑目标，真实20伤。原 `GameCtrl.as:666–731`、`GameState.as:195–218` 与 `GameCtrl.as:365–378` 是真实源继承规则；既有03b `fe45f764` 的 `kon-ko-swap` early/late 对真实召唤/KO切换、独立原音画清理与保留胜者FZ/buff有证，明确该03b CPU是其已签回放条件而非本票自然CPU断言。
- 独立成员身份及音画：历史 `d60f624c` 的 `open-naruto-mirror-body` 实际双#737运动/真实受击，`41815836`／`12198e41` 同一局一护下场后新P2鸣人与原保留P1鸣人分别 seat/cache/动作/真实互击、各自原效音，`9b4842a0` 的 `player-naruto-loss-lee-reversal` 旧P1鸣人退场后另一队新鸣人500HP/0Qi、独立身份及双向真实20。`994ac999` 的真实五回合和两种终局证明不是单人两胜替代；原 host `allowP2:false`、真实物理P2键不被当作CPU指令，签名资源按席/成员身份独立缓存，真正同角色不同成员不能复用另一席的动作/体态/音画。原音/身份证据仅在已签原代表范围成立，不外推任意角色组合。
- 当前 `f0d1989b` 独立规格审查以上历史实证、原源码及运行时规则，未发现前三项已签代表范围内的新增P0/P1阻断；当前 `node --test play/html5/tests/stock-team-{selection,round-rules,active-gauge-hud,base-pair,retained-cpu-pursuit}.test.mjs play/html5/tests/local-duel-input.test.mjs` 40/40。不因历史词句勾旧279原票或全队全部组合；最后 DRAW/全队结算重开另07b，带活弹、旧 owner 回气及新成员隔离仍是本票第四项必须实际实现和验证；无活弹的已验场景不替代带弹，整票继续认领。


### B：真实有弹与无弹 TIME OVER 换人（已验）

- 原 AS3：`GameCtrl.as:484–505,508–527,605–619,666–725` 先保存败者Qi/胜负，动作禁用但继续真世界；`GameEndCtrl.as:30–44` 与 `BaseGameSprite.as:507–511` 锁HP，不取消弹体命中；`Bullet.as:415–439` 旧owner回气power×0.1、`FighterMain.as:434–447` 被命中方×0.08；`GameState.as:195–222` 只重置当前两人，Bullet不随旧Fighter替换直接销毁。原雨龙#387 F149 普通箭#72（签名源 SHA256 `1224472145049519f8ac333304a8189fc440eb53ef2c78b5cc142dd1e4c2db2e`）原hold18、速度-15/2、F1–3飞行，命中F5–8、F9自然回收，Type4 hitVO k1=20、hitx4、hurt500，原#690 ADD 与 snd_hit2 #3。
- 真实RED：正式默认入口 OPTION LIFE50% / TIME30、TEAM CPU实际冷起LV6、一护/露琪亚/恋次 vs 雨龙/佐助/鸣人、无RNG/HP/时钟/弹体注入，仅真实P1键盘。两次原F131/132真40，一护500／雨龙420，末秒divider28原F149实际发箭；零时旧箭flight hold12 F1、HP50、hitTimes1，随后真实卡 `projectile-settlement-boundary`（日志 SHA256 `e6a5d60fc87cee3ad0c02b7fbede0b286c2f934a6fe3e26bd29aff7cf1e31b80`）；源专项RED旧箭碰撞会误扣500→480。
- 修复：复用同一 `stepLocalDuel` clock/输入锁与 #72 原飞行/采样/受击核，在已签普通一护#642、雨龙#387、下一成员佐助的真实TIME OVER回执下继续旧箭；零回调也推进，冻结遵循原world停止，原结果和败者气快照保持不可变；不开放新出招或新生箭，不触动无弹既有路径，不将旧箭转交新成员。
- 实机GREEN（最终代码、EXIT0）：与RED相同正式入口，真实末秒发箭；zero之前hold12/F1、x298.1，zero回调原箭x290.6/hold11/F2，五个flight有效世界、tick2386真F149/k1 Type4接触，旧目标HP500→500（hpLost0）且Qi13.6→15.2、雨龙HP420不变且Qi6.4→8.4。旧箭F5–8真实八个hit世界回调后自然清除；#72画14、原#690 ADD实际画23、真实22050Hz单声道16128采样原声1次。raw仍雨龙6.4、胜负及HP不变；下一轮真实退p2_uryuu、保留p1_ichigo身份/15.2Qi、新p2_sasuke HP500/Qi0/CPU追击0、时钟30，旧箭及资源无串。随后真实P1键盘F131 k1=40，新佐助500→460、Qi0→3.2，Type1实际画2次、原8064/23040/7423 PCM，无旧箭命中。真实退标题和资源释放通过。结果日志 SHA256 `0a766e4c2b2423f64ba334e303cd674d8bf9bd08a534a05809158a6848cd5271`；截图 `9cff9e152ae6a590f603c856f9088f3ac7c3c22a9eabf48f0b7dabf2da3e13a2`。
- 实机无弹反例（最终代码、EXIT0）：同真实入口、500/420、末拍无活弹，结算无旧箭画/原命中效果/旧箭音、双方Qi13.6/6.4不多记；正常换佐助500/0，真实后续F132 k1=40、500→460、Qi3.2，原Type1画和PCM、真实退出资源释放。日志 SHA256 `0b3e0827fab31df966f3cbb1ac7456320bdc4311e8cbcb11f006fa18ed000578`；截图 `4b503a9c6e43601dd2f48ca17eea491f4bac445e46d9a739dc871e3a3c8c1b3f`。额外真实zero恰当拍命中样本原500→500、6.4→8.4/13.6→15.2，初始夹具仅因zero后已非flight而停止，保留为当拍实证而非另一次完整换人。
- 专项Node 5/5（真实签名旧箭、正负、移除/锁HP/气、实际共享TIME OVER clock/同回执、零回调、普通未锁定反例、拒绝复制回执/其他mode/旧不合规箭）；相关47/47及原时钟邻接16/16，当前签名库存检查通过。独立规格及代码审查均无阻断；结算牌/winner计时的任意冻结全时间线、不同阵容/箭种/恋次S+U、零时新生箭及其他未知跨轮活弹长期存续未验；保留其拒绝边界，不把此代表路径称全角色全弹。07b正式整队胜负/重开、08a/b完整闯关闭环仍另验。
- 复验：`node --test play/html5/tests/stock-team-uryuu-settlement.test.mjs`；以原签本地资源、正常 Chromium 与静态本地服务，设置 `BVN_TEAM_BATTLE=open-cpu-uryuu BVN_TEAM_ARROW_SWAP=live|no-arrow BVN_TEAM_ARROW_SWAP_REPORT=<路径> BVN_PREVIEW_URL=<loopback> CHROMIUM_PATH=<实际路径> node play/html5/tests/stock-team-selection.browser.mjs` 分两场串行。自然CPU末秒可能未恰有活弹，此次须记INCONCLUSIVE而非通过；原资源外取及伪造均禁止。
