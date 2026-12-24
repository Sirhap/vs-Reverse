# MULTI-1：原版双援助同场不互相替代

**要做什么：** 从真实选单分别选魂和我爱罗，核对原版同场和重叠时序。

**阻塞任务：** [UI-2](013-ui-2.md)

**状态：** 已验证（默认 Mode22 一护/魂、鸣人/我爱罗真实双援及双电影独立时序；其余角色/AI、复杂命中另票）

## 验收

- [x] 在玩家对电脑场景分别触发或捕捉玩家与 CPU 的援助，核对资源、生命周期与画面/音频。
- [x] 验证独立结束及允许/不允许的重叠；不把串行实验当原版并发。

## 源调度与已验证切片

- 源 `FighterEventCtrl.addAssister` 分别从两队的 `GameRunFighterGroup.fuzhu` 取同队成员，`GameState.addGameSprite` 去重后加入 live vector；`FighterMcCtrler.renderAssist` 本人状态 0/20、动作控制器请求与 FZ≥100 是准入条件，不存在对侧占用或援助全局串行锁。
- `GameMainLogicCtrler.renderMainLogic` 动态遍历游戏对象后才遍历两团队的命中对；`EffectCtrl.justRenderAnimate` 按登记顺序独立动画，`cancelJustRenderAnimate` 只有删除最后成员才准许 `endBisha` 恢复世界、地图及命中。因此默认双人 Mode21 不走旧的实验 `sequentialAssists` 门槛。
- 无参数首页实际双人对战→两队原选单确认一护/魂、鸣人/我爱罗→现世→6 项资源，P2 移动到与 P1 相距 99 px。真实双键 O + Num6 同一个 world callback 两队均从满 FZ 召唤。两援同场分别经历 F15/F30 与 F16/F38 黑幕：当前电影期间另一援助的世界帧停驻。
- 我爱罗的独立子体 F7 命中 P1 1000→950；同时魂还在场，之后魂 F63 命中 P2 1000→990，并在 F69 授予 P1 攻击倍率 1.3。Garra F84 独立先退出，魂之后退出；浏览器实际绘制两角色与子体 59 个原图格，原根音效均开始播放。
- 待两个 FZ 自然回满，第二轮先使我爱罗达到 F3 再真实输入 P1 O；魂 F15 与我爱罗 F16 同时登记，魂 F30 解除时我爱罗仍暂停世界，直至我爱罗 F38 才解除最后的暂停。该切片验证了实际原版双援重叠时钟；**不意味着任意攻防、同帧多个命中、致死或所有地图已验收**。
- CPU 原版资格仍由 `FighterAILogic.updateAssist` / `FighterAILogicBase.getAIByFighterState` 决定，Level6 对目标状态20 使用 0.5/10，常态 0；`updateDefenseAI` 中确有活体 Assister 的额外抽样；但本票魂根不属于活体目标，见以下已实测的原版过滤。真实额外目标的防御抽样仍另验。

复核：`BVN_MODE21_HOME=1 BVN_LOCAL_MULTI=1 node play/html5/tests/stock-title-to-local-fight.browser.mjs`（本地服务同 ticket 240）；另跑 `BVN_LOCAL_GARRA=1` 单援完整回归、34 项相关单测。

## 主计划 Mode22 真 CPU 与玩家同场

- `FighterAICtrl.renderAnimate` 在30Hz动画更新时调用 AI；`FighterAILogic.updateAssist` Level6 对状态20阈值0.5/10，对普通状态0为0。真实 S 守势随机命中该阈值，CPU 输入来自决策器，`renderAssist` 的 FZ≥100 准入独立执行；低槽19.6/26的后续真实请求不召援。
- 源 `renderFloorAction` 先 dispatch assistance 再 dispatch 其他动作。若本次尚有未实现的后续 catch/skill/J/dash，记录明确的 assist-followup boundary 而非伪造其执行；对真实额外可攻击目标（如未认证飞行道具）的守势 AI，保留额外目标 boundary；可见但不属于 alive target vector 的原版魂不是这个边界。
- 实际对电脑路径的 Garra F7 50伤、F30/F84独立生命周期、音画、4项缺件、活动援助退场/清理见 [A-garra](240-a-garra.md)。另在真实 CPU 先召 Garra 后，用户实际 O 召 Kon，两根同场出现且59个源 Canvas 图格和原音效实播；各自 F84/F101移除，魂的 F69 加成不被对侧替换。两套 gauge 互不消耗，P2 人工控件全程不可用。
- 第二项主线 Mode22 双电影的独立同时登记及停止/恢复时序另见下方直接证据；故本票不依赖人对人附加模式，也不把串行实验、其他真实额外目标 AI 或复杂同帧命中伪装成已经验收。

