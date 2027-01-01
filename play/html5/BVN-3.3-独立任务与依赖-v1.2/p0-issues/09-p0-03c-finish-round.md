# P0-03c：正式战斗致死/超时与回合结果

**状态：** 认领中（A 双普攻致死、B 超时任意轮重开、C 末轮KO任意轮重开已验收；A2守势致死及正式结果边界继续）

**认领方：** Dot（云端，2027-01-01；当前仅本票）

**依赖：** P0-02a、P0-02c、P0-03a

**要交付：** 正式战斗可真实击倒、超时和确定胜负，回合/终局信号归属正确，训练不错误触发正式胜负。

**原版/现有证据：** MODE-22、FIGHT-4、OPT-3/4、TEAM-2；历史致死有限覆盖。

## 验收

- [ ] 普通/必杀/投技真实致死，格挡chip或破防归零、双方同时命中和时间终点按原生命/胜负语义；两侧都可赢/输。
- [ ] 回合胜利卡、倒地/死、下一回合初始化、资源和输入清理；年限/原资源缺口需诚实记录，不借测试开关强制KO。
- [ ] 练习允许原规则恢复；正式终局输出真实结果，供单人、小队/闯关独立消费。

## 已验分片 B：正式超时任意轮两胜、真实回选与重入

原 `GameCtrl.as` timeover 按原HP相等draw或较高者胜，`doGameEnd`仅实败/胜席计入，`runNext`先nextRound且任意席达两胜终局，不规定固定第三轮。现原结果owner已能2:1及draw后两胜，错误发/读重开凭证却固定completedRound2/clock3；复制真实timeout可错发凭证，旧divider也可错读。最小修正 `stock-rematch-time-result-runtime`，仅认证真实 WeakMap timeout、同owner/round与本时钟归零、实际F26终局两胜后签发一次，快照completedRound+1、当前字段匹配后一次claim。保留既有KO第2轮2:0原有支持范围与训练拒绝；不扩大非2:0最后KO特殊分支。源码真实60s、普通实际输入/原接触与公共卡钟六组双方2:0、2:1、平局后两胜和三负例，6红3平绿→9/9；相邻32/32、根整合9/9及更新他方训练模块后训练隔离1/1，独立规格与标准均通过。

正式默认首页无query Mode21两人，正常物理双侧J、每局真实原60秒回调（既有Playwright虚拟scheduler逐RAF/tick，不是人为写入游戏HP/时钟或真人墙钟）；R1/R2/R3原F131/F132实际伤40/20/40，三个真实TIME OVER/F220，赢家P1→P2→P1，比分1:0→1:1→2:1，真下一轮各满HP/60，F10锁动作/F88解锁。终局真实赢家卡与F26归还、旧battle不再tick，回选时held J不继承，物理重选双方/援助/地图并加载六份实际签名资源；handoff.before实际clock4/60/residue0，sameClock=true reset至**新局R1/60/score0:0、满HP**，F58拒旧动作、F88解锁、新P2真伤20。完整正式EXIT0、原赢家/回选/新局实击图已独立视觉核验；本次未新增PCM采样，不把原BGM资源载入冒充实际音频验证。反向2:1及draw+两胜为真实源码验证，不冒称正式浏览器各跑。 
   
发布 `b6c8ba7b95dc4cfba79f58ca76eaacf1bcd80043`，父 `904179f8367738f730586b2b50a00d656bafe39c`，tree `ec39edaa73b20d627a4221f2b59139117b56fb46`。保留同期03b训练双援助改动并重算当前库存4324条、3150资产摘要不变（--check/Python1/1）；实际浏览器基线 adc477d7。复验 `node --test play/html5/tests/stock-local-series-lease.test.mjs`，正式 `play/html5/tests/stock-default-local-timed-series-lease.browser.mjs`。完整KO终轮非2:0、其他模式及全部父目标另验，不因B自动勾全票。

## 已验分片 A：正式同帧双普通 J1 与首次原DIE所有权

原 `GameMainLogicCtrler.as` L305–342双方真实hit/body先预采，再P1→P2、P2→P1；`FighterEventCtrl.as` L167–184同步DIE，`GameCtrl.as` L476–506、`GameEndCtrl.as` L31–37、`GameRunDataVO.as` L92–102首次DIE即记录唯一胜负并锁两方HP；`BaseGameSprite.as` 只禁止后续扣HP，`FighterMain.as`、`FighterMcCtrler.as` 已预采反击仍合法受击效果/气。先正常render两方挥击、再checkHit两方、完整mainLogic后EndCtrl展示；原胜利门只排除12/13/50，21受创允许，不人为延迟至站立。实际源原红：同样满HP、物理合法近身26.75、同拍P1 F131/P2 F132原训练双J均Hit，正式21/22却被硬早退。最小接入当前有签#642/#737同地、正式21/22双J1，真实两几何接触，首次DIE唯一死亡品牌并锁HP、后预采仍伤姿/音效/气；真实已拥有reciprocal KO才复用原普通actor时钟推进仍活且受创胜方、禁输入、不改胜利门/旧单KO。显示层仅确切双轨先双swing、P1/P2两命中，再原KO UI开始，轨道各推进一次。训练旧路径保持。
 
源级8/8、相邻含原AS3 26/26、根最新03b合并后8/8；从1000HP实际public step自然多次真J至P1先死敌、P2第二致死及双方预采均可死首击锁胜者。72真实KO world中两方向胜方 F777/1033→778/1034、自然第25回调回站；输家F1070/F814, HP与winner不变, 原KO cue各一次。独立两轴审查通过。
 
