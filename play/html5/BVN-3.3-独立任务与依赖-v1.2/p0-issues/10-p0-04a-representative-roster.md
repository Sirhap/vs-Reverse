# P0-04a：代表角色完整招式清单

**状态：** 已完成（A/B/C1/C2/C3a-b/C4/D1/D2a-b/E/F1/F2a/F2b；三独立原角色的代表招式、派生、地空鬼步、跨席双援助及真实招表验收全部通过；原主鬼步音缺件保留P1，完整模式契约04b/05/07另验）

**认领方：** Dot-03a（独立云端协作者，2027-01-01 21:54 UTC+08:00认领；04a代表验收结束，不继续占票）

**依赖：** P0-01b、P0-01c、P0-02a、P0-02b、P0-02c、P0-03a、P0-03b、P0-03c

**要交付：** 确定可完整交付的有限阵容，为玩家每个受支持角色提供真实出招表及完整操作。

**原版/现有证据：** 原 R-rukia、R-rukia_shijie、R-ichigo、R-sasuke、R-naruto 等候选；CAT-F。

## 验收

- [x] 选择至少三种同队合法原ID，能组两支合法队并覆盖近战、远程、持续/多段、投技、必要技能、变身/援助；按源标签逐一列出可达 G/A/X，不将候选当已完。
- [x] 用正式入口至少一次每个合法招式/派生及关键正反面边界；只补功能所需角色；未验证和缺素材明示，不能开放不完整角色作为已支持。
- [x] 真实跨角色组合、左右席位、来自同一共用战斗规则。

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


### E：三个原独立角色的逐招功能证据矩阵（复用真实正式入口历史，不把未实现或模式门槛当成功）

身份源：`reverse/05-fighter-actions.md`、普通一护 `decompiled/fighters/ichigo/scripts/ichigo_fla/MainTimeline.as` 外F2/#642（comic_type 0），及 `decompiled/fighters/rukia/scripts/rukia_fla/MainTimeline.as` 外F2/#499、外F3/#952（comic_type 0）。原标签不等于实现；下表的 ✓ 表示此具体动作在仓库历史/本票中已有正常无参数真实导航、物理键/可信触控、实际作用及音画/恢复证据；不把旧票某一早期“尚未”覆盖后来真正闭合，也不把单元/诊断预览或其他根图替代真实独立直选。"待" 不能按完成计。通常对局胜败、所有地图/对手与任意同帧叠加分别属04b/05/07及P1，未混作本票验收。

#### #642 普通一护（Mode40 自然训练角色 P1 原鸣人对手）

