# P0-04a：代表角色完整招式清单

**状态：** 认领中（分片 A/B/C1/C2/C3a-b/C4/D1/D2a-b：双队/首击、专属招表、一护鬼步/共存、两露琪亚桥接双援助与跨变身归属已验；其余仍在核验）

**认领方：** Dot-03a（独立云端协作者，2027-01-01 21:54 UTC+08:00；03b 已完成，当前仅本票）

**依赖：** P0-01b、P0-01c、P0-02a、P0-02b、P0-02c、P0-03a、P0-03b、P0-03c

**要交付：** 确定可完整交付的有限阵容，为玩家每个受支持角色提供真实出招表及完整操作。

**原版/现有证据：** 原 R-rukia、R-rukia_shijie、R-ichigo、R-sasuke、R-naruto 等候选；CAT-F。

## 验收

- [ ] 选择至少三种同队合法原ID，能组两支合法队并覆盖近战、远程、持续/多段、投技、必要技能、变身/援助；按源标签逐一列出可达 G/A/X，不将候选当已完。
- [ ] 用正式入口至少一次每个合法招式/派生及关键正反面边界；只补功能所需角色；未验证和缺素材明示，不能开放不完整角色作为已支持。
- [ ] 真实跨角色组合、左右席位、来自同一共用战斗规则。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与实证

- 基线 `fe45f764`：01b、01c、02a、02b、02c、03a、03b、03c 均已标记验收通过发布。以真实默认入口和原标签完整性选最小合法三人阵容，先做逐项证据清单，缺失或未验不冒称已支持；不扩展至全角色。

### A：三名原版可选角色，两支合法三人队

普通一护、义骸露琪亚、始解露琪亚是三个**独立选人 ID**，不是三个皮肤；后两者来自同一 SWF 的不同根帧。本票选择他们而非扩展全角色。默认 1P 键位：W/S 上/下，A/D 左/右，J 攻击，K 跳，L 瞬步，U 技能，I 必杀，O 援助；横方向+J/U 需要双方原身体已暖、朝向正确且近身才能摔。下列是按原签名整理的**动作索引**，不是把训练中复验的招式一次性放行到 TEAM。

| 选角／原控制器 | G：地面普通及方向技 | A：空中 | X：投／必杀／特殊，与原本不具备的动作 |
|---|---|---|---|
| 普通一护 `ichigo`，外 F2/#642 | J→J→J，无第四段；S/W+J 为砍技1/2，U、S/W+U 为招1/2/3。招1是独立弹，不按站位伪造命中。 | K 起跳/二跳，J F87、U F103；普通形态无空 I。空 J 可依源授权再接 U。 | 横+J/U 摔 F405/447；I、W+I、S+I 为 F486/617/671；J+K、S+J+K 花300气分别到原卍解、半虚形态，不代表另外放行两名全招角色。详见 [G](../issues/040-r-ichigo-g.md)、[A](../issues/041-r-ichigo-a.md)、[X](../issues/042-r-ichigo-x.md)。 |
| 义骸露琪亚 `rukia`，外 F2/#499 | J F149→178→204；S/W+J F251/302；U、S/W+U F337/385/440；无 J4。 | K F48 起跳，J F86→92、U F111、I F635；F63 普通下落与 F317 技能下落授权不同。L 地/空耗20/30。 | 横+J/U 摔 F480/510；I F543、S+I F726，多段与钢体；无专属 W+I。J+K 从 F1077 接始解原演员。详见 [G](../issues/044-r-rukia-g.md)、[A](../issues/045-r-rukia-a.md)、[X](../issues/046-r-rukia-x.md)。 |
| 始解露琪亚 `rukia_shijie`，外 F3/#952 | J F151→178→212→246；S/W+J F292/353；U、S/W+U F399/442/492。 | K F53 起跳，J F87、U F111；原 F95 授空 U；L 地/空耗20/30。无空 I。 | 横+J/U 摔 F532/557；I、W+I、S+I F593/682/798；S+I 随距离呈现不同实有效多段。独立选角不需要先变身；没有再卍解标签。详见 [G](../issues/056-r-rukia_shijie-g.md)、[A](../issues/057-r-rukia_shijie-a.md)、[X](../issues/058-r-rukia_shijie-x.md)。 |

**正式入口回放。** 无参数首页 → 小队模式 → 对战电脑 → P1「一护／义骸／始解」、P2「始解／一护／义骸」；每边重复触摸同一角色未录入第二次。选原辅助魂／我爱罗、现世、双方排序。核对加载器的真实 media-handoff：六个席位缓存键各不相同，跨席位同 ID 允许、同席不重复。首发实际键盘移动与 J、CPU 自主迎击，一护 F131 扣40、始解 F155 扣30；两边 HP 都减少，HUD 归各自选人键，现世原场景中观察到露琪亚实绘158次、非循环 Web Audio 播放43次（计数是一次回放记录，不是固定帧数要求），无页错及外网请求。

