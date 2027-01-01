# P0-06b：电脑招式/技能/援助与难度

**状态：** 认领中（A：默认 Mode22 普通命中气量与高气中立合法续打已实证；余项继续）

**认领方：** 原 Dot（独立云端协作者，2027-01-02 00:47 UTC+08:00；目前仅本票）

**依赖：** P0-06a、P0-03a、P0-03b、P0-03c、P0-04a

**要交付：** CPU 会合法使用代表招式、技能及援助，判断攻击、反制、难度与场景阶段，无脚本假胜负。

**原版/现有证据：** CPU-2（部分）、CPU-1，原 ARC 关卡模型；不以有限一招闭旧票。

## 验收

- [ ] 真实决策触发近战、远程、地空/防御、技能和援助，有资源允许/不足及原版难度差异。
- [ ] 模式本来不采用某档设置时证明正确负例；闯关应用实际难度门限，回合/换人正确接管。
- [ ] 已支持阵容跨角色/场景至少一完整 AI 战斗；不能只让 CPU 固定出单一攻击。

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
