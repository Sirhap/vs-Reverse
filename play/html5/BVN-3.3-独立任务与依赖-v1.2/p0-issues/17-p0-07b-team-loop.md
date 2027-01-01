# P0-07b：小队对电脑胜负和重开

**状态：** 已完成（A/B1/B2 三项按已签代表范围真实验收，整队胜负、暂停与真实第二场重开通过）

**认领方：** 原 Dot（独立云端协作者；2027-01-02 A/B1/B2 完成并释放）

**依赖：** P0-07a、P0-05b

**要交付：** 正式小队对电脑能从选择到双方实际换人、整队胜负、结算、返回和再战。

**原版/现有证据：** TEAM-2、TEAM-1、CPU-2。

## 验收

- [x] 双方分别真实换至少一位，并覆盖一方三人全部 KO，由队伍规则判定输赢；电脑后继真实作战。
- [x] 整个比赛含胜和负/返回路径、队伍资源分离、暂停/继续/超时语义原证；新队伍不继承上一局。
- [x] 完整真实菜单→选队→实战→队伍结果→再开，不用单人胜负页面冒充。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与实证

- 基线 `7998104c`；07a及05b均已完成并发布。先独立复审历史正式Mode12真双方替换、三名实际KO及五轮队伍终局、原资源与失败返回证据，拆清已验和真正缺口；只对本票范围做整队胜负、队伍资源、暂停/继续/计时、真实胜负/回选和再开实机红绿、双轴审查。不得以单人两胜或已知局部换人代替整队。08a已就绪，其他独立执行方按实际认领；原Dot只认领07b，不抢08a或旧角色票。

### A：真实双席换人、三KO整队终局及后继CPU（已验）

- 独立规格复审旧 TEAM-1（`issues/034-team-1.md` 真实候选KO三人淘汰与两种真实五局最终3:2/2:3），07a A 历史证据。`2d4bcd57`：`BVN_TEAM_BATTLE=series-ko node play/html5/tests/stock-team-selection.browser.mjs`，无参正式Mode12 P1一护/露琪亚/恋次、P2鸣人/Chad/佐助，物理按键；原候选鸣人HP500→0（J1/J2 12次）、Chad及佐助500→0（J1各13次），各真实原受击/弹地/倒地/死亡1033/1061/1070、859/887/896、798/826/835及原死亡/KO效果声音。三轮独立真实败者0、owned KO 和 active 下一员签名，原整队3:0、round4→原空队选人，旧媒体所有权注销、真实新触屏选择第一位。既有夹具初始化合法50%/30s存档而非实点OPTION，但未注入战斗随机/HP/时钟；绝非三次TIME冒充KO。未据此称已进行第二场真实对局。
- `994ac999`：`BVN_TEAM_BATTLE=player-naruto-loss-lee-fourth-bisha BVN_TEAM_HIGH_RENJI=1 BVN_TEAM_HIGH_RENJI_RESULT=1|2 node play/html5/tests/stock-team-selection.browser.mjs` 两次真实五局原3:2/2:3，P1、P2实际各换两位、四独立退役实体；P1小李真实败后新恋次、P2佐助保留原实体，原气/HP继承/原I实际300伤及末轮恋次/佐助互击已证、真实原胜姿和独立PCM、终局返回空队及再次新触屏。自然CPU、未直接注入气/血/RNG。两样本末轮为实际TIME，不把其认作三KO；旧反向 `c23fb678 p1-series-ko-second|last` 也只是混合KO与TIME。两场类别合起来覆盖票文的双席替换和一方三人全KO；不扩称同一局双边替换且一方全三KO的额外组合，亦不声称全角色可战。
- `12198e41` `player-naruto-ko / BVN_TEAM_CPU_REBUILD=1` 真实OPTION与P2新鸣人原独立CPU初始、F132真20伤；`4b7d2c62` `player-naruto-loss / BVN_TEAM_CPU_PRESERVE=1` 真P1换小李、旧存活CPU一护原追击连续重绑、F131真40伤；实际后继CPU独立输入与原音画。03b 的 `kon-ko-swap` 固定合法RNG回放保留原援助清理证据，但不用作自然CPU论证。
- 原 GameCtrl.as:640–729 / GameRunFighterGroup：按队伍三原槽和败者后继决定胜负，不走单人两胜结算；投影 `stock-team-round-rules.mjs` 不能自行签真实结果，`stock-team-battle-world.mjs` 仅 owned 实际 Mode12 KO/TIME、原资源签名才 applySettlement 并发 owned exit。已独立规格复审当前5223f027及07a真身份/CPU/活弹，不重复已充分验历史浏览器；本第一验收项通过，剩余真两场连续重开完整10签、非零终KO原clock余数、Mode12真暂停/继续/标题确认为明确后续验收，第二/三项未勾。