**复验。** 静态服务器指向 `play/html5/`，在该目录运行 `BVN_PREVIEW_URL=http://127.0.0.1:8811/ CHROMIUM_PATH=/tmp/chromium BVN_TEAM_BATTLE=representative-roster node tests/stock-team-selection.browser.mjs`。相关纯逻辑 `node --test tests/stock-team-selection.test.mjs` 4/4。详见[两个原角色包的签名表](../../../../reverse/05-fighter-actions.md)。

**边界。** 本回放不是六名角色、全队继任、整套 TEAM 招式或全体对阵证明。训练默认入口已有独立原证的动作沿用原票逐项记录；仍需按角色复核招表、派生和明示缺件。普通一护独立鬼步 `snd_ghost_jump` 主 SWF 音源没有登记，不能拿瞬步声代替或据此宣布通过。共通 O 在可行动与受击爆气不是同一动作，亦不把选了辅助当已召出。未改变任何旧角色票状态或新增全套准入。

### B：默认训练出招表补足真实角色差异

原暂停 MOVE LIST 位图 #2219 使用普通一护示例，并不反映义骸无上必杀／拥有空必杀、始解四连击／无新变身等差异。无参首页进义骸训练、实际 Esc→W→J 开原菜单，旧版本回归断言「Representative reference is absent from live move list」失败。增加原图旁的可读专属说明；不修改签名位图，不重写原暂停时间轴，不把通用示例当成全部角色动作。仅签名默认训练的三个代表形态实际打开原 MOVE LIST 时显示；退回、继续、退出或不在核验形态时移除，义骸真实 J+K 变身后按当前 #952 而非旧选择显示。横屏原画及中文索引并排可滚动，窄屏在原画下方正常滚动，不盖住原 BACK。注明默认 P1 键位（非硬改配置）、真实派生成本、禁用动作、当前实际入场范围。

- 实测无参入口独立普通一护、义骸、始解；Esc、W/J 真实菜单输入，各自的标签、地空必杀／变身差异及 DOM 实际可见，原 #2219 绘制记录仍在；义骸 J+K 原变身至 #952 之后重开确认始解专属表；真实触控 BACK 及物理按键返回/退出菜单恢复战斗，未改变状态机。三场回放均退出 0。
- 启动静态服务器，运行环境 `CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8814/ BVN_REPRESENTATIVE_MOVE_LIST=1`，分别命令 `BVN_DEFAULT_ENTRY=1 node tests/stock-training-fight.browser.mjs`、`node tests/stock-default-rukia-training.browser.mjs`（含真实变身）、`BVN_RUKIA_SHIKAI_DIRECT=1 node tests/stock-default-rukia-training.browser.mjs`。可用 `BVN_REPRESENTATIVE_SCREENSHOT=<本地前缀>` 记录实际布局。Node 三个相关菜单/选角测试 16/16：`node --test --test-concurrency=1 tests/stock-practice-pause-state.test.mjs tests/stock-training-pause-controller.test.mjs tests/stock-team-selection.test.mjs`；新模块按已审 SHA 注册，`python3 tools/rebuild-offline-inventory.py --check`。
- 鬼步复核：用户授权的同一 `assets-original.zip`（65,699,574 字节，SHA-256 `ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14`）只有398个非目录文件；原主 SWF 内嵌 `snd_ghost_jump` 未提供，无另授权原件。纯表现缺件不意味着机制可免验，参照总计划§5.4功能/表现分验，后续仍要恢复真实鬼步机制，不伪造或替换原声；不勾原041等历史票。

**剩余：** 逐项源标签/正式默认入口、共享鬼步机制、义骸/始解主动援助支持或源级明确拒绝、TEAM 代表跨角色操作覆盖与所有验收仍需核对。B 未改变战斗准入，不因新增文字招表标整票完成。

### C1：普通一护现世主地面 S+L 鬼步（功能通过／独立原音缺件）

不是普通 L 瞬步。原主代码 `FighterKeyCtrl.ghostStep` 在地面读 S+L；`FighterMcCtrler.renderFloorAction` 于防御等动作输入后轮询 `allowGhostStep`，`doGhostStep/startGhostStep/renderGhostStep/endGhostStep` 扣气60、精力80（`hasEnergy(80,true)`，不足但未透支允许一次），面向目标后原 `move(8,0)`、原「走」F10，禁止受击和允许穿身，12计数后第13次动画回调释放。原 `EffectCtrl.ghostStep` 仅 render/animate 当前演员、停通常世界、隐藏地图显示原定义黑幕；`FighterEffectCtrl.ghostStep` 原蓝 RGB 偏移 [0,0,255]，复用已有真实像素变换与残影采样/衰减。退出恢复原 idle/朝向/受击以及对手操作。缺失的主 SWF 内嵌 `snd_ghost_jump` 完全不替代、不合成。

