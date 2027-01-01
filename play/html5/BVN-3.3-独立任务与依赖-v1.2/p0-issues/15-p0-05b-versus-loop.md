# P0-05b：普通单人对电脑完整对局

**状态：** 已完成（A/B/C 三项按已签代表范围真实验收；正常单人对电脑胜负、设置与实际重开闭环通过）

**认领方：** 原 Dot（独立云端协作者；2027-01-02 A/B/C 完成并释放）

**依赖：** P0-05a、P0-06b、P0-03c

**要交付：** 正常单人对电脑从选人到胜负判定、回合、结算、返回和再开。

**原版/现有证据：** MODE-22、CPU-2、OPT-1～5。

## 验收

- [x] 至少两种支持配置，玩家与真实 CPU 各有胜/负路径；KO、超时、两边攻击、下一回合及终局。
- [x] 血量/时间/改键/音量/难度按原模式保存并生效；设置不改无关判定；无参数正常路径。
- [x] 退出后回到正式选人/标题并开新局，无旧输入、血量或结果；实机音画及失败边界。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与实证

- 基线 `bcf59b5`；05a、06b、03c 已完成发布。先复审既有正式Mode22两种代表配置、真实CPU胜负/KO和TIME OVER、实际下一回合和完整比赛/返回/再开及真实设置保存与生效证据；不重复已充分验证的片段，仅对剩余可观察缺口做源证→真实红绿→必要音画与规范/规格独立审查。当前仅05b；07b、08a、08b、09a按依赖后续认领，不抢旧279票。

### A：普通单人对电脑代表胜负闭环（已验）

- 复核既有 `1d499d46`：正式无参 Mode22 普通一护、普通佐助分别对普通鸣人，两场完整实际 CPU 0:2 获胜，真实原胜姿、比分与空两席回选；`CPU-2`（024票）真实 F505 KO 一护39→0→第二回合及真实两次F496/F497末轮KO 19/11→0，原受创/死亡画、PCM 与空席回选。06b `dd60ee05` 真第二轮满HP、原Qi/耐力保留、155封闭回调无残留输入、新CPU实际首击；04a/06b与CPU-2原签近远、地空、守势、援助及必杀实际行为保持其有限范围，非全阵容。
- 新实测基线 `7207ea144798e2f03623527525024c8c1abe8546`：无参静态首页、真实 OPTION 30秒、正常 Mode22 选择佐助/鸣人、魂/我爱罗、现世；`BVN_SASUKE_MODE22_WIN=1 node play/html5/tests/stock-default-cpu-sasuke-time-result.browser.mjs`，真实物理D/J夺领先、K跳上原屋顶保持。两局分别 HP1000:980，实际 TIME OVER 原胜者P1，比分1:0→2:0、两枚原胜标F30，第二回合重新满HP，佐助原胜姿F970、87552采样胜利原声两次，真实回同一首页URL的空两席选人，EXIT0、无pageerror（日志 SHA256 `6ffeb6afd873d5788b5b6871384488eaf8251cb382a6f891c930ac5ce19ae09f`）。自然CPU，未注入RNG/HP/时钟；屋顶仅现有代表CPU不追逐的已知边界，不声称完整屋顶AI。本项玩家和CPU各有整场胜负、两配置、实际KO/TIME、互击、下一轮/终局。
- 未把返回空两席等同再次开战；05b 仍保留认领，实际终局KO后重选/再开、旧输入/资源/结果隔离和原单例分频（另分片），90秒真实OPTION/APPLY刷新及正常战斗验证（另分片）。原279票不改，详细P0仍15/20。


### B：末轮普通 KO 后真实回选、重开及原单例倒计时余数（已验）