| 行为/原源入口 | 正式原证及明确边界 |
|---|---|
| G：A/D 站走/停，J F127→144→164 | ✓ [039](../issues/039-r-ichigo.md) 的实键/触控跑、停、远空、真命中；[040](../issues/040-r-ichigo-g.md)「原地面八攻击及全部地面攻击派生闭合复核」，源40/50/70，真实正反和低血0复位。无砍4原标签，持键第三段退出，不由其他形态新增第四段。 |
| G：S+J F186、W+J F238 | ✓ [040](../issues/040-r-ichigo-g.md)「普通S+J」「普通W+J」及闭合复核：F201真80；F243/247/251真20/20/60，双方向原绘/PCM、远空与格挡/钢体。 |
| G：U F274、S+U F306/320、W+U F368 | ✓ [040](../issues/040-r-ichigo-g.md)「中立地面U」「普通S+U」「普通W+U」及闭合复核：原独立#107弹、内部checker与招21、斜上真实弹；正反80、守备及空挥。 |
| G 地面对地面授技 | ✓ [040](../issues/040-r-ichigo-g.md) F135→J2/U、F152→J3/W+J/S+U、F173→S+J/S+U/W+U、F328→U/W+U，真实原动作先前授、镜像与拒绝窗；F328中立U见 `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_DOWN_U_GROUND_LINK=1`。不存在任意越窗取消。 |
| A：自然 K/二跳、A/D 空移、S+K 屋顶下穿，空L | ✓ [041](../issues/041-r-ichigo-a.md) F54/59/64/74–79；自然二跳容量2、双向采样、主地不能下穿；空瞬步原30耐清跳预算、真实触控/反向键；空中普通/方向时序。 |
| A：空J F87=30、空U F103=80、F94 J→U | ✓ [041](../issues/041-r-ichigo-a.md)「正常训练原空U」「原单world同按优先权」「原空J/U低血」：真对地/空空、背守/正守破防、飞倒台层、原左斜弹/落地回归；F94真实接U独立弹不暗补第二次伤害；原14张地图的主地/自然可达空招路径有实证，不声明全部台层。 |
| A 落地及普通跳授 | ✓ [041](../issues/041-r-ichigo-a.md) F76→F127，K/空J/空U/空L/高台S+K五入及F75、W+J负例；F69自由落下、空攻预算/同按优先已验。✓ **F1补证：** 原F259（W+J）和F383（W+U）`setJump()`，旧 [040](../issues/040-r-ichigo-g.md) 的明列边界已由本票实际消耗源授（下一世界F54→F59），物理K/可信触、成功/早按/J+K拒绝、原资源及原声画真实通过，详见F1。 |
| X：方向J/U 投 F405/447、地L F34/35 | ✓ [042](../issues/042-r-ichigo-x.md)：两投先0捕捉→50/150，近允许/远回普通、方向待定体与防御旁通；地瞬20耐/影/原F49退出，站走/砍3 F173/上U F383四源入口，F35三必杀取消均真。 |
| X：I F486、W+I F617、S+I F671 | ✓ [042](../issues/042-r-ichigo-x.md)：原小小大弹80/80/240、上斩250、伸长450；原耗100/100/300、实切入/独占与真实近远、签原声/恢复；原F35→I/W+I/S+I、F135→I、F152→S+I、F259→W+I、F328→I/S+I及窗外拒绝。 |
| X：防 S F753–756/759，S+J 白钢，O | ✓ [042](../issues/042-r-ichigo-x.md) 前防/背打/低耐破防、守势授权、钢体13HP/8耐；站立O魂和受击爆气区分、50伤/100气/100耐/42外回调。当前C4补真实魂与另席活跃动作共存。原comic_type=0，不把鸣人的受身替换成死神爆气。 |
| X：J+K F1001，S+J+K F1101 | ✓ [042](../issues/042-r-ichigo-x.md) 合法300真变身见#1168/#1855原新形态、开场和后续已验代表招/受伤，不能算额外两角色整套已生效。没有 W+J+K 对应的万解W标签，不用其他一护根图替换；没有#642独立空I，041实际空I拒绝。 |
| 共通独立鬼步（S+L 地/空下，W+L 地/空上） | ✓ C1/C2/C3b/C4 原源条件、实际支付、独占运动和恢复、透支拒绝/普通L fallback、原独立效果 F12/F20真实RGBA/PCM、P2普通攻击及魂共存。**纯表现缺件：** 主 SWF `snd_ghost_jump` 未提供，不能用已签#21替代；曾经041未完成音效状态不改。C1/C2仅所证原动作入口，不外推一切攻中取消。 |

#### #499 义骸露琪亚（真实无参独立直选 Mode40，非变身后/非始解代演）