- 旧版真实无参训练现世物理 S+L 后气仍300，红测预期240失败。修复后两次独立实际 S+L，原位置 374.1→474.1（精力100→20，气300→240）、474.1→574.1（精力20→0触发首次透支，气240→180），各13次动画回调。原「走」真实画、黑幕实际不透明黑像素425139/421726、蓝残影可见像素2207/2186（一次回放计数），并实际按另一席方向键确认原世界、第二席位置和帧冻结、无碰撞；第三次持续透支时气/位置不变、世界没有冻结，真实方向键恢复对手移动。
- 正面/反向初始位置、精确气60／精力80、气59、已透支不足、错误角色/席位/形态/地空/并按其他动作、伪造所有权收据拒绝等补充独立 Node 边界；共享世界/守备/影子测试共25/25通过。普通默认训练回放独立仍通过真实双席移动、F131扣40、回血至1000，更新招表回放通过；离线清单 `0b438054a0b1330a1c64b803a2f3b6282529d6b28dd051939330dbf78ee15de3` 已核。显式测试输入仍走无参原入口，非直接造状态替代实测。命令：`CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8818/ BVN_DEFAULT_ENTRY=1 BVN_REPRESENTATIVE_GHOST_STEP=1 node tests/stock-training-fight.browser.mjs`；Node `node --test tests/stock-first-ghost-step.test.mjs tests/stock-training-world.test.mjs tests/stock-guard.test.mjs tests/stock-ground-dash-shadow.test.mjs`。
- 本片只准入已有空瞬步签名训练资源下 P1 普通一护、鸣人对手无攻击／辅助进行的现世主地面；其他来源、原鬼上 W+L、空中 S+L、活跃对手/辅助共存及其他角色情形仍待验证/实施。原 W+L 源普通 dash 輪询早于 ghostJump，尤其要核对先付成本、拒绝和空中恢复状态，不能当普通 L 的变体。原声纯表现缺件按功能/表现分验记录，不勾旧041等票。招表同步已验地面 S+L，未验空中／W+L 不标为已支持。

### C2：普通一护鬼上、鬼下与普通瞬步的真实支付／跳数次序

源 `FighterMcCtrler.renderFloorAction/renderAirAction` 先轮询普通 `doDash/doDashAir`，再轮询 W+L `doGhostJump`；S+L 时 `FighterKeyCtrl.dash()` 明确拒普通瞬步，空中 `doGhostJumpDown` 不多收普通费用。普通地面先扣20体力；空中有原授权且剩余跳数≥1时先扣30并清零。鬼上再扣气60/体力80、跳数减1，`move(0,-12)`、阻尼0.1、原「跳」F59主帧保持而子帧继续。鬼上13次动画回调结束保存当时 vy、重新设阻尼 -vy/10；地面开始时原控制器仍记地面，`endGhostStep→idle()` 恢复2跳、首帧站立，下一普通空轮询进入F69；空中开始时保留真实剩余/负跳数。鬼下 `move(0,15)` 原「落」F69，按独立源 `GameLogic.isTouchBottomFloor` 严格 y>playerBottom 提前释放（不同于 isInAir）；下一真实落地回调恢复。鬼步拒绝时保留已有普通瞬步路径，不双付或冻结世界。

真实无参现世训练：
| 实际输入 | 普通预付 | 鬼步跳数入→出 | y入→出 | 动画回调 / 结果 |
|---|---:|---:|---:|---|
| 暖地主体 W+L | 20 | 1→2 | 570→439.8 | 13，正常恢复漂移/碰撞 |
| 真 K 一跳后 W+L | 30 | -1→-1 | 541.5→406.5 | 13，允许一次透支 |
| 真 K 后双触点 S+L | 0 | 1→1 | 541.5→577.5 | 3，真实主地面严格超出触发提前结束，随后正常落地 |
| 真实二次 K 耗尽跳数 W+L | 0 | -1→-1 | 447.15→316.95 | 13，未多扣30；其后强按 K 不伪造第三次跳，实际落地 |

四支鬼上/鬼下实扣60气，体力按80与应有普通预付（20/30/0）结算。另实际地面鬼上结束精力0但未透支时再次W+L，正常空瞬步允许一次透支而鬼步资源拒绝；真实F34/35、世界继续且气不变。每支原世界/对手位置与帧冻结、无碰撞、结束恢复原受击开关。真实原跳/落位图和黑底/蓝残影像素：地面鬼上残影蓝1603、一次K后1724、两次K后1658；鬼下短动作观察黑422718、蓝1766，不把自然较短的生命周期冒称完整13回调。实际 C1 地步回归另行复验。

**复验：** `CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8823/ BVN_DEFAULT_ENTRY=1 BVN_REPRESENTATIVE_GHOST_STEP=vertical node tests/stock-training-fight.browser.mjs`；同命令改 `BVN_REPRESENTATIVE_GHOST_STEP=1` 重测 C1。相关源单测/共享跳跃、守备、影子、世界41/41：`node --test tests/stock-first-ghost-step.test.mjs tests/stock-training-world.test.mjs tests/stock-guard.test.mjs tests/stock-ground-dash-shadow.test.mjs tests/jump-preview-state.test.mjs`。新旧运行时离线清单 `39de4ce668201c94b6eb8aa1301f58807b5c30063805890fbcd950655f15c303` --check通过。玩家招表同步已验功能。