### 活跃魂在场的原版 CPU 目标过滤（Mode22）

源 `Assister.as` 构造/移除设 isAlive=false，goFight 只设置 isAttacking；魂 `kon_fla/MainTimeline.as` F15/30/67/69 均无赋活体逻辑。源 `FighterMain.getTargets()` 按 `TeamVO.getAliveChildren()` 过滤 BaseGameSprite.isAlive，故即使魂可见且 isAttacking=true 也不进入 CPU 的额外目标 vector；`getCurrentTarget()` 保持原在场一护。通用 `FighterAILogic.updateDefenseAI()` 虽有 Assister.isAttacking 的 Level6 10/10 特判，本队魂不符合前序成员过滤，不得凭可见性补造该次抽样。

无参数正常对电脑，真实 P1 O 先召魂；魂活跃攻击时，CPU 中立真实决策仅原本体防御一次 0/10、援助0/10，不产生额外援助防御抽样或强行防御。接着 P1 真按 S 持守势，CPU 在魂 F11（可见且 attacking=true）时真实抽样 0.041399136 < 0.05，独立请求我爱罗，FZ100→0、两援真实在场；59 个签名 Canvas 源图格、两援各自原音效、魂 F101 和 Garra F84 各自退出。两次前置随机验收未捕获完整重叠轨迹；本次成功未注入随机数、战斗状态、P2 人工键。无新增素材。

复核：`BVN_CPU_KON_TARGET=1 node play/html5/tests/stock-default-cpu-garra.browser.mjs`，无参数本地服务；38 项相关单测通过。真实可进入 target vector 的其他 FighterAttacker/Bullet、复杂同帧接触仍待各自验收。

### 主计划 Mode22 双电影同时登记与最后释放

- 源 `FighterMcCtrler.renderAssist` 允许状态0或20且本人 FZ≥100，在 `renderFloorAction` 的防御及其余招式派发前执行。已接入一护原版稳定守势中的真实 S+O（前后两个回调均为原守势帧，拒绝受击硬直/空中/防御恢复边界），而非等守势解除后伪造一次召唤。
- 两次独立无参数 Mode22 自然 CPU 守势判定 roll=0.015230526、0.010701353（均<0.05，未固定随机值）；CPU 满槽召我爱罗，P1 在实战 Garra F3 时真实 S+O 从独立满槽召魂。两个援助从源 F15/F16 **同时**登记；实际黑幕上左右两处独立光效同时可见、59 个原图格、两次真实电影音效及各根音效。
- 魂 F30 首先解除、我爱罗仅到 F31，后者仍登记。真实移动与持 O 期间双方世界角色的 X/Y/帧/HP、两个 FZ、显示时钟均保持不变，且魂仍固定 F30；直到我爱罗 F38 最后解除，世界恢复。此时真实持续 O 进入世界但自身 FZ 未满，明确未重召；双方各仅一个召唤事件，各自原 F101/F84 收回且不互相替代。之前主线 CPU 低槽19.6/26实键无关的拒绝亦已验证。
- 本轮直接完成计划的 Mode22 重叠许可/拒绝、独立进退与资源音画；范围是已签名这对角色、这对援助及现世，不把其他实际 alive 对手的 AI、同帧多重复杂命中、守防/致死或全角色当成本票覆盖。

复核：`BVN_CPU_DUAL_CINEMA=1 node play/html5/tests/stock-default-cpu-garra.browser.mjs`，无参数本地正常入口。38 项相关单测通过。