- 原 GameCtrl.as:67,71,91–118,147–190,253–262,388–421,593–596：同一 GameCtrl 单例在 GameState 销毁时清输入、演员/场景，未重置私有倒计时分频；新局 GameRunDataVO.reset 只清胜负/回合并读取当前配置。因此最终 KO 后真实回选仍应保留原余数，TIME OVER 的0余数本身无法区分。03c Mode21 已实证本规则（7d5f2954）；旧 Mode22 returnCpuSeries 只发比分凭条、直接 withClock(null)，第二场显式 fresh clock 丢失余数。只为 CPU 实际两胜、真 timeout/已签 KO、原F26可回选结果另发一次有所有权的时钟凭据，带原 round、当前全部 clock 字段，复制/陈旧/非本模式拒绝；真实签名六件新资源、真实 build 后一次消费 reset({fightTime})。沿用原现选角色/HP/新局CPU和资源构造，不把旧输入、比分、伤害、AI动作或演员资料搬入新场；退出标题/首场/训练和Mode21原有路径不改。
- TDD 底层确证（真实公用角色、碰撞、50%生命和公开时钟；显示KO桥为单测夹具，不冒充原画声）：实际P1普通击倒末轮R2/54秒、divider24，旧CPU结果无可领取的clock owner；新R3/60仍24、一次签收R1/60仍24、首秒只有7个有效动画。P2第三轮2:1末KO、P2两次真实源TIME 30秒、复制终局TIME、复制/陈旧/跨Mode21 receipt拒绝均通过；关联含旧03c时钟、结果、输入、暂停、生命周期、生命倍率等52/52。
- 真实无参首页浏览器（候选 `8a0f478`，真 UI OPTION LIFE50%/TIME60、原一护/鸣人、魂/我爱罗、现世；物理方向/J、未写HP/时钟/随机，无P2人控；既有Playwright虚拟scheduler逐真实原回调推进，非墙钟录像）：两局真实P1普通 KO 后比分1:0→2:0；第一局P1受真CPU攻击500→410、末KO time52/div15，第二局实际P1剩480，真实 tick2207/F132/k1 raw40、P2 20→0、time53/div10，原胜者动作61/F942 等胜姿真实表现。
- 终局真物理持J回到两席空选人、旧world停tick；释放旧键后两席/援助/现世真实重选、原六签 job 依序全部完成，第二场同Document无导航、同URL；新F58锁、F88开，真实同clock R3/60/div10→R1/60/div10，首减秒**21个原动画而非31**。新局比分0:0、HP500各自、Qi0、耐100、两援槽100、首开放无旧攻击/伤害/结果且无人工P2。随后实际P1 F131真40伤500→460；自然CPU F132真普通20伤410→390（其前已出现另真实伤害），原#519/#662图集实际绘制38/7次，原7423/16128采样AudioBuffer实际running；不冒称人耳音压或第二场所有技能。全程 EXIT0、无pageerror，日志 SHA256 `4722407e804aece59955a42f699979001f37471e597881f3382d4572b84945e8`。最初一个设置字段观察误读未入战；后一低效重复全账本读取在未获得终局前取消，不记业务红或验收通过；最终仅以本次真实完整回放为准。
- 正常入口复验 `node play/html5/tests/stock-default-cpu-series-reopen.browser.mjs`（静态 `BVN_PREVIEW_URL`、实际Chromium、Playwright）；Node `node --test play/html5/tests/{stock-cpu-series-clock,battle-clock,local-duel-input,local-duel-result-flow,stock-completed-series-exit,stock-cpu-opening-trial,stock-default-cpu-pause-input,stock-fighter-life,stock-local-series-lease,stock-rematch-timed-result}.test.mjs`。失败边界为复制TIME/receipt、修改后的旧时钟、跨模式、重复签收和物理旧输入拒绝；另引已有 OPT-4 的真实暂停→GAME TITLE先NO再YES回标题、05a/04b原媒体拒绝与恢复，不冒充本场重复缺件/断网。规范轴：只新增CPU真终局时钟owner和一次签收，保持旧真实结果及既有双方资源初始化；规格轴：本项真实KO非零余数、正式两席重选、新局恢复、双向真实动作/音画与失败保护均已达到代表边界。90秒设置独立分片仍待对应验收，不自动关闭整票。

### C：正式 Mode22 原设置持久化与真实倒计时（已验）

- 独立复审原正式证据：OPT-3 `025-opt-3.md` / `stock-default-fighter-life.browser.mjs` 命令真实 OPTION LIFE .5/1/2/3/5 五场各500/1000/2000/3000/5000及实际 HUD/伤害，取消草稿、APPLY重载；OPT-4 `026-opt-4.md` / `stock-default-fight-time.browser.mjs` 真30秒超时按HP判胜、下一轮30及∞持续、暂停/恢复/退出；OPT-2 `018-opt-2.md` / `stock-default-key-config.browser.mjs` 内外 APPLY/重载，实体F取代旧J真F131/原音，H真实行走与跨场持键隔离；OPT-1 `017-opt-1.md` / `stock-default-volume-controls.browser.mjs` 正式 Mode22 双路WebAudio 独立静音/增益、真实标题/选人/战斗与原音；06b `0c4e8ee2` 冷 OPTION 1/6 都取原任务模型初始Level6，`605d9a86` 同文档已初始化原闯关Lv2→OPTION6→Mode22仍继承2、实际决策/走位，符合原 MessionModel.as:10,63–91 和 GameCtrl.as:312–335，不把冷模式改变原固定难度当目标。设置不改变无关原HitVO/伤害规则，练习Mode40扩展证据不替代以上正式场。画质OPT-5 LOW/BEST原判定对照为练习，原全局LOW FPS及所有矢量效果仍未恢复；不扩张本票为全部画质、NORMAL操作模式或全角色。
- 新实机 `a7988646` 正常无参首页，真实键盘 OPTION 设置 TIME90、LIFE200%、APPLY，读真实存储 `["90","2"]`；刷新新Document后读取仍相同，直接经正常菜单选一护/鸣人、魂/我爱罗、现世入Mode22。真实开局R1 tick522 TIME90 HP2000:2000；tick587 TIME89 HP1960:2000；tick650 TIME88 HP1910:2000，显示原计时和自然CPU造成实际血量变化。未注入RNG/HP/时钟，EXIT0、无pageerror，日志 SHA256 `941fbc51782f156ab7f80689f878938414e965ab0958b8f4b0d70a13c3c90dbf`。复验 `node play/html5/tests/stock-default-fight-time-90.browser.mjs`（同原签静态URL/Chromium），新专项44行独立测试、不改30/∞与公用fixture。已有原音画实证来自其他正式组合，不称该新90组合P1真实J或全90秒终局亦已验证。早期新增夹具先到88后因未获P1命中而退出，后两次额外打开OPTION/APPLY的夹具在真实选人入口超时且未采集具体失败事件，无法归因生产；最终采用更直接的合法新Document→菜单→对战流程实际通过，不把失败夹具或额外P1/音画断言合入。
- 规范轴与规格轴独立只读无P0/P1阻断，90秒当前设置源与正式首局数据均得到真实验证；`289f0e68` 只修改终局时钟签收路径及初场空票据守卫，新90设置与资源/首次场 native行为未修改；其R1与真实第二局均已通过B场。A/B/C三个验收项全部勾选，P0-05b 代表普通单人对电脑闭环完成并释放。P0 详情16/20；07b、08a真实依赖已满足，执行方须先检查认领，再单票推进。旧279票不自动勾选、整队与完整闯关仍单独验收。