**仍有限制：** C1/C2 同一正式入口范围，仅签名普通一护对中立鸣人、无进行援助、现世平地/自然空中。源对手可有真实活动，且地面/空中还有其他授技边界，后续需补共存，不能把限制视为原规则。源走 F12/F20 的 `FighterEffectCtrl.walk()` 在鬼步中调用独立 `ghost_step`（用户原 effect.swf 内 symbol313 / `snd_ghost_step`），未提取登记本效画音；不同于缺失的主SWF `snd_ghost_jump`。后者静音缺件保持明示，不能用前者冒名替换；前者已授权原素材，后续补真正对应原台词/画面，不勾原票。

### C3a：授权原件独立鬼步效果的可复现提取（仅素材阶段，未冒称接入）

核对原 #642「走」F12/F20 调用 `FighterEffectCtrl.walk()`；`_inGhostStep` 时不是普通随机步声，而是独立 `EffectCtrl.doEffectById("ghost_step",x,y,direct)`。原 `EffectModel` 为 `XG_ghost_step`、混合模式 add、声音 `snd_ghost_step`；和缺失主 `snd_ghost_jump` 不同。使用用户授权原 ZIP 内唯一 `assets/effect.swf`（5,195,297 bytes，SHA256 `4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc`），不外取游戏媒体；复用项目固定开源 [FFDec 26.6.0](https://github.com/jindrapetrik/jpexs-decompiler/releases/tag/version26.6.0)（jar SHA256 `3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3`）与现有静态投影，逐原形状独立 SVG 注册与 PNG 几何，取 Flash BitmapData 整数裁切。两次云电脑独立提取（中间环境完整重置、重新拉取与物化）对应四类哈希完全相同。

- 真 #313 原 Sprite SHA256 `42d35ab5884a6ff74d762558d36d0bd2339ba6728453b9867cb69af5e351580d`，16原帧、原缓存15（EffectVO 不缓存最后一帧）；Shape 282–312 偶数序列，原仿射 (13977,0,0,13977,-880,-810)，全部缓存单元49×43、偏移(-44,-40.5)，atlas 255×135/14,797 bytes。逐原图实际查看蓝色独立效果，合并 RGBA SHA256 `0981aef609e0e069e103103a6ca3384728a651a6f71c2510a3b1ce2eddd8462b`，PNG `0e9dbc7c07fe0859e95baa34364a6080d10bdf1967e7a013e88d32a90ee4c95e`。
- 真 #21 `snd_ghost_step`，原 MP3 payload SHA256 `c906409e4d6b4f3957bcab254adf5271fdf1bd781d8c7083eddd0f8b4ca162ef`；原 DefineSound seek1671、22050 Hz、1声道15968样本（约0.724秒），按原字段解码剪取而非合成；ffprobe 确认 pcm_s16le/原样本与声道。WAV 31,980 bytes SHA256 `f3d2101ecb5001ff8ae8da886a2502b88d546291c0063c045f8b8c46142d0df7`。manifest 3,259 bytes SHA256 `95c6860e08016c99ac7b1d6fd545c3e8ca83ceb42b38188e2c01039c2fbffc46`。
- 可复验：在 play/html5 下 `python3 tools/export-stock-ghost-step.py <已授权effect.swf> <项目签名FFDec.jar> <新私有输出目录>`；脚本对源、类、形状、矩阵、原样本、成品 SHA 和每块 RGBA 一致性均 fail closed。仅登记三件派生原素材及脚本，不提交整个ZIP/SWF/工具。离线清单额外登记三个签名文件，未改实际战斗路径。

**下一阶段 C3b：** 保留源“鬼步独立表现”与“缺件主音”区分，真实接入F12/F20的源触发、独立EffectView时序/多个实例、Canvas add 和真实PCM、坏包/非鬼步/静止/拒绝负例、释放与返回标题实验。C3a 是独立提取验收，不能代替实际战斗验收，本票仍认领中。

### C3b：独立原鬼步效果实际接入、源钟与清理

C3a 提取三件已签原素材按 manifest / PNG / WAV 三重 SHA 验证、真源几何校对，坏包只停止该纯表现效果，真实鬼步机制仍执行，不借普通瞬步/脚步音替代。普通一护独立源 ghost_step 仅对真正原鬼步走 F12/F20 的已拥有动画回执触发；一次一个固定起点、实际朝向和 #313 add 混合，原 EffectVO 缓存15帧但 EffectView.start/renderAnimate 初始 F1 两次，末索引自动移除前不画，实际可见F1..14，独立效果钟早于鬼步演员自己的动画回调。原 EffectCtrl 前向遍历删除后仍增索引，保留后继跳过一次；尾部独立存在于鬼步结束之后。原 snd_ghost_step #21 为这一效起始播放，直接复制已签 WAV 中 PCM16 样本至 WebAudio 浮缓冲以保持逐样本一致；主 SWF snd_ghost_jump 仍无授权源、仍静音，不冒用#21。

