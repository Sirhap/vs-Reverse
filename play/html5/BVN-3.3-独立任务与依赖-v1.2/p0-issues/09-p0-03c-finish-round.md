# P0-03c：正式战斗致死/超时与回合结果

**状态：** 已完成（代表原证范围；A/B/C/A2 正式终局及致死验收、双轴及发布通过）

**认领方：** 已归档（Dot，2027-01-01；无当前认领）

**依赖：** P0-02a、P0-02c、P0-03a

**要交付：** 正式战斗可真实击倒、超时和确定胜负，回合/终局信号归属正确，训练不错误触发正式胜负。

**原版/现有证据：** MODE-22、FIGHT-4、OPT-3/4、TEAM-2；历史致死有限覆盖。

## 验收

- [x] 普通/必杀/投技真实致死，格挡chip或破防归零、双方同时命中和时间终点按原生命/胜负语义；两侧都可赢/输。
- [x] 回合胜利卡、倒地/死、下一回合初始化、资源和输入清理；年限/原资源缺口需诚实记录，不借测试开关强制KO。
- [x] 练习允许原规则恢复；正式终局输出真实结果，供单人、小队/闯关独立消费。

## 已验分片 B：正式超时任意轮两胜、真实回选与重入

原 `GameCtrl.as` timeover 按原HP相等draw或较高者胜，`doGameEnd`仅实败/胜席计入，`runNext`先nextRound且任意席达两胜终局，不规定固定第三轮。现原结果owner已能2:1及draw后两胜，错误发/读重开凭证却固定completedRound2/clock3；复制真实timeout可错发凭证，旧divider也可错读。最小修正 `stock-rematch-time-result-runtime`，仅认证真实 WeakMap timeout、同owner/round与本时钟归零、实际F26终局两胜后签发一次，快照completedRound+1、当前字段匹配后一次claim。保留既有KO第2轮2:0原有支持范围与训练拒绝；不扩大非2:0最后KO特殊分支。源码真实60s、普通实际输入/原接触与公共卡钟六组双方2:0、2:1、平局后两胜和三负例，6红3平绿→9/9；相邻32/32、根整合9/9及更新他方训练模块后训练隔离1/1，独立规格与标准均通过。

正式默认首页无query Mode21两人，正常物理双侧J、每局真实原60秒回调（既有Playwright虚拟scheduler逐RAF/tick，不是人为写入游戏HP/时钟或真人墙钟）；R1/R2/R3原F131/F132实际伤40/20/40，三个真实TIME OVER/F220，赢家P1→P2→P1，比分1:0→1:1→2:1，真下一轮各满HP/60，F10锁动作/F88解锁。终局真实赢家卡与F26归还、旧battle不再tick，回选时held J不继承，物理重选双方/援助/地图并加载六份实际签名资源；handoff.before实际clock4/60/residue0，sameClock=true reset至**新局R1/60/score0:0、满HP**，F58拒旧动作、F88解锁、新P2真伤20。完整正式EXIT0、原赢家/回选/新局实击图已独立视觉核验；本次未新增PCM采样，不把原BGM资源载入冒充实际音频验证。反向2:1及draw+两胜为真实源码验证，不冒称正式浏览器各跑。 
   
发布 `b6c8ba7b95dc4cfba79f58ca76eaacf1bcd80043`，父 `904179f8367738f730586b2b50a00d656bafe39c`，tree `ec39edaa73b20d627a4221f2b59139117b56fb46`。保留同期03b训练双援助改动并重算当前库存4324条、3150资产摘要不变（--check/Python1/1）；实际浏览器基线 adc477d7。复验 `node --test play/html5/tests/stock-local-series-lease.test.mjs`，正式 `play/html5/tests/stock-default-local-timed-series-lease.browser.mjs`。完整KO终轮非2:0、其他模式及全部父目标另验，不因B自动勾全票。

## 已验分片 A：正式同帧双普通 J1 与首次原DIE所有权