正式默认首页真实双人Mode21（固定adc477d7，逐实际游戏tick虚拟scheduler、物理合法键，不注入HP、KO或随机），远距双方真J gap263无碰。P1双低场自然25次P2单J+25次双方J，tick2720 time27 P1 F131 40→0、P2 F132预采原应伤20却HP20→20（hpLocked），双方F777/1033、原#519/#662实际draw、AudioBuffer启动顺序[8064,8064,7423,16128,57152]实证。原旧夹具误等Perfect F56而EXIT1，**不计整场全绿**；实际已开R2、比分1:0、满HP/60/F18输入锁，原关键致死与双音画证据保留。P2第二致死场最终修订夹具正式EXIT0：49次P2真J→同拍双J，tick2648 time28，P1 F131非致死1000→960、P2 F132致死20→0，HP0/960，双方真原hit/音序上述一致；P2赢家F1212/action61、非Perfect卡F29、唯一原两KO cue[57152,19264]，胜方确实F1034推进、败者30死态、比分0:1，R2双满HP/60/F88输入开放。实际Canvas绘制与AudioBuffer start非麦克风录音；核心原音画支撑，KO白闪截图不宣称肉眼同时可辨双方每帧。最终fixture非Perfect等待F29，未机械重复P1已观察50击；P1非Perfect完整最终fixture、Mode22自然AI同拍、其他反击类别未另证，明确保留。
 
发布 `f79c1952dc4e42738fec491b0eed1afb41301226` 父 `3ff4e206f16c8542a4713fa98a0eaf00bd4f4efe` tree `212034b365244eb7cc161ebcddb526f6cd7ac22b`，保留03b训练援助/变身及已验B终局。库存重建+--check+Python1/1，4324条/3150原资源摘要不变。复验 `node --test play/html5/tests/formal-ordinary-trade.test.mjs`，正式 `play/html5/tests/stock-default-mode21-ordinary-trade.browser.mjs`。
 
第一项既有其他真致死：078-r-naruto-x.md中正常Mode20 #737原I F683及659/667早杀，W+I #518 F48及16/28早杀、S+I #581 F34及22早杀、普通投技F526/527与F586–588等自然实2:0、真实原音画与唯一死亡（原发布45df0e44/205a9896/5ad2c4ff，Winner后续页资源边界仍保留）；CPU-2旧任现证已含Mode22自然F496 chip归零真实DIE/绘图音，extra break可0血但活着继续的真实另例，不能把后续0血复生/再杀组件当同一自然实场。本票A2继续查正式双人普通J1守势chip致死未覆盖边界，C继续末轮KO任意轮重开，不以本片关闭全票。

## 分片 C：末轮普通 KO 任意轮两胜、真实回选与新局

原 GameCtrl.runNext 在任意轮达两胜后 nextRound 并终局；同一 GameCtrl 的 reset 保留私有倒计时 divider。旧 `stock-rematch-time-result-runtime` 只允许第2轮2:0 普通 KO 签发重开凭证，真实原正当第三轮2:1 无凭证。扩展已认证的普通 KO 凭证至任意实际轮次两胜，校验 mode21、同实际 clock/round、真实死亡、该轮非超时、原 divider 及 F26；凭证一次签发、一次消费，拒绝复制与失效快照。不拓宽其他未认证致死类别或模式。

- 先扩展原公共凭证单测：最终 KO 前的两轮真实计时/结果控制器（单测HP/KO夹具，**不算正式实机**）构造 2:1、平局后两胜，旧逻辑实际返回 null；修复后 20/20 相关 Node 包括既有超时、2:0、正式双向同拍接触和旧 KO 延迟回归。复制死亡和篡改/失效时钟负例仍拒绝；相邻结果/系列测试37/37 在前一基线通过。
- 基线 `cd1af029`，保留最新双普通接触与03b变身/援助改动，真实默认首页无 query Mode21，真实键盘/可信触控、Playwright 虚拟 scheduler 按实际回调推进，无 HP/KO 注入：R1 P1 J 40真实命中后自然超时胜，R2 P2 J 20真实命中后自然超时胜，1:1；R3 P1 25次真实J，鸣人1000→0、末击 F131、clock45秒，实际 KO 卡 F155、赢家卡 F56、比分2:1。正常回选，持键不遗留，重新选择/六件签名运行资源加载，真实同一 clock round4→新局R1/60、divider26按原 reset 保留、比分0:0、双满HP、F58锁/F88解锁、新局P2物理J真伤20；正式浏览器 EXIT0，第三轮实际胜利画面已查看。本片未新增音频采样，不宣称原音频新验。反向2:1/其他终局仍不冒称浏览器验收。
- 复验 `node --test play/html5/tests/stock-completed-series-exit.test.mjs play/html5/tests/stock-local-series-lease.test.mjs play/html5/tests/formal-ordinary-trade.test.mjs play/html5/tests/local-duel-ko-runtime.test.mjs`；实际正式 `BVN_MODE21_FINAL_KO=1 node play/html5/tests/stock-default-local-timed-series-lease.browser.mjs`（按现有 Chromium 预览环境）。独立 Spec/Standards 两轴均无阻断，按独立分片正式发布。A2 正式守势致死与其他必要结果边界继续，本票不因 C 单片闭合。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