- **红→绿：** 旧版本真实默认现世鬼步 F12/F20 实际 WebAudio #21 次数0（应2），回归失败。接入后真实物理正常走无该音/画，走到对手附近后 S+L 穿身向右，再次 S+L 真实向左；各 F12/F20 各一次#21。四次源节点均 running，均1声道22050 Hz / 15968帧；实际回读浮缓冲转回原16位样本的 SHA256 全为 6b63eaadc98b3331a3e1cae4b378bd7f1a3695c7650d30efa665dc70d805a4af，等于用户授权源PCM raw。实际 canvas drawImage 观察246次 add 原 atlas、方向正反、49×43单元与F1..14；不凭状态回执代替音画实证。
- 首次两实例实际独立钟38/46入、53/62退（原15/16间隔，前向删除跳过后继一次），退出鬼步后仍真实尾效。实际Esc暂停，特效实例和钟保持，恢复不重播；已透支第三次拒绝、不新增音画；带仍活尾效真实进原标题确认，返回后无旧绘制或声音启动。坏包冷入口拦截/损坏原WAV，确认真实鬼步继续、available=false、PCM和画次数0，未伪造主音或独立效果。
- 复验：静态 play/html5，CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8826/ BVN_DEFAULT_ENTRY=1 BVN_REPRESENTATIVE_GHOST_EFFECT=1 node tests/stock-training-fight.browser.mjs；坏包用 BVN_REPRESENTATIVE_GHOST_EFFECT=missing。node --test tests/stock-ghost-step-fx.test.mjs tests/stock-first-ghost-step.test.mjs tests/stock-ground-dash-fx.test.mjs tests/stock-training-world.test.mjs tests/stock-guard.test.mjs 28/28，通过原缓存尾序、签名所有权路径、完整 PCM 无量化与坏头拒绝等。另真实同一默认入口 BVN_REPRESENTATIVE_GHOST_STEP=vertical 复验鬼上、鬼下、普通空瞬步回落均没有本地面FX spawn；新运行时模块独立注册，离线清单 b0aebdc41b11632f39be6c8d6cc3df4b4033d8ad74387e3db52f5368bf287156 已核。

仍仅同一已签普通一护训练地空机制及此地面独立原效果；活跃对手、援助共存、代表其余角色/其他模式和主动援助等需后续真实验收。缺失主音保留到原资产可用，不修改原279票。


### C4：普通一护鬼步与活跃第二席、已召援助及持续 Buff 共存

按原 `EffectCtrl.render/renderAnimate/ghostStep` 的 just-render 列表，世界普通演员暂停不等于只准中立对手，也不等于暂停所有 EffectView；`FighterMain.render` 仍运行独占演员的 buff、钳 FZ，`renderAnimate/renderFzQi` 仍按 .2 回气。因此移除只准 P2 move、没有辅助、没有魂 buff 的人为限制；保留已独占的援助演出拒新鬼步。继续复用签名 actor/Gauge、Kon 交互和独立效果时钟，并保持鬼步期间普通演员及命中步进冻结。

- 红：无参默认 Ichigo/Naruto/Kon/Garra 现世物理 P2 Numpad1 进入真实攻击 F129 后 P1 S+L 被旧特判拒绝，气仍300而非240。绿：实际 P2 F129 冻结（帧、位置、FZ、世界 tick 均不动，无新增接触）、结束后恢复原 F130；实际 P2 攻击结束回待机。另一席真实走近99后，可信触控 O 召魂，P1 W+L 进入独占；魂 F2 帧、位置不变，原独立 portal age1→6，P1 FZ .2→1.2。鬼步释放后魂恢复原 F15 cut-in，实际新 S+L 拒绝、不耗气，原 F30 解演出、F63 扣10、F69 buff。活跃 buff 内真实再 S+L，独占主人 buff 剩余 299→275（24真实外层渲染），其持续效果跟随主人 x/y，魂恢复至 F101 移除。258 次魂原图 Canvas 绘制，源声音 #19/#44 实际各一次，实际原音序列识别 [20,8,19,44,20]；不是只读召唤事件。
- 同一默认入口单独魂回归先实测原声启动数为0（即使收到源 F37/F62，不能因此冒称播放）。复用既有标题/BGM 可信手势解锁的 AudioContext 给本魂按源ID播放；独立源/音量/停止和借用者释放，不关闭共享 owner。普通瞬步 #18 与独立鬼步效果 #21 同用移动音频 context，ID 与原 PCM 保持独立，不把 #21 冒作缺失主音。独立默认魂回归真实触摸、99距离、F63扣10、F69、F101、23原动画格、六个源声实际 start、120回调复位及退出标题全部通过。补充借用 owner 延迟、取消、retire、仅停自身源不关闭公共 context 的 Node 验证。
- 复验：`CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8848/ BVN_DEFAULT_ENTRY=1 BVN_REPRESENTATIVE_GHOST_STEP=coexist node tests/stock-training-fight.browser.mjs`；独立 `BVN_DEFAULT_ENTRY=1 node tests/stock-training-kon.browser.mjs`（同服务器设置）；`node --test tests/local-round-audio-sfx-gain.test.mjs tests/stock-mode40-shared-audio.test.mjs tests/stock-first-ghost-step.test.mjs tests/stock-training-kon-world.test.mjs tests/stock-training-garra-world.test.mjs tests/stock-training-world.test.mjs tests/stock-ghost-step-fx.test.mjs` 35/35。同默认入口 `BVN_REPRESENTATIVE_GHOST_EFFECT=1` 再验原 #21 四次实际 running PCM 完整 SHA256 均 6b63eaadc98b3331a3e1cae4b378bd7f1a3695c7650d30efa665dc70d805a4af、242次实际原图绘制、F1..14、38/46入及53/62退、拒绝/暂停/返回标题全部通过。修正旧魂浏览器测试的控制可见断言：默认真双辅助的 P2 Numpad6 应显示，旧查询单辅助入口仍隐藏；爆气键均保持旧未准入隐藏。离线清单 eb1a77e3af1383343882c78b67020b2642a522e0c3d740bd9a6d36d3b8723f26 核验通过。