原 `GameMainLogicCtrler.as` L305–342双方真实hit/body先预采，再P1→P2、P2→P1；`FighterEventCtrl.as` L167–184同步DIE，`GameCtrl.as` L476–506、`GameEndCtrl.as` L31–37、`GameRunDataVO.as` L92–102首次DIE即记录唯一胜负并锁两方HP；`BaseGameSprite.as` 只禁止后续扣HP，`FighterMain.as`、`FighterMcCtrler.as` 已预采反击仍合法受击效果/气。先正常render两方挥击、再checkHit两方、完整mainLogic后EndCtrl展示；原胜利门只排除12/13/50，21受创允许，不人为延迟至站立。实际源原红：同样满HP、物理合法近身26.75、同拍P1 F131/P2 F132原训练双J均Hit，正式21/22却被硬早退。最小接入当前有签#642/#737同地、正式21/22双J1，真实两几何接触，首次DIE唯一死亡品牌并锁HP、后预采仍伤姿/音效/气；真实已拥有reciprocal KO才复用原普通actor时钟推进仍活且受创胜方、禁输入、不改胜利门/旧单KO。显示层仅确切双轨先双swing、P1/P2两命中，再原KO UI开始，轨道各推进一次。训练旧路径保持。
 
源级8/8、相邻含原AS3 26/26、根最新03b合并后8/8；从1000HP实际public step自然多次真J至P1先死敌、P2第二致死及双方预采均可死首击锁胜者。72真实KO world中两方向胜方 F777/1033→778/1034、自然第25回调回站；输家F1070/F814, HP与winner不变, 原KO cue各一次。独立两轴审查通过。
 
正式默认首页真实双人Mode21（固定adc477d7，逐实际游戏tick虚拟scheduler、物理合法键，不注入HP、KO或随机），远距双方真J gap263无碰。P1双低场自然25次P2单J+25次双方J，tick2720 time27 P1 F131 40→0、P2 F132预采原应伤20却HP20→20（hpLocked），双方F777/1033、原#519/#662实际draw、AudioBuffer启动顺序[8064,8064,7423,16128,57152]实证。原旧夹具误等Perfect F56而EXIT1，**不计整场全绿**；实际已开R2、比分1:0、满HP/60/F18输入锁，原关键致死与双音画证据保留。P2第二致死场最终修订夹具正式EXIT0：49次P2真J→同拍双J，tick2648 time28，P1 F131非致死1000→960、P2 F132致死20→0，HP0/960，双方真原hit/音序上述一致；P2赢家F1212/action61、非Perfect卡F29、唯一原两KO cue[57152,19264]，胜方确实F1034推进、败者30死态、比分0:1，R2双满HP/60/F88输入开放。实际Canvas绘制与AudioBuffer start非麦克风录音；核心原音画支撑，KO白闪截图不宣称肉眼同时可辨双方每帧。最终fixture非Perfect等待F29，未机械重复P1已观察50击；P1非Perfect完整最终fixture、Mode22自然AI同拍、其他反击类别未另证，明确保留。
 
发布 `f79c1952dc4e42738fec491b0eed1afb41301226` 父 `3ff4e206f16c8542a4713fa98a0eaf00bd4f4efe` tree `212034b365244eb7cc161ebcddb526f6cd7ac22b`，保留03b训练援助/变身及已验B终局。库存重建+--check+Python1/1，4324条/3150原资源摘要不变。复验 `node --test play/html5/tests/formal-ordinary-trade.test.mjs`，正式 `play/html5/tests/stock-default-mode21-ordinary-trade.browser.mjs`。
 
