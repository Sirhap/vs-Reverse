# P0-06b：电脑招式/技能/援助与难度

**状态：** 已完成（A–H 与协作分片：有限代表范围三项验收、跨场景真实决策/完整Mode22、原难度与换人接管通过；规范/规格审查问题已修复并发布）

**认领方：** 原 Dot（独立云端协作者，2027-01-02 00:47 UTC+08:00；本票已验收，释放认领）

**依赖：** P0-06a、P0-03a、P0-03b、P0-03c、P0-04a

**要交付：** CPU 会合法使用代表招式、技能及援助，判断攻击、反制、难度与场景阶段，无脚本假胜负。

**原版/现有证据：** CPU-2（部分）、CPU-1，原 ARC 关卡模型；不以有限一招闭旧票。

## 验收

- [x] 真实决策触发近战、远程、地空/防御、技能和援助，有资源允许/不足及原版难度差异。
- [x] 模式本来不采用某档设置时证明正确负例；闯关应用实际难度门限，回合/换人正确接管。
- [x] 已支持阵容跨角色/场景至少一完整 AI 战斗；不能只让 CPU 固定出单一攻击。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。


## 认领与实证

- 原 Dot 于 2027-01-02 00:47 UTC+08:00 从 `31ac81dc` 认领本票。06a、03a、03b、03c、04a 均已验收发布；04b 由 Dot-03a 独立认领，不改其选择或加载契约。先核 CPU-1/2 原规则、已签代表阵容与默认 Mode20/22 实际 CPU 决策入口，复现并分片验收近远、地空、防守、技能、援助、资源与难度/生命周期；不关闭旧票。

### A：默认 Mode22 真实普通接触气量与高气中立合法续打

原版 FighterMain.as 410–447：普通攻击者 power×0.17（上限15，必杀0），受击者 power×0.08（上限20）；FighterAILogic.as 99–106、344–392、433–471：先攻击/技能再更新必杀，气门只增加合法必杀候选，不关闭走/J。#737 AImain 原 bsmian/sbsmian/cbsmian 几何复用现有签名，原 HitVO/BreakAct 对中立 Level6 门为 2/0/2，100/100/300，走姿无 cbs 授，选择前按原次序抽样，0门仍抽；已选中未接入的真实特殊仍显式 boundary，绝不替代假普通攻击。

- 真实红：无参首页 Mode22 现世/普通一护对鸣人、双1000、物理 D、CPU自然决策；F132 k1 实扣20（1000→980）而双方气0→0。另一次真实两次普通J后HP960、CPU气仍0，原因 stagedKon 的 assistGaugeOnly 遮断合法战斗气量。修复复用现有普通结算，仅把正式 CPU 战斗按原规则打开 trackQi，HUD配置不再充当结算门。
- 源级红绿：固定 .95 原决策组件 RNG（非真实随机），合法世界推进且不写HP/Qi，30次真J在 tick836 气98.6→102、P1 HP400；旧77次中立回调无新决策/接触，绿 tick868 原普通J，F132 @876 真扣20到380。99.99/100/299.99/300、原必杀优先级及严格 .2、合法/越界、伪造角色、旧佐助与原同向追击组件等相关 19/19。
- 真实绿：同默认入口真实普通首击 @574 F132，双方气0→1.6/3.4，HP1000→980（隔离唯一接触）。另一独立真实无种子随机首轮，物理 A/D、无状态/气量注入，30次实际J于 tick1364 气98.6→102、HP400；tick1396 真实 Level6 bs roll .32647 未过2/10、sbs roll .54692 未过0/10（均真实范围内），保留普通J，F132 @1404 扣20至380，真实 Canvas 命中特效首格 1,1,37,30，匹配原 #58 8064@44100 和 #3 16128@22050 单声道实际运行音频启动。此为原签规格匹配的实际画声，不声称 PCM 逐样本身份或实际声压。回放日志 SHA256 `aee5899b849f4d73c91c419e218667377d8a974c97d9d422bf8a88755032a042`，截图 `d3d7d464212f7b2c70d9ba0e9d1c62f5abcea8f06032929ed3d5ba2cba553941`；早期无自然跨门的两次浏览器尝试为未验，非高气红证。默认真实两轮 0:2、P1实际移动、CPU真命中、返回空选人、没有P2人控独立回归 EXIT0。
- 复验：`node --test tests/stock-cpu-earned-qi-neutral.test.mjs tests/stock-cpu-naruto-high-qi.test.mjs tests/stock-level6-neutral.test.mjs tests/stock-sasuke-level6-high-qi.test.mjs tests/stock-cpu-same-facing-pursuit.test.mjs tests/stock-cpu-opening-trial.test.mjs`；本地 Chromium 与 `BVN_PREVIEW_URL` 指向无参根站，分别运行 `tests/stock-default-cpu-contact-qi.browser.mjs`、`tests/stock-default-cpu-earned-qi-neutral.browser.mjs`、`tests/stock-default-cpu-series.browser.mjs`。独立规格/规范审查通过、资源库存3153条签名未改，离线校验与 Python 1/1。原默认低气接触红与源高气红均已实复现。

范围仅已签普通 #737/#642 默认 Mode22 同主地面中立相向且无其他对手，走/J合法普通行为、实际选中未接入必杀仍边界，非已实现必杀、其他高气防守/地空组合或代表阵容正式跨模式整票。下片优先核实际 CPU 多类型技能/援助消费者、原难度/接管以及完整跨角色战斗；整票保持认领，旧279票不动。

### 难度分片：真实冷 Mode22 负例与 Mode20 首关门限对照

- 原 `MessionModel.as` 的 `AI_LEVEL` 初始6，`initMession` 读取 ConfigVO；`GameCtrl.addFighter` 读取任务实例而非直接设置。原 `reset` 不清难度。因此仅证**冷** Mode22：真实 OPTIONS 分别保存1、6后，物理/触控进入默认一护对鸣人，两场均在 tick522、距离263、真实 Level6 下 J 门限10/招3门限0.2，tick552 实际近战距离22/22.25。`stock-default-cpu-settings-level.browser.mjs` EXIT0；源规则/难度/任务回归 Node30/30。开始过 ARC 后转 VS 的任务实例残留不在冷负例范围。
- 真实无参 Mode20 同一原鸣人/茶渡/剑冢、六签载入，真实设置1与6。原 AI 产生的**拒绝**抽样以前在运行时证据仅当瞬步动作获选时保存，因此无法可靠验证低难度真实拒绝。红：新增首个合格样本检查实机失败；绿：仅从已有 `next.draws` 同样记录未获选的 dash draw，不改变原 RNG、动作优先级或世界。两场同 tick2、距离263、耐100，1档原门限0.5，roll=.5574406196（×10后不小于阈值）→walk；6档门限9，roll=.6711902071→dash。两场自然 AI，无脚本强制命令/气量/位置；仅选定同一原任务敌方池成员。`BVN_BLEACH_DIFFICULTY_ONLY=1 BVN_BLEACH_CPU_LEVEL=1|6 BVN_BLEACH_RIVAL=chad node play/html5/tests/stock-default-arcade-bleach-cpu-dash.browser.mjs` 真实双绿，相关17/17 Node及签名库存校验通过。
- 独立原正常入口6档实瞬步 @2，roll=.2375572481<.9，原F32→33→44→47，耐100→80，211.5位移，真实原残影/音17952@22050及实际普通J F165 @36伤20（1000→980）。低档等待必定成功瞬步的两次自然实机未通过：一次真实选择尚未接入的 `bleach-first-zhao3` @384，一次1000采样内无瞬步；不将其冒充真实低档瞬步成功或整场胜负。此片证实真实难度阈值差异及6档已获选瞬步/J消费；尚待完整 AI 技能和援助、实回合/换人与代表场战斗闭环，整票不关闭。

### B：默认 Mode22 近中距第一砍压力反制——鸣人招3

原 FighterAILogic.updateSkill/getSkillAI 对目标 actionState10 的 Level6 招3 阈值为2/10；FighterMcCtrler.renderFloorAction 先捕捉、skill2、skill1，再招3、招2、J、招1、防御、瞬步。此前默认正式入口没有启用旧诊断 pressureGuard，第一砍压力甚至不进入同一源决策；旧诊断中通过招3抽样仍仅报告 unsupported-decision。现在仅在已有签名 #737/#642、无额外活跃目标/援助/弹体、相向未触墙、低气且双方非终局血量、原第一砍F127–129和已存在第二砍F144–146压力窗复用原采样和签名招3消费者；按源先后排除前置技能/投技，未把旧诊断的每个防守行为开放，也不将尚未接入的竞争动作替代成普通J。普通第一砍压力只补此真实招3，旧默认防守拒绝保留且明示边界 defense。