范围保持签名普通一护现世，以上仅验证 P2 J 与 P1 魂、真实 cut-in 和 buff 共存，不把其他助手、其他攻击/席位、TEAM 或义骸/始解整招冒称验收；此前 C3b 原独立音画正常，主 `snd_ghost_jump` 仍缺授权源静音。下一阶段优先代表露琪亚真实主动援助、跨席与逐项源动作，原279票状态不变。


### D1：两露琪亚默认训练的真实主动魂援助（P1 独立召唤、原伤、气槽、普通攻击增益）

义骸与始解原为同一 P1 默认训练宿主的不同独立选人作用域；旧宿主真实选择并加载魂/我爱罗六件资源，却只有受击 O 爆气，无主动魂。红测真实无参现世义骸走至合适距离，物理 O 后实际无 kon-summon。按原 FighterMcCtrler.renderAssist（站立/防御 actionState 0/20、地面、FZ≥100，先清0再 ADD_ASSISTER；万解优先）和 FighterMain.renderFzQi（每真实动画回调 +.2，普通世界回调 Mode40 复位），直接借用已签普通一护训练的 Kon lane、原图、原声、Type2 命中盒。不用原辅助拿受击爆气代替。仅持有真实 Mode40 Rukia 选人资源且为签名魂的宿主拥有声音收据；假对象或其他役不准入。HUD 复用原助手槽，仅展示实际当前可主动使用的 P1 魂，未假装 P2 我爱罗已接入。黑幕独占演出由原 Kon 源控制，帧、FZ 与对手冻结，声音借同一可信手势标题 context，退出只停止本源。

- 义骸 #499 真实键盘 O 与直接始解 #952 真实可信触屏 O：各先真实 K 跳起后按 O，FZ满100、未召唤；落地暖站立后实际 O 召魂、FZ 100→0/0.2、无精力支出；F15–30 独占切入，实际双席 J 被冻结；F63 源碰撞扣10（P2 1000→990 且进入原1033受击），F69 1.3倍率、F101移除，训练真实回调 FZ再回100。最终两场各205次真实原图 Canvas drawImage，各原声 #20、#8、#19、#44、#20 依序一次且 AudioContext running；真实 Type2 命中独立 PCM 22050/16128 每场一次；本体原普通 J 命中源 power30、实扣39，真实受击/HP、并非只显示 Buff。源原伤按 AS3 HitVO.getDamage 截断，原 power 留给 Qi/受击分支；此片验证普通中立 J，只在原实际非防御普通 debit 与源 power 一致时提取实际倍率，不把尚未合证的钢体、防御/破防费用/特殊多段、其他持有角色、魂与我爱罗并发等宣布完成。
- 受击 O 独立真实义骸回归：原 Naruto F132 扣20、Rukia F854 受击才进入原爆气，42回调期间 P1 气200、体力0、FZ始终100且没有魂召唤，真实扣50、原音样本21572/31505各一、59原图、85390独立黄色光晕像素，原飞行恢复和正式退标题全部通过。不能把爆气替换为主动 O。
- 直接始解触控测试先遇到浏览器22ms采样遗漏单回调而误判未命中；真实完整保留 trace 显示 F63→P2F1033/990，按完整窗口回读后真实始解通过，而不是用模拟位置重现。正式入口测试结构保持，无查询参数或直接造状态。
- Node 46/46：`node --test tests/stock-rukia-naruto-practice.test.mjs tests/stock-training-kon-world.test.mjs tests/stock-kon-assist-state.test.mjs tests/stock-kon-owner-power.test.mjs tests/stock-kon-assist-contact.test.mjs tests/stock-kon-audio.test.mjs tests/stock-mode40-shared-audio.test.mjs tests/local-round-audio-sfx-gain.test.mjs`。实际 canonical 静态入口服务目录 play，`CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8855/html5/ BVN_RUKIA_ACTIVE_ASSIST=1 node tests/stock-default-rukia-training.browser.mjs`；始解触屏另设 `BVN_RUKIA_SHIKAI_DIRECT=1 BVN_RUKIA_TOUCH=1`。原义骸独立回归 `BVN_GIGAI_BURST=1 node tests/stock-default-rukia-training.browser.mjs`（同 URL/Chromium 配置）。普通一护原默认 Kon `BVN_DEFAULT_ENTRY=1 node tests/stock-training-kon.browser.mjs` 独立真实回归仍通过（触控、实际 F63→F69→F101、23原演员格、6真音源、120回调复位及原标题）。离线清单 `c503414732586acade69078cf0ae58fdf0cdf6c31b9c745ce3032947f27cfc4e` 已验。