| 行为/原源入口 | 正式原证及明确边界 |
|---|---|
| G：A/D 站走/停，J F149→178→204 | ✓ [043](../issues/043-r-rukia.md)、[044](../issues/044-r-rukia-g.md)闭合表：实际30/30/80、释放断链、双面接触/远距空挥、正防、破防、低血0训练生存；无砍4源标签。原#499身体、原图/原PCM。 |
| G：S+J F251、W+J F302 | ✓ [044](../issues/044-r-rukia-g.md)：F266跨身60、F306和310各60，实际远空/镜向守势与破防、源上挑、同帧边界，不因单次命中复制第二击。 |
| G：U F337、S+U F385、W+U F440 | ✓ [044](../issues/044-r-rukia-g.md)：F341 100、F404原type11抓30绕防、F445 130，对站/空真实体、空挥/背打/低血、原重效/落地/声音。 |
| G 原地面对地面攻击派生 | ✓ [044](../issues/044-r-rukia-g.md) F157→J2/U、F184→J3/W+J、F216→S+J、F223→U、F270→W+U；F220→I/S+I及F270→I由[046](../issues/046-r-rukia-x.md)真证；W+J F317空授另见045。 |
| A：K F48→53/58/63/68，二跳/横移、S+K、空L F28 | ✓ [045](../issues/045-r-rukia-a.md)完整闭合表；原单跳/双跳116.25/231.6、主地570/屋顶493.2、第三跳与主地S+K拒、空L30耗跳预算/普通地必杀不得空放，源F43→F63，实际原图/原蓝影/跳声。 |
| A：空J F86/F92 loop、空U F111、空I F635 | ✓ [045](../issues/045-r-rukia-a.md)：原跳砍40、真 F100→F92循环未重复发声；跳招120、原远空/近击/正背防及低耐；空必杀100气→F680 240、远空/低气拒、原落地。 |
| A 原F317/F63/F68授及落地 | ✓ [045](../issues/045-r-rukia-a.md)：W+J F317–323仅授空U/I（真受伤目标），不是任意空J或迟按；F329返F63。原F63来自高台边缘、W+J落、空L、S+K，真来源实际 J/U/I/K/L授权及耗尽负例；F68→F70→F149真落地J（不能F69提前，原近/远真实）。 |
| X：横J/U投 F480/510、地L F28 | ✓ [046](../issues/046-r-rukia-x.md)原捕捉0→50/150、近防绕过/远退回普通，镜向/原声。地瞬耗20、F29–37授I/S+I（早晚反例），F43站。 |
| X：I F543、S+I F726；S+I黄钢 | ✓ [046](../issues/046-r-rukia-x.md)：I耗100真280、超耗300近七击570及远空防御反例、原F767–776黄钢真实6HP/4耐原效果、与受击源体时间边界。没有独立上必杀W+I真标签，不把F635空I当上必杀。 |
| X：S防 F830/836、J+K F1077、受击O | ✓ [046](../issues/046-r-rukia-x.md)前防/后打/低耐破、守势S+J/S+U/S+I及屋顶S+K授权；立/早J1合法满300原F1097→#952开场，低气/暖防方向/空中/瞬步拒。受击 O 真实42回调/50伤/100气耐；D1再次实际复验。原仅J+K万解标签，不假造W/S变身。 |
| 共通主动 O、跨形态角色owner | ✓ D1/D2a/b：真实主动魂F63伤10/F69 buff及气槽120、独立Garra原两席、变身期间buff render钟与Effect动画、重新登记HitVO原伤30→新F69后39→过期30、P2普通反击、真受P2 Garra、真实退标题清场。 |
| 共通独立鬼步 S+L/W+L（地步、鬼上、空鬼下） | ✓ F2a–F2b：#499 原F14/F22地步/13动画、原F53鬼上与F63鬼下，地W+L先20、空W+L先30、耗尽先0、鬼下0，60气80耐、透支和再入拒、底部6动画提前退出及真实原F68落地、活P2原时钟冻结恢复，独立#313地步原图与#21实PCM。主鬼步音列P1，非纯表现的四分支均验。 |

#### #952 始解露琪亚（真实无参独立直选Mode40，另D2a实变身证明 owner 仍相同）