- 源级红：在合法早期第一砍压力，招3通过.2门且无先行竞争动作，旧实现输出无招3。真实默认入口先尝试一轮，4100余次外墙轮询无压力招3；定位 preview 默认未传 pressureGuard，因而不能将诊断测试冒充真实。修复后 Node 测试按真实默认参数 guardTarget/narutoZhao3，早期帧、.2严格等号失败、较早skill2/catch、附加对方目标、低HP、F130晚按、单独防御抽样（边界拒）均有断言；相关 CPU/高气/墙位/暂停 29/29。
- 真实绿两场，默认首页 Mode22，真实 P1 A/D/J、无固定或替换 RNG、无P2人控：第一场 tick894 F129自然抽样 .0845093853<.2、tick895 鸣人原F490；一护F131真实钢体40原功实扣26（CPU920→894），鸣人F496与F504真实分别扣30/60（P1 960→930→870）。第二场16次早期压力采样，tick932确有竞争边界拒绝，tick1040 F129自然抽样 .1606604207<.2、tick1041 原F490进入；一护F131钢体CPU760→734，鸣人F496 960→930、F504 930→870。第二场真实 Canvas 57×502 原签动作图格 [1,1,35,47] 在实战窗口被 drawImage，原F494 8064@22050双声道与F495 8064@44100单声道均通过真实 WebAudio start 检查。未声称每次合法选择必然命中，也未检测实际声压。
- 复验：本地静态服务目录 play、CHROMIUM_PATH=/tmp/chromium、NODE_PATH=<Playwright依赖>、BVN_PREVIEW_URL=http://127.0.0.1:<端口>/html5/，执行 node play/html5/tests/stock-default-cpu-pressure-zhao3.browser.mjs（冷载本地临时提高标题450→2500、开战1100→4000的辅助轮询次数，不修改时钟/游戏状态；辅助文件还原不提交）。源级回归 node --test play/html5/tests/stock-cpu-{decision-boundaries,naruto-zhao3,same-facing-pursuit,wall-pursuit,earned-qi-neutral,naruto-high-qi}.test.mjs play/html5/tests/stock-default-cpu-pause-input.test.mjs，29/29；离线清单39c390f416b481bf252215888941b065a89670a7d5361d927774f6770fce9591。
- 本分片只证明第一砍合法真实压力反制及伤害、原图、声；第二砍新增分支尚未同样自然现场验收（独立旧原第二砍防守证据不等于此招3）。其余远程/空中/资源必杀、其他代表角色/模式与完整验收保持待验；本票不关闭。


### B：普通高气 CPU 遇真实暖守卫仍按独立援助气召唤

- 源 FighterAILogic.as 433–470/474–503/526–534：Level6 原中立非连段对 state20，#737 bs/sbs/cbs 破防/非破防门10/0/10、普通气100/100/300，援助 .5/10，与原普通气无关；FighterMcCtrler.as 748–798 实际先 renderAssist，再 surviving catch、SUPER/UP/I；独立 FZ>=100 才消费并发 ADD_ASSISTER。只扩已签 #642 F756 暖持 S 私有 guard grant、#737 普通主地面相向、真实同场权限且无额外对手。资源不足仍按原独立 FZ 拒绝；选中未接入必杀保留 `assist-followup:bisha` 或真实抓取边界，不伪装成任何其他招式。
- 真红：发布 A 后同一无参 Mode22、双1000、正常随机和物理 A/D 到真30次 J，tick1356 气98.6→102、HP400；物理 S，579个实际暖守卫候选回调（F756/相向/主地面），CPU没有采样援助、FZ100，原签守势高气整体拒绝；自然未召唤不是独立确定性随机失败，确定性源级旧3个回归均失败。
- 真绿：同一正式入口另场，实际30J于1364气102；F756守卫后@1448 Level6 .5阈、实际 roll .0199592114，原 bs=10/10实际选中，明确 `assist-followup:bisha`；紧接@1449真实 P2 我爱罗出生 FZ100→0，普通气102保持。@1476 F16电影冻结，@1520 F38恢复，显示战斗时间46及 FZ2.8 两端一致；F44 @1531 原子体分离，F7 @1541 Type5实际扣50（HP400→350、P2普通气102→109.5），F84 @1634根退场；@1702真实随机 .03337请求、FZ18.8，真实请求未再出生。原匹配规格 Canvas 62×1513/108×802 的35个不同切片，有 F16原画/实际子体，并实际播放 #10/#8/#27/#53/#6/#10 匹配声道样本规格；不宣称 PCM逐样本鉴定。报告 SHA256 `87a2399e2f2d8776da50501651f93377d9ade90eed2bbc0258a04258fa547a54`，截图 `ef1648a5515754aa9a4365bbdb1d46a24a4e00e2251069da35c4a2eeb5ef463e`；补强结果关联/显示时间断言由已实测报告独立复核通过。低气既有真实援助回归也独立 EXIT0：F7扣50，原子体/根退场，低FZ20拒绝，实际P1魂独立召唤。
- 源级新增3/3、同 A/佐助/旧同向/低气/开局试验合计22/22；FZ0/99.99/100、伪私有守卫、Mode21、额外对手、并行援助及原选择优先边界，Node 源级选择气门不冒充实机。Python库存1/1、3153签名资源未改变，独立双轴审查。运行 `node --test tests/stock-cpu-naruto-high-qi-guard.test.mjs tests/stock-cpu-naruto-high-qi.test.mjs tests/stock-cpu-earned-qi-neutral.test.mjs tests/stock-level6-neutral.test.mjs tests/stock-sasuke-level6-high-qi.test.mjs tests/stock-cpu-same-facing-pursuit.test.mjs tests/stock-cpu-opening-trial.test.mjs`，以及无参根站 `node tests/stock-default-cpu-high-qi-garra.browser.mjs` 和原 `tests/stock-default-cpu-garra.browser.mjs`。在最新远端另有难度与早期第一砍压力招3改动，已保留其源代码/实证，三方合并仅相邻分支；高气B实际现场不经过低气J压力分支，合并后相关原低气压力/高气/墙位/暂停源回归42/42。；高气合法已选中的必杀实际执行及更广跨角色/换人仍未验。


### C：木叶村 Mode20 首关已签小樱/佐助按实际难度入场及首决策

- 源任务 `stock-arcade-mission.mjs` authentic run 私有签名：comicType0、index0、Ichigo/Kon、敌方 Sai 木叶村原敌池 [naruto,sakura,sasuke]、合法 1–6 档及 attack/hp倍率1。旧实际候选 host 硬拒aiLevel!==1，sampler同样仅放开反阵营高档。现仅对真实原抽签的 #629/#548 与 #642、真木叶村资源私有收据、真实六签加载/同一任务档位放开 2–6；复用已验 `arcadeSourceDifficultyThreshold`，保留旧 Level1 表、旧森林/后关/其他角色高档未验路径拒绝；实际获选未接招式仍边界，不能代替真实决策。源级新红2/3失败，绿3/3、相关14/14，含全部六档源阈值、签名/伪任务/地图/角色/席位/等级/非首关拒绝，真实签名资源 Node 解码API模拟不冒充正式音画。
- 真红：无参正式首页实际 OPTION 保存 Level6 后物理选普通一护/魂，原任务自然抽小樱/Sai/木叶村，开场确实结束、`candidate-intro-boundary`/`playable=false`，未开始实战；原报告 SHA256 `b2c5e2a8a30c75830dd0e634ea0e2c8e44c84cc8cf01e34f5c1bc48f69da96db`。
- 真绿：独立无参真实 Level6 同原小樱任务、实际开战 `candidate-active`，只读源断点观测 wall2、距离263、耐100、真实 RNG：attack threshold10/roll .5998（范围仍原始约束）、dash threshold9/roll .89234489 通过、jump threshold0 拒绝；host同wall2真实 action=dash 后原小樱 F28/pose dash、耐100→80，实际场景/角色画面；已授权原地图循环音规格 661248@22050/2ch 真实运行AudioBufferSource start（不声称PCM逐样本或声压），截图肉眼核实。日志 SHA256 `31a9dfd8a2079be50a33ec497b195d67ca82da810c54265bd4aed1db6118184e`，图 `f2287c6a0a7882a231beb474673f530865b4646c7ad83f2520bd3dc4b6d15c9f`。当前新 Level1 的三次独立自然原抽签均得鸣人，按原结果退出记录未验，不改RNG、不重抽替换敌方，旧实机 Level1 历史/源测试保留；不能称同一新候选 Lv1 实机绿。补强声音断言按实际签名music id 匹配原帧数，语法校验、之前真实地图循环规格从日志核实，先前回放未记录music id，补强断言还待下一次同场新回放。
- 复验 `node --test tests/stock-arcade-village-difficulty.test.mjs tests/stock-arcade-candidate-ai.test.mjs tests/stock-arcade-difficulty-thresholds.test.mjs`，无参静态根站 `BVN_ARCADE_DIFFICULTY=1|6 node tests/stock-default-arcade-candidate-difficulty-natural.browser.mjs`；相关 Node14/14、库存3153不变、Python1/1、独立双轴审查。只验首条原高档决策实际消费，不声明整个关卡、所有等级/角色真机、后续招式、碰撞或终局已验。