第一项既有其他真致死：078-r-naruto-x.md中正常Mode20 #737原I F683及659/667早杀，W+I #518 F48及16/28早杀、S+I #581 F34及22早杀、普通投技F526/527与F586–588等真实公开入口、确定性测试条件下2:0、真实原音画与唯一死亡（原发布45df0e44/205a9896/5ad2c4ff，原测试固定对手/AI随机且预设合法生命/时间设置，非本轮自然随机或默认1000HP实测；Winner后续页资源边界仍保留）；CPU-2旧任现证已含Mode22自然F496 chip归零真实DIE/绘图音，extra break可0血但活着继续的真实另例，不能把后续0血复生/再杀组件当同一自然实场。守势普通J1致死与末轮KO任意轮重开见 A2/C；本片不单独闭全票。

## 分片 C：末轮普通 KO 任意轮两胜、真实回选与新局

原 GameCtrl.runNext 在任意轮达两胜后 nextRound 并终局；同一 GameCtrl 的 reset 保留私有倒计时 divider。旧 `stock-rematch-time-result-runtime` 只允许第2轮2:0 普通 KO 签发重开凭证，真实原正当第三轮2:1 无凭证。扩展已认证的普通 KO 凭证至任意实际轮次两胜，校验 mode21、同实际 clock/round、真实死亡、该轮非超时、原 divider 及 F26；凭证一次签发、一次消费，拒绝复制与失效快照。不拓宽其他未认证致死类别或模式。

- 先扩展原公共凭证单测：最终 KO 前的两轮真实计时/结果控制器（单测HP/KO夹具，**不算正式实机**）构造 2:1、平局后两胜，旧逻辑实际返回 null；修复后 20/20 相关 Node 包括既有超时、2:0、正式双向同拍接触和旧 KO 延迟回归。复制死亡和篡改/失效时钟负例仍拒绝；相邻结果/系列测试37/37 在前一基线通过。
- 基线 `cd1af029`，保留最新双普通接触与03b变身/援助改动，真实默认首页无 query Mode21，真实键盘/可信触控、Playwright 虚拟 scheduler 按实际回调推进，无 HP/KO 注入：R1 P1 J 40真实命中后自然超时胜，R2 P2 J 20真实命中后自然超时胜，1:1；R3 P1 25次真实J，鸣人1000→0、末击 F131、clock45秒，实际 KO 卡 F155、赢家卡 F56、比分2:1。正常回选，持键不遗留，重新选择/六件签名运行资源加载，真实同一 clock round4→新局R1/60、divider26按原 reset 保留、比分0:0、双满HP、F58锁/F88解锁、新局P2物理J真伤20；正式浏览器 EXIT0，第三轮实际胜利画面已查看。本片未新增音频采样，不宣称原音频新验。反向2:1/其他终局仍不冒称浏览器验收。
- 复验 `node --test play/html5/tests/stock-completed-series-exit.test.mjs play/html5/tests/stock-local-series-lease.test.mjs play/html5/tests/formal-ordinary-trade.test.mjs play/html5/tests/local-duel-ko-runtime.test.mjs`；实际正式 `BVN_MODE21_FINAL_KO=1 node play/html5/tests/stock-default-local-timed-series-lease.browser.mjs`（按现有 Chromium 预览环境）。独立 Spec/Standards 两轴均无阻断，按独立分片正式发布。C采用远端已正式发布 7d5f2954678fe899544697cb431460ace9e52a4a；独立核实际代码、fixture与MD，真实KO品牌、mode21及唯一两胜门更严格，原同clock余数和一次性消费均保留。我方另有实际源6/6（双方2:1、真draw后两胜、2:0与负例，真实普通击杀，无HP/KO构造）；第一正式复验自然打至末R3 KO但错读未公开字段退出、第二轮云断，未将其计实机全绿；采用远端已记录的正式EXIT0，不重复提交。

## 已验分片 A2：正式守势首次 chip 归零死亡