| 行为/原源入口 | 正式原证及明确边界 |
|---|---|
| G：A/D 站走/停、J F151→178→212→246 | ✓ [055](../issues/055-r-rukia_shijie.md)、[056](../issues/056-r-rukia_shijie-g.md)独立直选真F155/182/217/254，原30/30/40/60，HP1000→840、冰原66影、实际远空及左/右角色图声。四段不是义骸或一护的三段。 |
| G：S+J F292、W+J F353 | ✓ [056](../issues/056-r-rukia_shijie-g.md)：F296/300/304各15及F314冰70；W+J真实F361跨身、F366斩20和F373冰60、远空/原减速、真无身窗，不伪补碰撞。 |
| G：U F399、S+U F442、W+U F492 | ✓ [056](../issues/056-r-rukia_shijie-g.md)：F407独立火弹90，远左越界空、F160 J1→U；F462原捕抓50绕防；F499真上挑/F500 40与F508冰90、真位移/高台、实画原音。 |
| G 地面剑链派生 | ✓ [056](../issues/056-r-rukia_shijie-g.md)：F160–170→J2/U；F190–196→J3/S+I/S+J；F222–226→J4/S+J/W+U；F259–264→I/W+J/U；F227/F265撤权及迟按F232拒，真可信键/触各八轮。另[058](../issues/058-r-rukia_shijie-x.md) S+J F317→W+I/W+U、F324→L；W+J F375–382→S+I/W+I/U/S+J/W+U、F386晚U拒。 |
| A：K F53→58/63/68/73–78，二跳、横移、屋顶S+K、空L F33 | ✓ [057](../issues/057-r-rukia_shijie-a.md)独立直选真116.25/231.6、屋顶跌落/主地拒穿、无第三跳；空L耗30/F48回原落、透支/再入；原画/原音、暖中立空中被受击与原恢复。 |
| A：空J F87、空U F111、F95→U、F73落地续接 | ✓ [057](../issues/057-r-rukia_shijie-a.md)真实浅跳近F91 40及高空/远空、原F95授U/空L后真实空J或高浅落U、原飞倒/落地、动画原音。原落地接原F151普通J独立真证。没有独立空I，真实拒绝不耗300。 |
| X：横J/U投 F532/557，地L F33 | ✓ [058](../issues/058-r-rukia_shijie-x.md)两投0→50与50+100，原近/远与恢复；地L耗20、双向真实264.375、F34取消I/W+I/S+I及源体/影，空L另见057。 |
| X：I F593、W+I F682、S+I F798，黄/白钢 | ✓ [058](../issues/058-r-rukia_shijie-x.md)：I/W耗100，280/300；S耗300，近150+3×100、远4×100；99/299拒，原独占/真实动画/声。F731黄钢真伤6/耐4，F868白钢真伤13/耐8，真实超载区别，不能用普通拳效代替钢。 |
| X：防 S F926/929/932、受击O、无再变身 | ✓ [058](../issues/058-r-rukia_shijie-x.md)真实正防/破/背面/恢复及暖防授 S+J/S+U/S+I、屋顶S+K及源物理负例；直选与真实变身后受击O分别真42回调/50伤、原PCM，D2a再次证新形态收到P2普通20；没有 #499 万解或空中必杀标签，F1085 endWanKai不是再次变身，不能让J+K继续派生第三根。 |
| 共通主动 O 与双席独立资源 | ✓ D1/D2a-b：真直选/变身后魂原伤、气槽及增益；P2真触屏我爱罗50/64回调、两席各自资源和独立演出、双活真退原路径。 |
| 共通独立鬼步 S+L/W+L（地步、鬼上、空鬼下） | ✓ F2a–F2b：#952 真直选地F12/F20、原F58鬼上、F68六子帧鬼下，地/空先20/30/0、原60气80耐、耗尽负跳预算、底部6动画提前退出、真实原F73落地；可信触控、原画/地步PCM、活P2及Kon/Garra双援实际暂停/恢复、FZ和Buff、退标题均真证。缺主鬼步音属P1。 |

**共用与模式界线。** 上表按原所有权实际逐个动作而非要求三个角色每个互打每一招。已有小队 [034](../issues/034-team-1.md)「Mode12 双形态露琪亚加载」「P1义骸与原始解分别作为玩家首发」：默认实际 P1 Ichigo/P2义骸或始解两向40/30，HP470/460、各Qi9.2/8.3；P1义骸及P1始解分别对真正P2鸣人，30/20、双方HP480/470、气6.7/5.8，原演员绘制1418/1306、原真实声和退出；这给每个代表ID的实际左右位置、共同伤害/HP/Qi逻辑实证，而非只能在本票训练P1。A 已真实默认合法双队同三ID且各席独立六资源和一护与始解先发互击。D2a/b 实际用户第二席物理键/可信触的独立召唤、战术世界冻结、两个原露琪亚形态受击及清场，另证明非CPU的P2合法输入及共用拳/援助规则。一般双人胜败等另属05。