06b仍保持认领，下一分片按已真实就绪路径核跨模式CPU技能/援助、难度继承、回合/换人及完整代表场战斗。P0 旧票和父项不自动勾选。

### 远程分片：普通鸣人原招1（U）源决策、独立子弹与真实三段

源 #737 AImain zh1mian 与已签 F401–425 / F402 +5气 / F406 原#296 / F408 原 #318 独立 Bullet；FighterAILogic.getSkillAI 对非破防普通目标 Level6 .2/10，FighterMcCtrler.renderFloorAction 先投、必杀、skill2/skill1/招3/招2、J，才招1。重复使用已有原图、音、几何、原子弹运动与击中次数控制；同源 15 水平速度（普通世界步速0.5，实际7.5），3次真实命中，30活动 hold，到次数归零进入原消散F10，原 Type1/20/受击300ms。原 Bullet.as hit 独立计算 owner power×.1（+2），被击者按 FighterMain power×.08（+1.6），不是普通拳 owner ×.17。子弹在 world 快照中独立签名所有权、移除与新回合重建，行动本身只由真实 AI 授予。只在实际签名普通一护/鸣人正式 Mode22 地面相向、原几何、血量及真实目标都合法时下发新招1，不能冒作任意角色；原有效中立高气必杀先采样，成功候选仍拒用假招1替代，目标真实可击的普通受击 state21 遵循原非破防默认门。已有自己子弹存活时不新开独立招1，不能把此分片说成原所有同时弹体/防守/空中/致死/墙边完整处理。

- 红：原相同签名中立及范围内通过招1却仅报 unsupported；源测试2例旧红→绿。正式冷载先发现 mode 未传给原鸣人 seat2，使用正式主机已有 narutoZhao3 加载限定并复验真实原manifest/PNG/WAV都加载；没有把无资源的空决策冒作通过。两次自然正式浏览器无招1获选未验，第二次4554记录、129抽样、124范围内，实际可击受击态tick736 gap54、低气23.8 roll .019932已过，中立高气tick4173/4205 gap162/102 roll .01756/.00931 已过但过严旧候选门拒绝；后按源受击态和合法高气候选顺序修正。源单测包含高气必杀先获选时必须拒，阈值严格 .02、早期 J/招2 优先，真实范围/冷体/额外活目标/自有子弹拒绝；相关CPU决策、压力反制、墙位、暂停、旧高气与新援助回归35/35。
- 真实绿第一场在恢复版 `dae5a7c0`：默认首页 Mode22 普通一护/鸣人、真实玩家控 A/D/J、自然 RNG、无P2人控。691个真实记录，21次招1抽样、19范围内；tick540 走姿目标距208，roll .0188341568；tick554 F408 原子弹F2，x621.25、left3、hold29。真实目标可击受击 state21 @592 gap221.45、roll .0048159835 又合法授；真实两次自然招1授予期间录得两笔伤害1000→980→960（未额外断言每笔属于哪一个子弹），真实F777–784普通受击、独立子弹移除及 owner 回站。实际原声#296 11291@22050/1和#27 7423@22050/1均真实running 各两次，原签512×198 actor cell [1,1,35,51] 与bullet cell [148,1,33,16]真实 Canvas drawImage，共298次。F402+5、真子弹 owner+2及victim+1.6逐次用实际前后帧验。
- 最终 net `25a066a8`（在正式 master `333616be` 上，保留既有高气援助、村庄首关/05a）：同默认首页真实输入再验，755条记录、59次招1抽样、57范围内；tick604 P1真实中立、距离57，CPU低气0自然roll .0166556405<.02；F408 @618 子弹F2，x497.25、left3、hold29。**同一**原独立子弹三次真实命中，子帧3/7/5，HP1000→980→960→940；实际 left2、7.5的独立世界位移、owner 正在之后其他原帧时命中、最终子弹列表清空、原F426回站及受击时钟均验。实际原#296启动1次、原#27启动3次（均running），源actor/bullet特定图格匹配并累计165次真实画布绘制；实际原Type1 #519效果、源F402 +5、每笔 owner +2、victim +1.6逐帧实测。无状态/血气注入、无P2手控。原清理入口额外以明确 per-lane shot ownership、归局状态与独立FX清除防残留，未把所有中途打断或交叉同时弹体/致死/防御组合说成已实机验收。
- 复验：`node --test play/html5/tests/stock-cpu-{decision-boundaries,naruto-zhao3,same-facing-pursuit,wall-pursuit,earned-qi-neutral,naruto-high-qi,naruto-high-qi-guard,naruto-ground-u}.test.mjs play/html5/tests/stock-default-cpu-pause-input.test.mjs`。本地静态服务 `python3 -m http.server <port> --directory play`，`CHROMIUM_PATH=/tmp/chromium NODE_PATH=<Playwright依赖> BVN_PREVIEW_URL=http://127.0.0.1:<port>/html5/ node play/html5/tests/stock-default-cpu-naruto-ground-u.browser.mjs`，正式冷载辅助轮询上限仅本地临时提升（标题450→2500、开战1100→4000），不改世界时钟、源概率或状态；辅助文件原样恢复不提交。离线清单 d8fde5204448abd3ee48a0123520a7911503f4c52a68b3c84ebf0441dba3c9d8 已核。真实高气中立招1成功仍只有源规则验证，不等于自然高气招1实机。阶段成果不关闭06b或旧279票。

### D：木叶村 Mode20 原鸣人首关高档真实冲刺、回站

原 #737 F35 `dash(2.5)`、红影/尘、三必杀授权，F44 `dashStop`、F49 `idle`（鸣人全动作_1.as 106–124；FighterMcCtrler 204–224/1369–1387）。原速度8×2.5=20，地瞬步耗20，旧默认真实Mode20鸣人存在两处 aiLevel=1 门且首列 sampler 固定、获选 dash 只报边界。根入口与签名控制器双门仅扩真实任务私有收据（Ichigo/Kon 对 Naruto/Sai、木叶村、原真实六加载签名、地图同一对象、原角色/席位、实际2–6档），共享原源概率表，旧Level1/Mode22/Xianshi默认不变。醒目目标仅已签同主地面角色；真实阶段使用木叶村 stage resolver，不伪装 Mode22。F35–43 原有三必杀候选照抽，F34/F44不抽；已选未接招式仍显式停在真实边界，不假普通攻击替代。已签独立F49后的原耐力冷却恢复复用真实演员步进，未将地面主角其他形态或后关扩入。

- 源红3/3：原真实级别/普通dash决策、阶段运动/身份持有者失败；新源4/4，旧Lv1、原冲刺/Fx/红影/恢复相邻21/21，根额外相关23/23。模拟解码和固定组件抽样只供源级红绿，非实机音画。原旧实机四次独立原池抽签实际为佐助/小樱/佐助/佐助，均未抽到鸣人；如实未验，未将自然抽到其他角色冒成D浏览器红，不重抽替换同局，旧双门/源码和红例可复核。
- 真实绿：默认无参首页实际 OPTION Level6、真实首个原任务 Naruto/Sai/Muyecun、普通一护/魂，未改变 RNG、位置、血气或P2输入。第一决策@522 原距263、真实 attack10、dash9 roll .5086602206、jump0；@523 F34、精力100→80（cooldown24），@524 F35 原速度−20、无位移跳跃、红影/原尘#386；真实逐回调至@542 F44精力80、x637.1→457.1、y570、恢复可击和停止穿透；@552 F49实际回F1 x442.1、精力80、下一源决策 walk/同一演员。F35启动至F44的19回调各物理位移不超10；HUD/木叶村实画、109次实际匹配原54×203演员/110×538尘图绘制、#18 17952@22050单声道原规格实际启动一次。原声实际启动/匹配规格，不声称PCM逐样本或声压。日志SHA256 `27c6cb63ff97daf978082d87778998a1d8218fa08bc92c2a5e85095ca313e0db`，截图 `d93918a3dba5117fb656714894c995007a4354f0ea72b99ec0d83fb880b0f324`。真实原 Mode22 同旧冲刺也独立回归 EXIT0：F35/44/49、100→80、180位移、24冷却、恢复81.1、原红影/音。
- 最新协作者远程 U 修改与D在共享 host 有单一冲突，按原有顺序保留 `narutoU?.step → cpuDash?.step → regularActor`，仅真实 Mode20 本分支在普通P2后续步处理耐力恢复、保留远程独立投射物 hooks 与完整版记录；真实合并后同一默认 Mode22 远程 U 公有回放 EXIT0，tick4477源合法抽样 .012728<.02，@4491 F408子弹独立起始，实际两次20伤及真实匹配原声/图，多段与原清理保持其已发表全部实证；本次另测两击而非冒称三段。合并源34/34、Python1/1、3153签名素材保持、完整离线索引重建；双轴审查。
- 复验 `node --test tests/stock-arcade-naruto-difficulty.test.mjs tests/stock-arcade-level1-neutral.test.mjs tests/stock-arcade-difficulty-thresholds.test.mjs tests/stock-ground-dash-fx.test.mjs tests/stock-ground-dash-shadow.test.mjs tests/stock-training-ground-dash.test.mjs`，无参静态根站 `BVN_ARCADE_DIFFICULTY=6 node tests/stock-default-arcade-naruto-difficulty-natural.browser.mjs`，真实旧 `tests/stock-default-cpu-ground-dash.browser.mjs`、`tests/stock-default-cpu-naruto-ground-u.browser.mjs`。高档2–5及Level1新场、特殊技能/援助/回合继续尚未全真验；仅真实Lv6首冲刺整段及回归，不能宣称高难度整场、前后所有连续技能已完整实机。