原 FighterMcCtrler.doDefenseHit L1909–1917 先5%扣血同步DIE，死亡后立即doHurt并return，L1919后才支付耐力；doBreakDefense L1973–1977额外10%不独立发DIE。正式Mode21 #642→#737普通J1暖正面守势旧逻辑在首chip致死时返回null，实际合法1000→2再J无接触。最小只接真实平地、暖缓存、正面、原HitVO、活动帧及正面积的签名首次chip；KO证书再次重采核实源、几何、耐力/状态。保留非致死防守、原额外破防归零仍活及其它模式，不重复扣耐力/HP/气。

自然源两场1000→24真J→40→19真守势chip→2，真实普通耐力11.2和原本会破的3.2，最后firstChip2→0、耐力保持、原raw40气/死F1033、8类伪证拒绝。源2/2、邻43/43，根整合2/2，双轴通过。正式默认首页无query Mode21物理按键、Playwright逐真实RAF/tick虚拟调度，无内部状态/HP/KO写：24真J+19真实原守势#571与原音14/13824、HP1000→40→2；tick2514 clock30，P2实际暖F1018，P1 F131首chip2归零，raw40但只扣2、耐力11.2保持、P2 F1033→1070/state30；原普通#519与KO217实际draw及PCM8064/7423/57152、唯一KO19264，原P1 Perfect F56，R2双满HP/60/F88。无新guard/break结算与音（未另断言最后两atlas绘制次数0）；实际正式EXIT0、源音画和图片独立复核。低耐力3.2仅源级，不冒称第二场实机。

发布 84867fa995fad962c11670ee1facd3759b6be48c，父 7d5f2954678fe899544697cb431460ace9e52a4a，tree 015ac49d3a2373923e0f095ee29fe6e15c0039ff，库存重建/--check/Python1/1，4324路径、3150原资源摘要不变。复验 node --test play/html5/tests/formal-naruto-guard-chip.test.mjs；正式 play/html5/tests/stock-default-mode21-naruto-guard-chip.browser.mjs。

## 最终代表验收矩阵、保留边界

- 第一项：A正式两向普通同拍致死/首DIE及锁、A2真实防守chip归零、历史普通/必杀/投技实际公开入口及原签死态（确定性测试条件见上）；历史CPU-2真chip归零触发DIE及extra break归零仍活是不同真实条件，非同场自然恢复再杀。B/C真实分胜、超时、最后KO及源级真实反向/平局后两胜。两席均可赢/输，不宣称全角色动作、Mode22自然同帧或extra chip归零后真实恢复再DIE同一场已验。
- 第二项：A/A2真KO、败者原死亡帧、赢家原卡/恢复、真实下一轮满HP/60/输入门；B/C真实2:1两胜后F26回选并同clock重置（C采用已独立核对远端正式证，非我方第二次重跑）。历史MODE-22真实2:0返回选择、FIGHT-4真实F505致死、F795/F805/F814/dead30、持L不复活、后局满血，保留真实签名缺件边界。
- 第三项：历史OPT-3/OPT-4真实默认训练设置200%/30仍1000、无限钟、F131伤40后60有效世界拍恢复1000/气300；stock-training-world只Mode40复原owner、stock-training-restore受击刷新/有效拍递减，B源真实训练拒绝正式结果owner。正式Mode22及B/C真实终局品牌；Mode12 stock-team-battle-world真实品牌timeout/KO→独立outcome→applySettlement→team-series-exit，preview签名消费；[TEAM-1](../issues/034-team-1.md) L49/56/80/82/88历史真3:0三位逐败、原三位KO、真0:3混合、回选及新输入。Mode20 stock-rematch-time-result-runtime真实来源结果、stock-home-arcade-route同mission一次消费，[ARC-2](../issues/029-arc-2.md) L110真实普通无参8关各2:0、末Madara真两次KO与score正确入CongratulateState；原common_ui#225祝贺与其他部分胜画素材缺件明确保留，不伪造、不以brand消费冒称完整TEAM-2/08a/08b父票。

上述三条代表范围真实验收并发布，本详情票关闭。未签死亡类别、尚无原资源和未经验证的自然边界继续如实追踪，原279张旧票和9父目标不自动闭合。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