仍需核对真实变身跨形态的持续 owner 归属与同一票所需跨席操作、P2主动援助/必要原素材、增益特殊及防御源边界，以及已有 G/A/X 的实际历史证据矩阵。本片不改变原279票状态，也不关闭本票。


### D2a：真实魂存在时义骸→始解，保留主人 Buff、区分新形态 HitVO，并验证清场

原 `FighterEffectCtrl.startWanKai → EffectCtrl.wanKai` 只注册 justRenderAnimate；普通逻辑冻结，FighterMain.render 因此不调用 FighterBuffCtrler.render（该 hold 5秒是300次真实主人 render 而非动画回调），但 renderAnimate/FZ 及独立 EffectView 继续走。更关键：原 `decompiled/fighters/rukia/scripts/rukia_fla/MainTimeline.as` F3 重复 defineAction("k1", power30 等)；`FighterHitModel.addHitVO` L62–68 new HitVO 并覆盖 id，`HitVO.powerRate` 默认1；原 `FighterCtrler.doWanKai` 只切 MC 根帧，非 attackRate setter。主人已持有的1.3属性和 buff 仍保留，但新注册形态 HitVO 普通J先按1实际30；新的魂 F69 重新写 attackRate setter 刷新当前 HitVO 后才实际39，过期写回1。实现保持真实 source owner 与已定义地面动作，不虚构原倍率跨新注册表。

- 红：D1 无参默认义骸实际召魂并在F69后真实 J+K 进入变身，独占切入期间原主人 buff 被错误消费，断言失败。绿：实际134次独占外回调内，旧#499→新#952原开场，Kon 普通演员固定F72且位置不动、第二席真实帧/位姿/HP固定；主人 buff 剩余294→294不消耗，独立 sustain age3→69、施术者FZ实际约11→24.2（只动画回复、不提前恢复训练FZ）；实际原标题源变身特写、[4,330,651] 三原声音效播放通过。
- 完整链：同一原魂恢复至F101，变身后实际新中立J原 power30→实扣30（owner buff仍1.3而新 HitVO rate1），实际 P2 Numpad1 对新#952 命中扣20到980，证明 P2 未得到 P1 属性。新形态真实 FZ 满100后再按 O，实际召同 P1 魂，F69 写回 attackRate1.3/resumeValue1（不堆叠）；第二个原效果完整播放 #20/#8/#19/#44/#20，第一、二次原音合计十次，全部 running；实际新中立J扣39，真实主人时钟过期后本体再次扣30。第三次实际 O 召出新形态魂时仍可正常暂停，经真实原菜单返回标题（并非干净空场先离开），后续900ms无旧原图或旧声音启动；实际记录共11个魂源音启动。
- 复验：静态服务目录 play，`CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8858/html5/ BVN_RUKIA_ACTIVE_ASSIST=transform node tests/stock-default-rukia-training.browser.mjs`。真实默认 P1 O→J+K→双席 J→O→实际倍率→原菜单返回；相关 Node `node --test tests/stock-rukia-naruto-practice.test.mjs tests/stock-training-kon-world.test.mjs tests/stock-kon-assist-state.test.mjs tests/stock-kon-owner-power.test.mjs` 23/23。另 `BVN_RUKIA_ACTIVE_ASSIST=1` 同默认入口分别真实义骸键盘、`BVN_RUKIA_SHIKAI_DIRECT=1 BVN_RUKIA_TOUCH=1` 直接始解触控，均 F63扣10、实际各205原图、源声5次及 Type2 hit PCM1次、普通J39、FZ100恢复并退出0。离线清单 dbe693c0652bca398a1a77d7e1c93c64bec1eb7cc01a68bc6dc10a08a6882411 已验。

本片补足真实变身跨形态主人资源与新招、P2真实普通反击和活动魂清场，尚未验证对称主动 P2 Garra、其他援助组合/防御特殊倍率及代表角色全部 G/A/X 正式入口。下片优先 P2 Garra 共享原签引擎、真实双席召唤及两形态被实际攻击。仍不关闭本票或原279票。