06b继续：已实证A/B/C/D和协作者难度/真实压力招3/远程U分片；后续按真实源规则补CPU地空行为、跨角色正式完整场、任务难度继承及回合/换人接管，不重复已发表证据，不改变旧票。

### 全对局回归：远程招1发布后的两个正式场景

- 在实际 `bc1dc5ac` 运行时（远程招1正式发布后、新木叶难度提交前），本地无参首页真实选择普通一护/鸣人，`node play/html5/tests/stock-default-cpu-series.browser.mjs` EXIT0：P1实体D控制、试按P2实体方向键仍真CPU独占、真实P2命中、正常两个回合产生胜标0:2、第2回合终局后回到空双席原选人，不靠设置战果或时间。此测试只证明完整对局控制与胜负循环，不声称单场自然出齐新技能。
- 同基线另一实际角色普通佐助/鸣人，无参首页真实 OPTION 设置30秒、触控选人，`node play/html5/tests/stock-default-cpu-sasuke-time-result.browser.mjs` EXIT0：两个回合各由CPU真实扣20取得980/1000领先，真实P1走跳到平台避战，原计时归零、实际胜标0:1→0:2、P2原胜利帧1202和实声、空双席选人重建。未伪造HP或随机；允许原已支持的有限佐助路径，平台上其他未接入AI并不借此称完整。
- 两场使用同一个真实签名现世场景与普通 P2 鸣人；这些是跨P1角色的完整对局回归，并非说任意角色/地图/TEAM首发或换人均有完整AI。新木叶首关及其回合接管、空中与必杀实战仍按独立分片验证，P0-06b保持认领中。

### 空中分片：鸣人自然起跳后真实原跳砍（AIR J）

用户已上传原 ZIP 的 #737/SWF SHA256 73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad，与货架签名原空J pack 一致。原 F2 外层 (65536,0,0,65582,−13,−478)、#737 F1 AImain #10 内层(10,9)、#10 F2 下 #9/#8 marker 0..1319×0..810，tkanmian 矩阵(38908,0,0,106327,31,−502)，计算原局部 x1.4..40.55378723144531 / y−48.56730194091797..17.186880047852174；同一源 tzmian(50094,−38852,197783,255004,−214,474) 用于实采样后保留未接入空U边界。FighterAILogic.updateAttackAI 原 Level6 非连段普通目标阈值10，需当前对方身盒与 tkanmian 正面积相交且 CPU y 严格低于对方y（位置高于对方）。FighterMcCtrler.renderJumpAnimate 原起跳调用 setAirAllAct，renderAirAction 先 AIR J 再 AIR skill，再空必杀/跳跃/瞬步；原普通鸣人无空中必杀标签，不合成。FighterMain.airHitTimes=1；doAirAttack 消耗1次、清 jumpTimes，F85原空移，F87 #58，F89–92源Type2/tk/30/3X/+8Y/400ms，F96原idle→fall F69、touchFloor F74→F1。CPU只从真实 Move/Jump native状态、原 F59/F64/F69、同一真实缓存签名与一次尚未用的空攻许可进入，共用已有 Arcade 空J motion/落地，签名图、声；普通真实低气、无其他活跃目标/独立弹体与非墙终局，先证已落地的普通一护目标。空中对空中、空U、资源高气、格挡/致死/交易/墙边接触仍明确边界，不将未支持竞争动作替代普通拳。

- 红：前版 bc1dc5ac 对同一合法 F64 原跳攻空间，仅返回 waiting/idle，不提供 AIR J。正式无参实机首尝试 CPU 空J 后暴露受击方缺省 secondary vector，真实 camera 抛 p1.x must be finite；按原正Y运动/普通地面 actor 的未使用独立向量默认0、真实 fighter 地图/屏幕约束、gravity4、两通道阻尼修复；独立缺省数据原+8、15次普通受击动画到站、有限x/y及floor570测试。源级阈值、严格上下高度、正面积范围、AIR J优先于AIR skill、非本次地面目标、无源缓存/空攻已耗/错误模式均验证。
- 修复后最初正式实际绿：本地基线124c67ee，真实物理一护K/A/D、无种子或伪P2事件。707条记录，21次原空中决策、13次原几何范围、50条原 CPU native jump；tick606 CPU 真实F64 y516.75、P1 F1 y570、间距21，自然 roll .6258238567（10/10），tick607 原F85 y522.75；随后 F89 Type2 真实HP1000→970，真实F777...784普通受击。实际源空J图72×577的 F89 cell [1,193,70,95] 被绘制，24个真实动作图格 drawImage；源#58 PCM5286@44100/1及Type2 #662/#3 PCM16128@22050/1真实running，原F69/F74/F1回落恢复。这场早于最终 fighter 约束与精确Qi断言，保留为独立真实证。
- 最终 net 基于 1d499d46（已有两场完整CPU对局回选证据保留）。一次正式真实测试4554条记录/212原空中决策/598实际CPU跳跃，只有8次合法地面目标样本、无原攻击几何同满足，诚实未验；调整真实玩家再次起跳时间（CPU仍空中不立即重新跳），不写游戏状态、位置或概率。最终正式实际绿：733条记录、22次原空中决策、15次原范围、52条原CPU跳跃；tick632 CPU F64 y528.75、P1 F1 y570、x524.1/553.1、间距29、高差41.25，原范围true，自然roll .5969758708586019，tick633 CPU 原F85 y534.75，实际F89命中1000→970。实际 source Type2 #662效果、原#58 PCM5286@44100/1及原#3 PCM16128@22050/1运行态，原F89画格及24次实际原图Canvas调用均通过。hitVO原30功，实际 owner Qi+5.1 / victim Qi+2.4逐笔按真实前后帧断言。可观察同一原空J仅一次决策，F89原受击、自然F69落/F74触地/F1站立全部通过。原空攻余量与独立二跳边界不冒称所有派生，现未实证空对空、其他角色、空U或本分片所有复杂联动/致死。
- 复验：本地静态服务 python3 -m http.server <port> --directory play，CHROMIUM_PATH=/tmp/chromium NODE_PATH=<Playwright依赖> BVN_PREVIEW_URL=http://127.0.0.1:<port>/html5/ node play/html5/tests/stock-default-cpu-naruto-air-j.browser.mjs，标题/开战冷载只本地临时加辅助轮询上限450→2500、1100→4000，不改世界时钟，辅助文件复原不提交。相关 Node node --test play/html5/tests/stock-cpu-{decision-boundaries,naruto-zhao3,same-facing-pursuit,wall-pursuit,earned-qi-neutral,naruto-high-qi,naruto-high-qi-guard,naruto-ground-u,naruto-air-j}.test.mjs play/html5/tests/stock-default-cpu-pause-input.test.mjs play/html5/tests/stock-jump.test.mjs play/html5/tests/stock-jump-ledge-admission.test.mjs play/html5/tests/stock-arcade-naruto-j-chain.test.mjs play/html5/tests/stock-arcade-naruto-difficulty.test.mjs 88/88。旧 Arcade AIR motion仅抽离纯函数、原签名 owner 的入场和结果封装保持，不改帧/物理，原测试材料不新增或替换。离线库存02dabb06290d459bcbdb649e6ab277ae8d59e16f38138bc99e085c6fbda60ea1校验通过。本分片不关闭06b整票或旧279票。


### E：默认真实 Mode20 茶渡空J命中普通鸣人并落地恢复