**E 本轮正式无参入口回归（真实本地 Chromium，Mode12/40）。** 用本票新增断言再核历史证据：
- `BVN_TEAM_BATTLE=representative-roster` 运行 `tests/stock-team-selection.browser.mjs`：真实默认两队三独立ID、六座位键；P1一护/P2始解原F131/F155命中40/30、两次Type1、双方HP470/460、Qi9.2/8.3，始解原atlas绘制158，记录源媒体启动41次、原Type1效果真实绘制20次。没有诊断查询参数。
- 同一回归以 `BVN_REPRESENTATIVE_PAIR=gigai` / `shikai` 真实选择两种另外排序：P1义骸/P2一护，P1始解/P2义骸；六席独立资源签名及队列均成功，游戏明确显示「队伍资源与顺序已确认，此组合的小队首发、换人战斗尚未接入。」并不启动战斗。两条反例专门防止将选队/预加载冒称所有配对均已战斗；04b/07a负责完整资源契约和小队模式闭环，不将无限组合纳入04a代表验收。
- `BVN_TEAM_BATTLE=open-player-rukia` / `open-player-rukia-shijie` 使用真实原默认标题、菜单、触控、合法选队和自然开场：P1义骸F151/P2鸣人F132 与P1始解F155/P2鸣人F132，均得到真实伤害30/20、HP480/470、Qi6.7/5.8，画布原演员各绘制1342/1304次，实际原PCM各记录8个buffer sample长度（义骸：13824/13824/13824/16128/16128/8064/8064/16128；始解：13824/16128/13824/13824/8064/7423/8064/16128），正常退标题均清场。原始解开场原帧/口播亦通过既有验证。
- `BVN_TEAM_BATTLE=open-cpu-rukia` 同一路径：P1一护F131/P2义骸F152、40/30、HP470/460、Qi9.2/8.3，真实演员画布1338次、原PCM7个buffer长度；退标题清场。
- `BVN_REPRESENTATIVE_MOVE_LIST=1` 运行 `tests/stock-default-rukia-training.browser.mjs` 真直选义骸及原变身后始解，两形态招表可读、原#2219位图保留、退训练恢复；再加 `BVN_RUKIA_SHIKAI_DIRECT=1` 真实直选始解单独通过。招表更新为 D1/D2 已证主动援助、双方气槽及受击O，并诚实提示共通鬼步尚未接入，不能和普通瞬步混为一谈。
- 环境：`BVN_PREVIEW_URL=http://127.0.0.1:<本地静态服务端口>/html5/`、`CHROMIUM_PATH=<实际 Chromium>`、`NODE_PATH=<Playwright依赖>`，无远程注入。四条选择单测/变更JS语法/差异检查/离线清单均通过（清单ID `4ad4faec99ce6065771142812f43f9a94d54db2ab91518d50a5057079f5c8786`）。下一片优先闭合两露琪亚实质鬼步共同入口及一护F259/F383合法跳授。整票三个验收框本轮均不勾，旧票状态不改。

#### F1 普通一护 #642：F259/F383 地面方向招原生跳转授予

源 `FighterMcCtrler.setJump` 登记「跳」，`render` 读 `FighterKeyCtrl.jump`（有K且无J）调用 `doJump` 清原行为、转「起跳」状态14、两动画回调后减一次跳预算、`renderJumpAnimate` 真F59原跳起。原F259–264和F383–390同样授予此独立K，不是迟至F265/F391站姿才允许。此前已知F259/F383只登记未消费。现使用已有签名源状态、公共 `stepJumpPreview`、已有原F54/F59/F64/F74/站立、共享FX及PCM，清已过动作授。保留 F383 普通L优先、F259 上必杀优先，不在这里复制另一套跳跃；原源无jumpDown授，不能把同时S误分成下穿。

- 真红：无参首页 Mode40+现世/一护、鸣人默认训练，原F259按物理K，只在F265之后普通站姿起跳，检测下一墙内必须F54失败。最终真绿同一入口：W+J F238→F259 @150，K @151 即F54，@154 F59并剩1跳；W+U F368→F383 @342，可信触K @343 即F54，@346 F59并剩1跳。两组Qi300、耐100不变，真实y到462.75，均自然落地570和F1；原一护跳图21、原起跳效果19、原落地效果10次；真正原音 #7 8064@11025/1ch 与 #17 3990@22050/1ch各1，无第二空跳。两种动作各在授权前4帧快速K并在前2帧释放，均不误排队；源授权内真J+K均拒绝。未修改W+U已发独立弹管线，两授权只在各自实有连续帧，退站即撤；伪造字段不获签。
- 复验 `BVN_DEFAULT_ENTRY=1 BVN_REPRESENTATIVE_JUMP_GRANTS=1 node tests/stock-training-fight.browser.mjs`（同上本地Chromium变量），exit0；`node --test tests/stock-ichigo-up-j.test.mjs tests/stock-ichigo-up-u.test.mjs tests/stock-jump.test.mjs` 19/19。额外 `stock-training-ichigo-double-jump.test.mjs` 在本改之前的 HEAD 和本改后同样1失败：持续K自然落地后再次起跳使实际序列多 `launch, air-launch`，并非 F1 回归；原经典按住输入与该旧测试断言不一致，诚实保留历史失败，本片并不擅改。
- 离线清单重建校验 `8da86ce1924661ba25da7c9e2087c8a6e4ed0fbe630c4134479e8221235936dd`；本票继续认领中，剩露琪亚两个形态实质共通鬼步 F2，任何完整P1原声缺件和历史票状态仍保持，不冒充整票已完。