### D2b：两露琪亚真实 P2 我爱罗与双席独立援助

红：同一无参默认义骸/鸣人实际选择并交接魂、我爱罗签名资源后，P2 实际物理 Numpad6 没有 source summon。接入既有独立 Garra lane、同一 P1/P2 原 FZ 时钟、原签名画/PCM，不复制一套角色或辅助系统。原角色站立身盒分别取已拥有的 #499 walk 与 #952 shikai host，虽源几何相同也不改用一护矩形；复制未授权 actor 或不暖/位置不一致拒绝签名 receipt。原 Garra F16/F38 独占、F44 #50 目标水平取点、同回调独立 child F2、子F7原 Type5 contact、F30子清理、F84根清理。原 `FighterMcCtrler.doHurt` 对 hurtType0/hurtTime2000：round(2000/1000×30)+HURT_FRAME_OFFSET3=63 hold，renderHurtAnimate 后置减一，真实第64个动画回调恢复；不是其它普通第一拳13回调。原同签 Type5 #679/#6 效画与独立 PCM，不以魂或普通拳声替代。

- 无参义骸#499，真实 P2 键盘 Numpad6；无参独立始解#952，真实 P2 可信触控可见按钮。双方 P1 FZ保持100、P2从0开始；实测F16–38期间真实双方 J 和 P1 O 被锁，P1未误召；F38后同席原 cooldown/活跃演员拒第二次。F44子确实取P1 x，F7真源身盒 x362.75/y525.5/宽21.663995361328126/高44.714630126953125；P1实扣50至950，P2仍1000，原 freeze24；分别F854→861/#499或F950→957/#952，实际受击年龄0..63共64、真实恢复及训练HP回1000；F30子/F84根清理。两场最终真演员/独立子 Canvas draw各190/81，原PCM source 10/8/27/53/6/10每场6次running；P2 120真实world回调补满FZ，两原 HUD 槽位实际都显示100，P1从未被误扣。
- 独立始解同场进一步真两席 O/Numpad6（物理P1+可信P2），各自 source 召唤 owner p1/p2、各自FZ支出；原魂独占30、我爱罗独占44实际外回调，另一普通助手帧保持且两角色FZ冻结，实际魂Canvas104格/独特portal PCM1；两独立原演出结束后仍活跃时真正从原菜单暂停及确认返回标题，后续900ms无旧Canvas绘制或声音启动。不是说双源所有同帧trade、任意站位防御钢体或所有低血碰撞已验，只承诺本已签两形态原站立非墙/非钢体/非爆气及上列确证。
- Node 40/40：`node --test tests/stock-rukia-naruto-practice.test.mjs tests/stock-training-garra-world.test.mjs tests/stock-garra-assist-contact.test.mjs tests/stock-training-kon-world.test.mjs tests/stock-garra-audio.test.mjs tests/stock-kon-audio.test.mjs tests/stock-mode40-shared-audio.test.mjs`（含复制假体拒绝）。真实 canonical play/html5 入口：`CHROMIUM_PATH=/tmp/chromium BVN_PREVIEW_URL=http://127.0.0.1:8863/html5/ BVN_RUKIA_GARRA_ASSIST=1 node tests/stock-default-rukia-training.browser.mjs`；直选始解加 `BVN_RUKIA_SHIKAI_DIRECT=1 BVN_RUKIA_TOUCH=1`。离线清单 f827725d020ee3bdb7ac16fbece8de09dd1e4d9fe35b7027547d5dc9640d1cb8 已验。

原旧诊断 query Garra 标题不构建：对 32fbddf 的精确 HEAD 原文件同样实际复现（非本片引入）；测试另加真正默认 Logo/UPDATE 无参入口，原旧单助手 query 的 P1 O 隐藏断言保持，默认真正双助手 P1 O 可见。实际默认一护 Garra 共用引擎回归先发现六声源启动0（并非因为有源事件就算播放），因此原一护 Garra 同样借用既有可信标题音频 owner，避免额外孤立实时音频上下文，原音资料/播放ID不改。真实 `BVN_DEFAULT_ENTRY=1 node tests/stock-training-garra.browser.mjs`（canonical http://127.0.0.1:8867/html5/ 同Chromium设置）已退出0：实际触控、源16/38→44/F7扣50、子F30根F84、FZ120、两原HUD及六个实际源音running全部复验。D2a 真变身/重新登记原伤 30→39→30、原 P2反击/真实退出也在 D2b 新双辅助代码下实际回归退出0。

现代表双方辅助实际功能与普通站立、跨形态 Buff 已有真实证据；P0-04a 仍需据既有原角色 G/A/X 单票逐项核对正式入口合法招式并汇总、补必要跨角色/左右席位，不把本片扩称全部组合/所有模式、未提供主音原资源或原279票状态更新。