- 原 `FighterMcCtrler.as:1728–1787,1862–1904` 的 tk 原件 #541 F86/87：70、type3、hitx3、hity+3、hurtTime800ms→27+1动画回调、hitGap4、.1/.5阻尼；普通 #737 F1033–1040。修复此前仅接受变身鸣人的受击入口；严格校验双方签名、实际原空中跳状态、原攻击/碰撞、非致死/非防御，不允许重复接触或伪造，不改一尾/四尾路径。保留原剩余二跳、空招权限直至真实落地。源级红2项失败，绿与相邻回归37/37；实际原六资源受控组件镜像双向 F86 各唯一70伤、原受击8帧/回空/落地，反例含伪造/致死/无重叠/重复，EXIT0。
- 正式入口未设置随机/HP/气量/AI：实际 OPTION Lv6、原鸣人/Kon 与随机原茶渡/Orihime、斩魂刀冢地图（jianchang），实体 K 及必要 A/D。tick34 真追跳阈值6、roll .166049，tick84 原 attackAIR 阈值10、roll .029315、真实在范围且 CPU 在目标上方，F86 @94 唯一 tk 命中，P1 HP1000→930、气0→5.6，P2气5→16.9、横向−3/纵向+3；原重击冻结发起24，原#651首格1,1,195,195实际绘出，原#9单声道8064@11025真实启动。茶渡F82 #56 8064@44100单声道、F83 #57 8261@22050双声道真实启动，画布221次相关绘制；F98→67 @118，普通鸣人原F1033–1040后于tick150地面F1，HP930。真实自然验收EXIT0、截图核验。原资源包音频规格匹配，不宣称逐采样外部声压。
- 真实回放 `9e31515e760b0646695333f146c3bdf03a9e3d1ca66239544b0668a161d737af`，截图 `62293305cf7740b951c54e7f6c519ff793edd7c1b6f7ad5812d3d9ba8961b495`，镜像组件 `56d6e83096ae4f2ffdbdc714492e9748d7b00dba1939d586a9a8cbb9ec73d200`。多次独立自然选到非茶渡、其它投技或地面接触为未验，不计作本缺陷自然红。第5次实际伤害/恢复已成功但测试误滤双声道；纠正观察器后第13次通过全部断言。实际普通受击限此已签非致死真空J；其余地空攻击、防御、击死、其它形态场景及任务难度继承仍不冒充通过。
- 复验：`node --test tests/stock-arcade-naruto-ordinary-air-hurt.test.mjs`、真实静态源 `NODE_PATH=<Playwright> CHROMIUM_PATH=<chromium> BVN_PREVIEW_URL=http://127.0.0.1:<port>/ node tests/stock-arcade-chad-ordinary-air-source.browser.mjs`、`node tests/stock-default-arcade-chad-ordinary-air-natural.browser.mjs`；后一项自然对手不匹配/不出招时报告未验。保留协作者跨P1两场完整Mode22及已发布鸣人CPU空J，尚不关闭06b。

### 回合接管分片：真实首轮援助后的下一轮原资源/CPU重新决策

原 GameState.as 195–218 的 resetFight 保留同一对 FighterMain，调用 GameLogic.resetFighterHP 后只复位场地位置、朝向、idle；原 GameLogic.as 338–354 重置 HP/HPMax/isAlive，不全清气量、体力或独立 fzqi（FighterMain.as 298–306、492–496 沿本人动画更新）。GameCtrl.as 365–385 创建下一轮 GameStartCtrl，原 start 控制未结束不得开放动作（512–548）。因此核实际新轮，不能把全部资源清零或单人二胜制当 TEAM 换人。

- 在远程已发布的 `92c836e2`，本地无参首页真实 OPTION 30秒、触控选择普通一护/鸣人、真实 S/A/D，没有写气量/HP、手动结算、P2 人控或固定 RNG。自然独立援助 tick775：原 .0327255236<.05，FZ100→0，真实我爱罗 F2；第一轮正常时间归零，tick2892 结算 HP297/1000、气60.8/134、耐100.8/100、FZ100/100、真实胜标累计1，CPU旧接触数28。tick2893 下一轮实际重置 HP1000/1000，气、耐、FZ完全保留；随后的155个封闭回调无 CPU动作键、旧决策、旧接触、可见援助或遗留弹体；CPU接触计数归零。tick3049新决策、tick3050原冲刺使CPU耐100→80，tick3093 真正新轮 CPU F132 原 k1 首击，HP1000→980，非上一场残留。全程 p2HumanInput=false、controlledTape=false，未出现页面错误。
- 复验 `CHROMIUM_PATH=/tmp/chromium NODE_PATH=<Playwright依赖> BVN_PREVIEW_URL=http://127.0.0.1:<port>/html5/ node play/html5/tests/stock-default-cpu-round-handoff.browser.mjs`（play 静态目录、本地 Chromium；正式冷载 helper 仅本地临时加等待上限，未写入项目）。该样本真实援助已退、两边 FZ 都自然恢复100，未实际召出晚 Kon，不能把这场当作耗尽 FZ 保留或活弹/活援助跨轮的真机证据。后续第二场补测启动前云机重置、未执行，明确待验。单人下一轮同两演员的回归也不替代 P0-07a 的真实 TEAM 换人或其旧弹自然续存/消失的原规则。

### CPU 普通鸣人必杀（高气原 AI 自然采样及真实完整非致死链）