#### F2a 两露琪亚的真实共通地鬼步

原 FighterKeyCtrl.ghostStep（S+L）及 FighterMcCtrler.startGhostStep/doGhostStep/renderGhostStep 为共通控制器；60气、80耐、原一轮透支例外和13动画释放、move(8,0)、对目标方向、不受击/可穿身及 EffectCtrl 独占调用。此前两露琪亚真默认训练只支持普通L。F2a 复用 C1–C4 的同一签名时钟、资源、物理位移、剩余步数、原已签 #313独立效果与#21独立原PCM；角色只提供自有走源循环和原中立归还（#499 F10–24/F25，#952 F10–26/F27）。已签收据锁定原actorSymbol，禁止拿一护冒作始解；共通余影按捕获时原角色的来源保存，真实黑场与帧冻结。原#952部分透明源像素通过浏览器原显示位图的RGB偏移及原alpha形成蓝影，不宣称无损PNG字节反算；其余使用原已签画面。缺主 snd_ghost_jump 依然明示无替代。真原walk()独立触发帧为#499 F14/F22、#952 F12/F20，不冒名普通脚步。

- 真红：原HEAD真实无参模式40义骸/鸣人，普通L保留，但真实S+L始终无共通鬼步进入，回归明确失败。
- 真绿：BVN_RUKIA_GHOST=ground node tests/stock-default-rukia-training.browser.mjs 和同命令加 BVN_RUKIA_SHIKAI_DIRECT=1，均exit0，正常原默认选人、援助、地图、开场；义骸物理S+L、始解可信双触S+L均F10、Qi240/耐20、经过13原动画，实际黑像素429229/429172，2次各自原F14/F22、F12/F20特效原PCM 15968@22050/1ch 各2声，原蓝色余影4帧，冻结26墙。实际x549.6→649.6与620.19375→720.19375（均100），原角色自有F1恢复；普通L先独立真实成功。
- 两种角色均再次真S+L消耗为Qi180、耐0、过载true；第三次按拒，不再扣气。随后真实第二席鸣人已在J原F128开始，进入地鬼步后F128连续冻结、释放仍F128、下一世界F129推进（两形态分别实证）。援助世界也由同一 running 冻结且保留独立效果时钟，当前尚未在地鬼步同时真实双活援助做专门回归，留F2后续，不提前声称。
- 相关 Node 28/28：tests/stock-first-ghost-step.test.mjs、tests/stock-ghost-step-fx.test.mjs、tests/stock-rukia-naruto-practice.test.mjs、tests/stock-rukia-shikai-host.test.mjs、tests/stock-rukia-dash-match.test.mjs、tests/stock-rukia-walk.test.mjs；收据原形态交叉负例通过。离线库存已登记新增唯一运行适配模块，重建校验 4a36ba61ae8d1716859d3c8d603c4787d03c64b02b24d98d437fb18088e8c1f6。训练招表明确S+L地鬼步已接入，仍不把W+L或空中S+L冒称支持。整票仍认领中，接续F2b鬼上/鬼下、双活援助共存。

#### F2b 两形态共通鬼上／鬼下及双活援助交叉

共享 C2/C4/F2a 原共通鬼步控制器、资源和时钟，仅选择 #499 与 #952 自有源标签、原空中授权及原跳跃宿主归还，不新增另一物理引擎。义骸自有 F53/63/68，始解自有 F58/68(六子帧)/73；地鬼上原 floor/controller 记忆 F1 后下一世界进入自有fall；空鬼上/下恢复真正原跳预算，普通空瞬步先耗尽时鬼上保留-1（没有额外K）。鬼下真实严格触及主地底结束，非人为定时截断。实测发现义骸物理触底后 exclusive render 已经置 inAir=false，但原controller 尚未收到普通落地回调；修复使下一实际普通墙触发原 F68/原#17，保留原资源，不假造提前落地。源主鬼步音继续缺件，垂直没有发地面音或普通瞬步替代。