### B1：正式 Mode12 原签暂停、继续与标题确认（已验）

- 原 `GameCtrl.as:120–146,431–477,508–559` 与 `PauseDialog.as:27–37,62–103`：active ESC进入原暂停，CONTINUE同原局，GAME TITLE需默认NO/确认；原时钟、演员/资源及CPU逻辑停止推进。旧正式Mode12实机红（`aa9d572`），真OPTION50%/30秒、无参选队、一护/Chad/恋次 vs 鸣人/佐助/一护，world504/F88 TIME30/divider0，真ESC直接释放team-resource，无暂停，EXIT1，SHA256 `88aaaae31e6e1c47be229df8514abd95a47185472f98433d3ce31c9c79ff5bf4`。早期另一次义骸露琪亚签包拒绝未入战，不当作暂停业务红。
- 最小修复复用原签 `loadStockOrdinaryPauseAssets`、已有普通暂停Controller/原画/音和标题移交，Mode12 active时遮断世界并清真实输入，CPU禁止采样时清pending，不重置pursuit或原时钟；普通暂停与显式unsupported边界区分，原签资源失败拒绝；其他模式原路径保持。历史正常active ESC退出fixture改为真实GAME TITLE/YES，明确unsupported边界仍用现有退出；不将此测试迁移称为所有旧场景重验。
- 最终真实GREEN（候选5d10e2b1、实际无参正常选队、OPTION50%/30s，物理D与可信touch，不注入随机/HP/时钟）：world528/F22 x440.1、CPU自然pending tick528 left:true、原clock30/divider12、双方500；ESC冻于同world528/outer528，1300ms多个原菜单回调内HP/Qi/FZ/耐力、位置/角色帧、队序、CPU、world/rows、BGM及完整clock均不变；旧pending commandsUsed置空，可信触摸CONTINUE后首个真实row tick529 CPU三键和P1八键全false（D仍实体按住并可信repeat，无旧动作泄漏），world532/divider14、CPU新合法移动 x637.1→633.1，原同队同钟。再ESC、可信GAME TITLE默认NO、NO同world532全冻结，YES真正释放旧签媒体、旧世界不再tick、真实新标题 generation2；签授权pause画0667b164…和原确认画42c35114…，原223/224声6341/13750采样实际10次。真实EXIT0、无pageerror/外链，日志SHA256 `a5036fa84e48aca899a35f7c1de4f624f544700bd9357ec8b2a2d574fafbd46e`。相关Node41/41、offline库存校验通过、资产原字节不变，独立规范和规格审查无active暂停阻断。
- 复验 `BVN_TEAM_BATTLE=pause node play/html5/tests/stock-team-selection.browser.mjs` （正式原入口、静态URL/Chromium）。原intro/end ESC skip不是active pause，本次未恢复其独立行为，不声称已验。07b第二/三项尚需真实整队终末KO非零时钟余数、空队到完整10签新队再开、全新资源/比分/输入及双方新接触；不把本暂停分片或旧空队选择称票已闭合。

### B2：真实整队终KO、同GameCtrl时钟一次复用与完整重开（已验）