- 原 `FighterAILogic.getBishaAI` 保持已签 Level6 中立普通必杀阈值2/10及100气、上必杀0、超级必杀条件/优先级、存续投技先行。新增仅原 #737/#642 正常主地面相向、warm 中立、无活援/独立投射体、足够气/血的普通必杀消费；防御、先获选超必杀/投技、低血、额外目标及非法状态仍不替代为假招。既有签名包 `original-naruto-ground-bisha.mjs` 与真实 cut-in/Type4/5 原画音载入验签；缺本片必需媒体失败，不使用替代。源动作 F612–704 的物理/帧时钟从既有街机消费器提取复用，街机仍以原私有任务/动作所有权验签；Mode22 P2另用私有时钟、拒绝持续状态伪造。
- 原 F615 bisha(false) 独占；实证按源 F615–637 为23个30Hz动作帧、46世界外回调，F638 endBisha+原8横速；真实 P1、战斗计时、双方世界普通更新不前进。F649 签名目标实际被本动作 bs1 打中且仍处被打态才走 F651 命中分支，未接触不能伪造、真实独立 Type4 hitGap/受击时钟、F680–683 Type5 飞行终段复用源被打/飞/落/弹/倒/起恢复，气量扣100后本必杀各击攻击方不再增气，受击方按power×.08。
- 真红为原 source oracle 通过必杀选择但只有 unsupported boundary；现签名正样只消费实际获选普通必杀。相关 Node40/40（包括低气、严格 .2、优先超必杀/真实投技/守势拒绝、低气及高气、远弹、空J、防守、援助、暂停旧分支）。原地必杀时钟/签名媒体独立组件旧街机近远双向实证在提取后仍通过（近 3×10+7×30+100、远0；真实原声及飞行/落地）；新Mode22 不能把原街机组件冒充实机。
- 第一场真实默认入口（恢复云重置后）P1 物理 A/D、无P2手控或 RNG 注入，30次真实普通J所得 CPU102，P1 HP400；自然 bisha roll .1240872724<.2 @1402 距51，F612 @1403 气102→2；F615–637 46墙冻结P1 x59.1/帧1/计时47，F644/648 bs1 两次10、F655/659/663/667/671/675/679 bs3 七次30、F683 最终100，HP400→70，CPU @1625返站，受击者 @1671恢复。原动画/音效真实运行。
- 最终 net 运行时代码 `7e34288f`（父 `dd60ee05` 保留原换回合和其他分片）重新默认入口：自然 Level6 roll .1534208353 @1398、同距51、气102/P1 HP400，招式 F612 @1399 气2。真实 F615–637 @1404–1449 连续46墙 P1原x/frame/计时47均冻结；同一原F644/648和F655/659/663/667/671/675/679、F683总330实伤，400→70，最后真实飞倒及 F814、CPU @1621回复、P1 @1667恢复原站；CPU仍2气。原签512×924 atlas337实际画格、169×120源cut-in 48次、59×185 Type4 impact 206次；真实 running buffer 13248@11025/1 (#8)、18432@22050/2、15866@22050/1、12096@11025/2+12691@22050/1、9995@11025/1、9792@11025/2、实 Type4 16128@22050/1 9次、Type5 9216@11025/1 1次，以及末次真实被击/落地声音。两场自然真实无状态注入，不由手工脚本令CPU出招。
- 命令：`node --test play/html5/tests/stock-cpu-{decision-boundaries,naruto-zhao3,same-facing-pursuit,wall-pursuit,earned-qi-neutral,naruto-high-qi,naruto-high-qi-guard,naruto-ground-u,naruto-air-j}.test.mjs play/html5/tests/stock-default-cpu-pause-input.test.mjs`；本地浏览器正常根站 `node play/html5/tests/stock-default-cpu-naruto-ground-bisha.browser.mjs`。离线快照 `b951665d2f374ac219eec7af0532ecd53a1673d860c58ad072e3d7c23dde1d59` 登记且核查。明确仅当前训练代表的暖中立非致死实际链；防御/破防/致死、其他角色、空中、同时打断、多段先后组合以及整票06b仍不得从本片推定全部完成。


### F0：真实闯关返回标题后，对战共享触控恢复（F 难度继承前置）

- 真实旧 `dd60ee0` 同一 Document：OPTION Lv2→正式单人闯关有效选人、返回标题→OPTION 6→正式 Mode22，旧 `installStockTrainingDashControls` 开场抛 `Unavailable training dash control`，回放错误 SHA256 `0cb43033374aed2734498e565a2e3a9c5a511b3ebcf1f27f43f7200ce48312f9`。定位原候选闯关 intro 临时操作共享 P1/P2 按钮，但退出只隐藏父容器，遗留 KeyL hidden=false 且 disabled=true，下一场原受身挂载拒绝。仅在该控制树被实际接管时保存按钮原 hidden，dispose 归还；不改原键位、触摸输入许可或 P2 判定，不额外开启未签技能。
- 真实绿：无参同一Document真实 Lv2 一护/Kon 对随机小樱/Sai 木叶村实际开战，实体 K 触发明确原未接动作边界，用户可见“返回标题”正常点击，重新 APPLY 6 并实际同文档进入 Mode22。KeyL 初始 hidden/disabled=true；Arcade实际 visible但disabled；返回标题、第二次 APPLY、Mode22加载前 hidden/disabled 双 true；开战后 visible enabled“受”/“一号受身”，没有页面错误，实际 CPU 开始真决策及移动，tick552自然普通J。未注入状态或随机，只有一次Document导航。回放 SHA256 `1ee98231ae3a3b85eb64508bd31944e78d75d71c2dc301ac9806c2c8c7878627`，EXIT0。
- 本步只修触控归还；真实 Mode22 首决策 tick522 仍 level6、J10/长距dash9/非破防zhao1 .2、而此前已初始化的闯关 level2，构成下一 F 继承缺陷的真实前置红证。测试 `BVN_ARCADE_VS_INHERITANCE_EXPECT_LEVEL=6 node tests/stock-default-arcade-vs-level-inheritance.browser.mjs` 仅断言旧观察值、不改游戏；后续 F 默认改为2。未验所有其它Arcade阶段/声效，06b不关闭。


### F：原进程闯关难度锁存，真实返回标题后的普通 Mode22

- 原 `MessionModel.as:10,63–91`：进程AI_LEVEL初始6；真实 initMession 选人/关卡后写 ConfigVO，reset 不改；`SelectFighterStage.as:880–884` 真实选择完成顺序、`GameCtrl.as:312–335` 新 P2 CPU 才复制此值，真人控制不读。仅成功的已签单人任务 init 更新内存值；未初始化、仅保存设置、无效选择不改，后续成功换关/续关重选更新；新Document仍6。实际普通一护/鸣人 Mode22 host 在新CPU构建锁存，非仅显示。统一复用原难度表按实际 source state、距离/朝向/体力抽签，保持原Level6行为，低档多个技能分发按原 skill2→skill1→招3→招2→J→招1；明确未接入的候选，不把抽中但无消费者的招式替换成合法J，也不注入随机。保留协作者 `31ce0178` 原鸣人真实必杀 consumer 和签名门，低档只有原授权命中且真 consumer 许可才进入；佐助、Mode12低档尚未接入时显式边界，真人 Mode11/21 不受影响。
- 真红：F0 控件修复后同文档真实 OPTION2、原木叶村小樱首关有效任务、实际返回标题、OPTION6、Mode22，CPU首决策 tick522 仍错误6/J10/dash9/招1 .2。真绿：独立同样真实流程，原随机佐助首关实际开战，实体K触发当前未接动作边界，真实点击返回、第二次 APPLY6 后仍同一Document（导航1），新 Mode22 正确 sourceLevel2：tick522 长距dash阈1/10 roll .7449709拒绝、J阈1/10 roll .9953063拒绝、招1阈 .5/10 roll .8399518拒绝，实际左走并于tick524 x633.1，靠近真实对手后 tick877 普通J阈1/10 roll .08980446 自然通过并产生真实攻击指令，非固定tape/非P2人控；未把该采样描述为已观察到最终命中。真实 EXIT0，原受身控件仍正常。新回放 SHA256 `67b8aef0be66b88eac21a0d9c112af6b069a7c136da4559eb1e9fb739b4284ba`。
- 源级红3项、合并专项12/12、邻接67/67（含既有原6和协作者新必杀），根合并回归34/34；独立规范/源审查修正低档双技能分发顺序。源净补丁基线 `31ce0178` SHA256 `b41b99167a537ef6392ea65f1a08d9fa23ca95a5ce93651b41d713f6fe9e3f4d`。闯关真机为原已签代表入口，Mode22真实Lv2首决策/实际走位/近J命令，不冒称低档其它技能、空二跳预算、完整低档佐助/TEAM或跨场胜负全部通过。
- 复验 `node --test tests/stock-cpu-mission-difficulty.test.mjs tests/stock-arcade-difficulty-thresholds.test.mjs tests/stock-cpu-naruto-high-qi.test.mjs`，无参本地静态根 `CHROMIUM_PATH=<Chromium> NODE_PATH=<Playwright> BVN_PREVIEW_URL=http://127.0.0.1:<port>/ node tests/stock-default-arcade-vs-level-inheritance.browser.mjs`（默认2），F0旧6只作为阶段红证。06b保持认领中，保留真实回合接管、跨P1两完整Mode22、真实地空招式/援助/必杀及剩余跨真实场景、换人/未接低档范围，不闭旧票。


### G：真正 Mode12 P2 败者换人后新签 CPU 控制器接管

- 原 `GameCtrl.as:666–731,312–341` P2败者 remove→新实际成员 add，建立新 FighterAICtrl 并复制原难度；原旧 action controller 销毁 `FighterMcCtrler.as:82–88` / `FighterAICtrl.as:29–43`。现 `stock-team-battle-world` baseRelay 的不同 cache identity 及真正新 context CPU 闭包正确；仅增强现有 `stock-team-selection.browser.mjs` 的真 `player-naruto-ko` 分支，不修改生产。
- 实际无参正式首页 OPTION UI 合法50% HP/30秒（先 APPLY、无随机/状态/HP写入），原 P1 鸣人/义骸露琪亚/Renji 对 P2 一护/佐助/鸣人，Kon/Garra、现世。实体操作25次真20伤由500到0，CPU一护真一次40伤，R1 time18真KO，P1留460/88.2气，P2一护0/45.2气；旧CPU id=ichigo contacts1。真实 R2 battle-transition outer1350/world1300，旧 `p2_ichigo` 已退、独立 `p2_naruto` 500HP/0Qi，新原级CPU id=naruto、level6、contacts0、lastDecision=null、commands全false；P1相同签名角色保留、下一回合回血。
- R2实际首个新source sample outer1684，attack阈10、dash9真实抽中未接候选明确记录，后续原真实CPU command.attack，于world1711 P2 F128，world1718 #737 F132 原普通 `k1`实际20伤 HP500→480，气1.6→5（+3.4正常攻击增气）；P1也F132真20伤P2。新CPU计数1、原#662特效实际572次相关绘制、共4846画布，R2原8064/16128样本真实启动，未造P2输入/固定随机，ESC原退出后资源注销。回放 SHA256 `b15ba28f8987804e1883c8345cc79ac9b198f176d0124a43d994b4217e18c1f5`，EXIT0。
- 复验 `BVN_TEAM_BATTLE=player-naruto-ko BVN_TEAM_CPU_REBUILD=1 CHROMIUM_PATH=<Chromium> NODE_PATH=<Playwright> BVN_PREVIEW_URL=http://127.0.0.1:<port>/ node tests/stock-team-selection.browser.mjs`。原其它历史测试配置保留。这只是正常P2替换与真实新CPU接管，不关闭07a、不冒充带活弹/活援助、全队3/5轮或所有组合。另核原 P1 换人时 P2 的旧 AIController 实际保留，现 target adapter 重建会重置 `_moveFrame`，原 intro 中可继续按新目标采样；该差异未修，不能把此分片冒称 retained P2 完整原随机节奏。06b保持认领，后续跨场景完整对局与此范围继续。

### 跨真实场景完整对局补验（实际红，继续）

- 原完整两轮旧ARC-1默认入口测试以固定源抽样复现，并非本次无AI RNG替换的自然连续对抗。新真实无参 Mode20 通过实际 OPTION LIFE50%/TIME30、原难度1，教程及物理选一护/魂，从完整原池自然抽中小樱/佐井/木叶村。两人真实500、6签载入，tick64 原CPU J F162 500→470；P1物理J7次500→220，tick360 CPU再真实J470→440；tick395 双方暖F1、距离39.35、CPU Qi32.6/耐100、HP220，原AI真实选 `skill2` 导致 `candidate-combat-boundary`，首轮未完成。原日志SHA256 b87e153a38383bf554be3c0449b77dd8ac9dd41f5e6d72cb95f732840ed02aa0（云机重置前已记录）。原用户ZIP中小樱SWF SHA256 8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099，#629「砍技2」F309–347：F310+10qi、F313原移速/紫影；F315–316/F323–324 kj21 两独立30/Type2/±6/−1/400ms，F329–330 kj2 60/Type3/±4/−5/500ms；F329 speed×1.5/−2、damping×.1，F329–335无BDMN，F336原空技能/必杀授权、F342退影、F347 idle；原图193–221，F315/323#45，F329同拍#58/#137（原音量包络）。现小樱签名包仅移动、J1、受创、登场等，无该动作原图声及Type3/空中复杂宿主。按P0有限代表范围不扩整套新角色技能，实际未接原池分支明确留08a全路线或迭代，不重抽此局、不假普通攻击替代或计为完整。
- 独立声明普通一护/普通鸣人代表对局：最新 `31ce0178`，仍真实原菜单/设置/地图，仅首次原 `initSingle` 候选选择指定 .1 以固定代表角色，立即恢复原 Math.random（战前只读确认 calls=1/restored=true），所有AI抽样、控制、血气、时间与战果均自然。实际 tick556 双500、P1暖F1 x473.1、P2原F13走 x505.1、距离32，原 draw zhao3 .006250588143457025 < .01（阈 .1/10），J .8119309、skill2 .34106、zhao1 .35003 均拒；正式 `combat-boundary` 原 reason=zhao3，首轮未命中/未完。区别于小樱缺件，普通鸣人已有原 F490–510 招3音画/命中/受飞消耗，但旧Mode20 Level1 controller 把真实获选变为stop，旧Mode22专属 consumer 不可直接冒充道场原任务。下一分片接原签普通鸣人/木叶真实消费者，保留其他原未接竞争分支、死亡/整场待验，不以两次红算闭票。

#### 代表 Mode20 Level1 地面瞬步最小原签接入

- 上述 Naruto 招3候选试验时，另一实际源红 tick522：真木叶Level1双方500HP、初始相向距离263/耐100，原 dash .02677133445<.05（阈 .5/10），原Level1宿主错误停 `dash`（日志 SHA256 8bfce3536762c4f314ee50e86e6d84b868f6080aed7556f3a05cc8d92b762b74）。同一代表原 #737 及原真实地图、F34–49原动作早已在Level6原签消费；只让 Level1 合法任务通过该同一签名构造/物理消费者，把旧诊断非签名分支保持原拒绝，真实等级、范围、耐量阈值/竞争原顺序不重抽不替换。新增源级测试复现 exact roll 旧 `dash`→新真授权，.05等号仍拒，实际签名 F34→35→44→49、耗20、warm F1、伪地图拒绝。
- 真机两个独立远距专项自然未获得dash：实际后撤同向/有效距离缩小时 tick620 招1 .006660629<.01 停（日志 SHA256 27d74c5649b7426143b95cf4768f47218bcd99a592934fbfff9da20e4cb1532b）；另一次 tick610 招1 .001047200<.01 停（b3fa3fbc63540aa2d3d74e2d59528158aff2bcda2e27ecfce4529697361b9243）。不计两场真低档瞬步通过，不反复重抽去掩盖合法未接远程。
- 第三场独立实际A/D接近，真实签名相同低档瞬步确实获选@526，原 enter@527、launch@528、stop@546、idle@556，继续实际CPU F132普通J 500→480 原20伤，双方气1.6/3.4，CPU 后续耐88.8，之后真实未接 `naruto-j2` @592 停（CPU F139/对方F784原受创，源连段攻击抽样 .0971658467<.1）；真日志 SHA256 44ec52998922ed82957e290927352f890164c70c25b16112792bac8f13f72dcd。此场是阶段候选快照（在 4ce06b06 基线上，包含尚未获选的 zhao3 草稿，实际进入的 dash 路径/物理原消费与本次分离相同），不是最终完整两轮；本次低档证据仅原动作事件时钟和后续真J，未单独观察低档音画。源 F35 原画、残影与#18音同一媒体消费者已在本票 D 高档和正式Mode22真实通过。未验证的 Mode20 zhao3 草稿独立保留，不纳入本次发布。
- 最新分离节点只包含真任务 Level1 dash gate、无新资产；`node --test play/html5/tests/stock-arcade-naruto-difficulty.test.mjs play/html5/tests/stock-arcade-level1-neutral.test.mjs play/html5/tests/stock-arcade-difficulty-thresholds.test.mjs play/html5/tests/stock-ground-dash-fx.test.mjs play/html5/tests/stock-ground-dash-shadow.test.mjs play/html5/tests/stock-training-ground-dash.test.mjs play/html5/tests/stock-cpu-mission-difficulty.test.mjs` 32/32，离线库存重建和校验通过（349a9732fc18f9aa86f6488824b27e44149c0b738567f27599a6fb8f5466b08c）。当前原完整AI战斗已有两场 Mode22普通一护/普通佐助在现世、另有木叶/剑冢真实技能与难度证据；不称木叶任意自然候选可完整两轮。当前两真实Mode20未接招式、完整自然首关/后关循环归08a实际消费者；06b代表验收与后续07/08综合闭环分别据真实证据判定。

### 规范审查修复：CPU 空J／地必杀的本人耐力时钟

- 原 `FighterMain.as:298–309,458–487` 先 `renderEnergy` 再动画：真实瞬步/钢体后24回调冷却，之后原攻击恢复1.1、非攻击2、过载.6直到原解除阈。已签瞬步标记的 CPU 在 `local-naruto-air-j.mjs` 和 `local-naruto-ground-bisha.mjs` 早返回绕过原公共 `stepSteelStamina`，且真实必杀独占路径直接调用同一局部动作。仅两局部入口复用一次原公共时钟，不改世界/对手或原招式承诺。签名组件红：必杀从80/24在F613–704始终不变；空J 50/2不变。绿：F613→23、F615→21、F636→0、F637→81.1，非动画墙仍81.1；过载29.9→30.5解除→31.6；空J冷却2→1→0，然后51.1/52.2。此为签名源组件真实回调，不冒称自然实战恰好消耗了同一耐力值。
- 在实际候选 `97a09731`，真实正常Mode22空J自然F89扣30、原#58与24原画；另自然必杀 @1428选择、@1429实际105.4→5.4气，F615–637 46墙 P1 x48.6/F1/计时47/耐力均固定，F644/F648两次10及F680末100、HP380→260，@1637 CPU原恢复、@1677 P1原恢复、323原动作格与原音。自然当场后续墙位未命中bs3，保留既有完整330伤实证，不把此场误报同伤；首个自然场高气抽样 .334 未过 .2、非必杀验证。两正常入口均EXIT0，相关Node48/48。复验 `node play/html5/tests/stock-cpu-naruto-special-stamina.browser.mjs`（签名时钟）、`node play/html5/tests/stock-default-cpu-naruto-air-j.browser.mjs`、`node play/html5/tests/stock-default-cpu-naruto-ground-bisha.browser.mjs`（无参静态首页、实际 Chromium）。净合并父 `da996ab5` 木叶Level1瞬步，保留新Mode20原准入；两局部动作和测试原字节不变，净相关44/44、库存 `da0c9ae5b5ab7a12d7e17b6e3d75e2ed93a26eb3dc5359856e68060d500b139b` 已验。独占期间施术者FZ同样应按原本体动画，另片核证；不把本次耐力修复冒称FZ已验或整票完成。


### H：真实 P1 落败换人，保留 P2 原追击时钟、重绑新目标

- 原 GameCtrl `nextFighter:666–731` 只销毁败者、存活P2不新建；`GameState.as:195–222` 复位位置/idle/HP，`FighterMcCtrler.as:149–192` 清当前动作非AI；`FighterAILogic.as:74,119–189` 实例 `_moveFrame` 无 round reset；`FighterAILogicBase.as:69–99` 按每次实际新目标采样。旧 `context.cpu` 无条件重建时新目标适配器从0起，丢原P2追击状态。以真实 signed teamActorKey+identity 绑定私有 pursuit lease：同P2轮次只复制 _moveFrame 并撤销旧lease，新P2身份独立0；不搬运旧 commands/lastDecision/diagnostic contacts 或 target 几何，新适配器依据真实新P1签名。旧 lease/伪造/外身份不能推进，原 state=60 时新合法source sampler实际多一次move抽签，而新CPU0不会。
- 独立源红2→绿2，相关46/46，根合并协作者Level1 dash/特殊体力修复后相关18/18，库存加入非媒体运行模块；原启动/推进时间、签名、真实资源契约不变。旧真浏览器真实13次40伤后鸣人退换Lee，旧CPU一护原追击33，新目标构造器源码从0初始化，旧浏览器未呈现新属性且首次源抽样无move；由于33<60，本次自然旧例不宣称有额外move差异，真实日志 SHA256 `dda330c2b394233e0f23d14e228f8c578b5549744d8182ca03f38b0819db3739` 作为原状态与缺失交接证据。
- 新真机：正式 OPTION UI 50%/30秒，冷6、无注入。R1 CPU一护13次原40伤使鸣人500→0，R1结束time23，旧CPU一护保留气88.4/HP500；真实 R2 原李入场、HP500/气138、旧P2 identity `p2_ichigo` 保留。旧追击30，新实际 target Lee 的 intro CPU pursuit30、lastDecision=null、commands空/contacts0，真实首新采样 outer1302 moveFrameBefore30→31（未到60不抽move，符合原已接入采样）；真实 Lee F150 20伤，CPU一护 world1387 command.attack F127→world1394 F131 40伤HP500→460、气90→96.8（+6.8）、原样本7423/双向原音画、无P2人控、实际退出，EXIT0，SHA256 `340426a12826b0d0bbd73defb18ab7c0e23941212d5fea0746fa89d99635259c`。
- H后重跑真实 G 新CPU替换：旧追击20→新P2追击0/首source moveFrameBefore0，world1718 F132 真实20伤/气1.6→5，正常退出 EXIT0，SHA256 `e750d7cf92cb3890324f0e0a829397077cbeee391f1e53aaa949933b82fccef0`。
- 复验 `node --test tests/stock-team-retained-cpu-pursuit.test.mjs`；`BVN_TEAM_BATTLE=player-naruto-loss BVN_TEAM_CPU_PRESERVE=1 node tests/stock-team-selection.browser.mjs`、`BVN_TEAM_BATTLE=player-naruto-ko BVN_TEAM_CPU_REBUILD=1 node tests/stock-team-selection.browser.mjs`（标准Chromium/NODE_PATH/无参静态URL）。本分片仅已签 basePair/candidate→实际新 target adapter 的源追击保留，未复现原 Flash intro 每动画随机序列，不冒称所有 fallback Mode12 或全队换人/活弹。原 Dot 仍仅认领06b。

### 规范审查修复：施术者独占必杀回调中的独立 FZ 恢复

- 原 `EffectCtrl.as:712–747,222–227` 必杀把真实施术者加入 justRenderAnimate 列表、暂停常规世界，独立效果时钟只回调该本体 renderAnimate；`FighterMain.as:298–306,490–495` 每次本体动画均恢复 FZ 0.2（未满时）。既有 Mode22 Bisha 专属路径确实停全局时钟、对手和两个援助运行时，漏掉由 Garra runtime 保存的 P2 FZ。已有真机独立援助证据（上文）HP400→350、CPU Qi109.5、F84退场及低FZ18.8，符合退援助后 Bisha 高气/非终局候选；不假称此前已在同一自然场观察到必杀期间该 FZ。
- 只提取既有 Garra 正常恢复算式用于独占本体 FZ，不另推进对方 Kon、Garra根/子体、效果或正常世界，不改初始/消费/签名门。签名组件红：实际 Garra F44/子体2 后缺少独立 owner meter 回调。净绿：FZ100真实接受召唤、F3=0.2，F44/子体2=4.0，非动画回调4.0，单动画4.2，除 FZ 外整份 runtime witness（根、子体、事件、效果）逐项一致；真实源退场 F84/子体30 inactive、FZ12.2。随后真实签名鸣人地必杀源钟 F615→638，46墙23个动画，仅 P2 FZ12.2→16.8 (+4.6)，所有 Garra 根/子/事件/效果未推进，独立恢复到100后停止。这是实际签名原动作及援助资源组件验收，明确设置进入必杀的起始气为组件夹具，不冒充无气量注入的自然实战。
- 净父 `2efb7a59` 保留上一片真实耐力时钟及低档原木叶瞬步，专项Node36/36、真实签名浏览器组件EXIT0、离线库存 `12aeb37e93425501e35342e1352d1afd7f01ed93528f62ad33364a7b974a5d2a` 重建/校验，测试 `node play/html5/tests/stock-cpu-bisha-fz-meter.browser.mjs`。不扩大未签高气防守/终局/并行援助与其它真实模式边界。
- 同一净候选的独立真实无参 Mode22 尝试，全程物理 A/D/S、原始随机、无 P2 人控或状态写入：实际 @1461 我爱罗召唤（Qi102、FZ0、P1 HP400），@1646 真实退场根F84／子体 inactive，Qi109.5、HP350、FZ12；暖地面实际高气抽样 @1704、@1706 均在必杀原范围，分别 FZ17.8、18、roll .7995188/.7875386 未过2/10，后者竞争招3获选，真实进入下一轮而未发生必杀。本次是真实低FZ高气且必杀范围资格可达证明，不是独占FZ实机变化验收，未重复重抽。观察日志 SHA256 `7664691cfe89beaf41aeef4f6b7f807437a89767d1ed3d8f775cde61414fcbdd`；组件精确源时钟通过，组合自然试验只因未选中目标动作而未通过，不计完整自然组合证据。
- 与 `4b7d2c62` 的TEAM保留原CPU追击状态修复净合并，现签援助／必杀模块和组件测试与原已验版本逐字节一致；重新真实本地 Chromium 组件 EXIT0，同源 FZ12.2→16.8、inactive 原子体及事件/FX完全保持、100上限。净相关Node41/41、离线清单 `a8c91bb4956884df7b889c9c53bd7c3db2373e14df9287e652c805e2c0bd437c` 验证通过。

### 06b 代表范围整票验收及双轴审查

- ① 代表真实CPU功能完整性：`1a8ca528` 普通气量/高气续打；06a 原防守/追击拒绝；`9844d47c` 压力招3真30/60；`bc1dc5ac` 真实独立招1三次20；`92c836e2` 自然空J30；`31ce0178` 真必杀330、100气扣款及46墙/23原动画独占；`2be106ed` 真独立高气援助及低FZ请求拒绝。规范审查两项具体回归已分别修复、验收、发布：`2efb7a59` 原本人耐力冷却/恢复（真实两动作回归及签名源组件），`6c8fad6b` 本人独占FZ +4.6、其他世界不推进（源签组件及真实低槽合法选择条件证据；自然组合抽样未选必杀，不冒称组合实机）。最终净组件真实通过与Node41/41，P0代表功能规范和规格无未解阻断；明确不要求全角色/全技能组合或每种随机抽样均命中。
- ② 原难度和控制器交接：`0c4e8ee2` 冷Mode22不同设置原固定6、实际剑冢1/6原门；`47fae1dc`/`124c67ee`/`da996ab5` 木叶原门限及真冲刺；`6b8c9843`/`605d9a86` 真同页闯关返回控件恢复、原难度锁存2，不被新的OPTION6覆盖；`dd60ee05` 真第二轮原气/耐保持，155封闭回调无旧决策/接触，新CPU首击；`12198e41` 真Mode12新P2 CPU换人独立控制和20伤；`4b7d2c62` 真实P1换人保留同P2原追击时钟并重绑目标。仅核代表阶段与所有权，原完整多人/三队全轮、带活弹/援助换人交07a、07b，不将其循环作为本票前置。
- ③ v2.0 有限代表范围“跨角色/场景至少一完整AI战斗”：`1d499d46` 两场真实无参Mode22（一护、佐助分别对鸣人）各完整0:2、原胜利/空席回选，已发布CPU近远反制技能必杀等非固定单招，在真实木叶与剑冢（`9e57cdcc` 茶渡空J70/普通鸣人原受击，`124c67ee`/`da996ab5` 木叶真CPU瞬步与实际普通接触）及真TEAM接管跨场景证据。不是宣称每场地图均完成全部两轮。Mode20真实小樱skill2、鸣人zhao3/zhao1/J2等自然停顿仍明确保留（本票详细记录）；原全池、代表正式单人/小队完整闯关入口与关卡胜/败/继续闭环在08a/08b严格验收，不能假停顿、重抽或借Mode22冒充。未实机验证的Mode20招3候选未合并到本次正式发布。
- 独立规格轴根据本票三条和v2.0功能优先范围复审无新增代表阻断；规范轴确认两项时钟P1并完成上列修复，当前整票代表范围通过，原Dot释放认领。低FZ/活弹跨局组合、所有高阶命令/任意角色和低等级完整组合仍按各对应票验证；原CPU-2、旧279票及P0父目标与最终功能整体验收均不自动勾选。05b与07a真实依赖已满足，仅未认领且符合新master状态者可领取。
