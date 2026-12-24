# MULTI-1：原版双援助同场不互相替代

**要做什么：** 从真实选单分别选魂和我爱罗，核对原版同场和重叠时序。

**阻塞任务：** [UI-2](013-ui-2.md)

**状态：** 进行中（默认 Mode21 人对人双援真实重叠已验证；Mode22 CPU 尚未接入）

## 验收

- [ ] 在玩家对电脑场景分别触发或捕捉玩家与 CPU 的援助，核对资源、生命周期与画面/音频。
- [ ] 验证独立结束及允许/不允许的重叠；不把串行实验当原版并发。

## 源调度与已验证切片

- 源 `FighterEventCtrl.addAssister` 分别从两队的 `GameRunFighterGroup.fuzhu` 取同队成员，`GameState.addGameSprite` 去重后加入 live vector；`FighterMcCtrler.renderAssist` 本人状态 0/20、动作控制器请求与 FZ≥100 是准入条件，不存在对侧占用或援助全局串行锁。
- `GameMainLogicCtrler.renderMainLogic` 动态遍历游戏对象后才遍历两团队的命中对；`EffectCtrl.justRenderAnimate` 按登记顺序独立动画，`cancelJustRenderAnimate` 只有删除最后成员才准许 `endBisha` 恢复世界、地图及命中。因此默认双人 Mode21 不走旧的实验 `sequentialAssists` 门槛。
- 无参数首页实际双人对战→两队原选单确认一护/魂、鸣人/我爱罗→现世→6 项资源，P2 移动到与 P1 相距 99 px。真实双键 O + Num6 同一个 world callback 两队均从满 FZ 召唤。两援同场分别经历 F15/F30 与 F16/F38 黑幕：当前电影期间另一援助的世界帧停驻。
- 我爱罗的独立子体 F7 命中 P1 1000→950；同时魂还在场，之后魂 F63 命中 P2 1000→990，并在 F69 授予 P1 攻击倍率 1.3。Garra F84 独立先退出，魂之后退出；浏览器实际绘制两角色与子体 59 个原图格，原根音效均开始播放。
- 待两个 FZ 自然回满，第二轮先使我爱罗达到 F3 再真实输入 P1 O；魂 F15 与我爱罗 F16 同时登记，魂 F30 解除时我爱罗仍暂停世界，直至我爱罗 F38 才解除最后的暂停。该切片验证了实际原版双援重叠时钟；**不意味着任意攻防、同帧多个命中、致死或所有地图已验收**。
- CPU 原版资格仍由 `FighterAILogic.updateAssist` / `FighterAILogicBase.getAIByFighterState` 决定，Level6 对目标状态20 使用 0.5/10，常态 0；实际活跃对方 Assister 还会影响 `updateDefenseAI` 的目标抽样。现有 CPU oracle 仅具无另一活跃目标的 guard-target 边界，不把该边界或双人验证当作真正 CPU 验收。

复核：`BVN_MODE21_HOME=1 BVN_LOCAL_MULTI=1 node play/html5/tests/stock-title-to-local-fight.browser.mjs`（本地服务同 ticket 240）；另跑 `BVN_LOCAL_GARRA=1` 单援完整回归、34 项相关单测。