- 真红：原F2a版本真实无参义骸模式40，W+L只走普通瞬步，独立鬼上回归失败；真绿：BVN_RUKIA_GHOST=vertical node tests/stock-default-rukia-training.browser.mjs 和加 BVN_RUKIA_SHIKAI_DIRECT=1 均exit0。物理键与可信触交替、原两阶段角色真默认选择。#499/#952每组实测入F53/F58，地W+L先扣20再80，Qi240/耐0、剩跳1→源F1、结束预算2、13动画；空W+L先扣30再80，Qi240/耐0、透支且-1，原F63/F68结束/13动画，真K拒追加；空S+L鬼下入F63/F68，先扣0、Qi240/耐20（浮点20.00000000000003）、剩跳1保持，6动画触底、正常原落地恢复；真二跳耗尽再空W+L先扣0、Qi240/耐20、-1保持、13动画。8组实黑场426400–431188像素，原角色图及蓝余影真实绘制，源竖向位移，垂直不产生#21假声。真早期普通L、合法及透支拒绝详F2a；公共低气、并按、先普通L透支拒、伪造跨原形态两新增单测补证。#952鬼下确认为F68子帧2/3起，原六帧循环。
- 双援助交叉只选始解真正常入口，不穷举重复角色组合。BVN_RUKIA_GHOST=coexist BVN_RUKIA_SHIKAI_DIRECT=1 node tests/stock-default-rukia-training.browser.mjs exit0。P1 O/P2 Numpad6 两真实援助独立 F2/F2出生，鬼步活动25墙内两个原援助帧、另一席主体 FZ0及对手世界冻结，P1 FZ .2→1.4→2.6、原独立portal age1→7；解除后两原援助 F3/F3推进。原魂授主攻击倍率1.3后再真鬼步，主人独占render准确12墙使原buff224→212，并跟随当前真实身体坐标；原Kon/Garra画296/246（Garra child81），实际原PCM有运行态，Kon原声启动2；活鬼步正常Esc/标题确认退真正标题，原独立声累计3、原#313画102均在1s后不增加，旧资源停止及原标题正常回来。
- Node当前受影响 39/39，包含原一护公共鬼步、独立效果、两个原跳跃、露琪亚双席/始解宿主、源瞬步、2个新增鬼步资源/触底回归。原招表同一默认训练真实义骸及J+K原变身始解二者都通过，保留#2219位图、真实更新共通鬼步文字和退回训练。离线清单重建并核验 c1ab53be9b226ab4d5f2b4977764253f28e1a591cf1c2c2e59b2358a12a68a16，diff check通过。

### 代表整票验收结论（A–F2b）

1. 三个合法独立原ID（#642/#499/#952）及两合法三人队、六座位独立资源已真证；原签名招表覆盖近/远、持续/多段、投技、必杀、特殊、形态变更及两席主动援助。E的逐招矩阵逐一对照原 G/A/X 已有正式入口证据与本票新增功能，F1补齐一护原F259/F383跳授，F2a/b补齐两露琪亚原地/鬼上/鬼下全部独立分支。
2. 再核三个真实源演员 AS3 的专属授权：一护F35/94/135/152/173/259/328/383 及原弹checker F308；义骸F29/86/157/184/216/220/223/270/317；始解 F34/95/160/190/222/259/317/324/375。E/F1及历史正式票的证据覆盖这些真实授权、源钢体和准确拒绝窗；没有角色专属ghost取消标签或setGhost独立动作登记。共通ghost原本由FighterKeyCtrl、renderFloorAction/renderAirAction控制；本票代表功能已用原路径逐独立分支及成功/失败验收，不把所有复杂攻中/多键/先后顺序排列声称穷举验证，也不将通用门限的全组合扩大为额外专属招式。不存在的上必杀、空中必杀、第四段或变身标签按具体原形态拒绝。
3. E当前再验真实Mode12跨角色首击，左右席确证，A的原合法双队和D2两实际用户席辅助交互，使用相同共用战斗规则。两合法首发组合尚未接入任意混配小队闭环的真实拒绝也有E实证，04b完整有限内容加载契约、05双人/训练/模式循环和07小队完整闭环继续按后续票验收，不宣称当前TEAM任意组合可战。
4. 功能和表现分开：本票唯一明确未提供的独有主鬼步声音 snd_ghost_jump 不伪造；已签#21只对应原walk独立效果，可实际播放而不能冒名主音。该表现缺件保留P1及历史041原票未完全验收状态。既有原角色全量、全部跨模式/任意对手或复杂并键排列不是本有限P0代表票的全量复刻承诺。三条代表验收已实际通过，04a可释放并下一票按依赖正常认领；不修改原279票，不将本票关闭推定为父目标P0-04或九项整体功能完整版已通过。