- 原 `GameCtrl.as:67,71,91–118,147–190,253–262,388–421,593–596` 的单例 GameCtrl/Round runNext 及 `GameRunDataVO.reset`：整队结局返回选队重建 GameRunDataVO，新局 R1、HP/气/队列重置，但原私有 renderTimeFrame 与 renderAnimateFrame 不重建。旧 Mode12 每次 createLocalDuel 新钟丢掉该余数；独立真实 clock tick 测试 RED 0/3（缺少一次性源时钟接管），GREEN 3/3：原 KO 余数19→真实新局首次12个动画扣秒；TIME余数0；拒复制 receipt、跨 mode、错轮/错状态/错时钟和已变动/已签收旧clock。真实签出只来自 owned 实际 settlement 的 projection.finished；不硬编码三胜，旧bundle必须释放、不同新签bundle完整10件及战斗媒体/HUD构造成功后、开新loop前才一次接管；非终局或失败加载不提前签收。旧历史getter退役时冻结clock，避免新钟 reset 改写旧结局。
- 正式实机 `BVN_TEAM_BATTLE=series-ko BVN_TEAM_SERIES_REOPEN=1 node play/html5/tests/stock-team-selection.browser.mjs`（无参数 /html5/，实际原OPTION 50%/30s，可信触摸、真实P1物理按键及自然CPU，无注入HP/时钟/RNG）。首试真三KO/非零余数14、旧10签注销/新10签独立、新actor身份独立及 R4→R1 同钟, 但夹具只等8秒未见原开场结束，EXIT1，不计完整验证。最终按原有正式首场预算和真实原开场双演员各61动画、focus/postIntro等clock及Round UI回调等待，非改变任何运行逻辑，候选 `918f2dd`: 真三轮 R1鸣人/R2茶渡/R3佐助分别500→0，剩余25/21/19秒，P1保持500，逐一实际替换和原死亡帧1033/1061/1070、859/887/896、798/826/835及原KO/死亡PCM；owned整队3:0，真正回原Mode12空队，旧世界 tick2656/outer2726永久停，原R4/30秒、renderTimeFrame6、renderAnimateFrame0。
- 新队全部六fighter、两assist、现实地图及原BGM十件实际再次选择/加载/排序（P1一护/恋次/露琪亚，P2鸣人/茶渡/佐助；旧P1一护/露琪亚/恋次）。旧10 loading receipt 全部撤销，新10全部独立签名有效且对象不同；新两席同ID不同 actor Symbol、0:0、无已退役队员、双HP500/Qi0/FZ100/耐力100、CPU contact0/lastDecision null。真第二场 intro→active，无文档导航/标题重建；原同clock R4/30/6→R1/30/6，真正首次扣秒30→29恰25个有效动画（31-6），原 held J 未入新局；旧历史保持R4/30/6和旧ticks不变，未被新R1污染。
- 同一实际第二场的物理P1一护普通J F131/Type1/40、P2 HP500→460；自然CPU鸣人J F132/Type2/20、P1 HP500→480。实测原Canvas Type1/2叠加绘制新增18/11，原PCM7423/16128在AudioContext running实际启动；无pageerror/外链，完整EXIT0，日志SHA256 `33d89112621e98a42e593e642c4807c18b5ac03fb74c85c416a985412b4fb611`。此证据与A的3:0和3:2/2:3、B1真暂停/继续/原超时胜负和返回结合，覆盖票文三个代表性验收项。未称所有角色、地图、随机组合或终局后主动退出标题/跨模式的私有clock继续均已适配；原旧角色与闯关票仍独立。

- 独立规范/规格审查针对 `918f2dd` 及真实日志SHA256均通过，净候选3生产/3测试字节与实测相同，相关Node66/66、make build/check-inventory、Python1/1；清单核实4336项、3153原assets逐条不变。真实三KO后再次完整十签/原排序/同钟新场、旧历史冻结、真实新输入与双向实击，另原队伍五轮双胜负、B1暂停/标题确认，共满足三项代表验收。失败加载与复制/陈旧凭据拒绝保留，但未重复全终局后缺件实机；不假称其已复验。P0-07b 释放，P0 详情17/20；08a依赖已满足，08b仍依赖08a及07b，09a仍待08a/08b等综合验收。旧279票不自动勾选。
