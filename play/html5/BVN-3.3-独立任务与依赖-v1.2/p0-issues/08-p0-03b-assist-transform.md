# P0-03b：援助并存、召唤及原版变身

**状态：** 已完成（A/B/C1/C2 代表范围；默认入口、实键、原素材音画与清场已验）

**认领方：** 已归档（Dot-03a，2027-01-01；无当前认领）

**依赖：** P0-03a、P0-02c

**要交付：** 玩家能用代表角色真实召唤援助，两个援助同场独立运行，合法变身后动作/资源与归属正确。

**原版/现有证据：** MULTI-1、CAT-A；相关变身 R-X。

## 验收

- [x] 双方独立援助召唤、资源阈值/失败/回收以及同场冻结；各自原命中和音画，不能互相替代。
- [x] 至少一条原支持变身链从真实输入和气条件进入新形态、后继招式可用，基础角色/新形态签名与资源继承正确，缺件拒绝。
- [x] 切换、KO、重开不留上一形态/援助碰撞或声音；无变身能力角色拒绝该输入。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领与实证

- 基线 `1ee5fb07`，02c 与 03a 均已验收；原 Dot 单独推进 03c。本方只执行 03b。

- 认领提交 `adc477d7a77609878277bfd8f2f086293c6efd33`，远端 master 已核对。

### A · 现世练习双方真实援助

- 原证见 MULTI-1、CAT-A 与 FighterMcCtrler.as 748–778，地面 0/20 持有援助键，满 100 归零并各自 ADD_ASSISTER。FighterMain.renderFzQi 每动画步 +0.2，练习按 TrainingCtrler 的独立恢复计时。原默认首页选一护/鸣人＋魂/我爱罗，同帧 O 和 Numpad6 只有魂出场，另一侧仍 100。另复现 P2 防御持键不能召唤。
- 默认练习复用两条签名时间轴与公共世界，分槽结算，保留旧顺序实验。实测双方 100→0，低槽不重入，120 世界步各自回满。我爱罗子体 F7 令 P1 1000→950，魂 F63 令 P2 1000→990，F84/F101 各自撤场。可信双侧触控错峰，最后 14 个回调世界与两槽仍冻结，解冻后真 U 弹、魂和砂子体同场。Canvas 实绘三张原图集，Web Audio 捕获 17952、35210、8992、11520 样本等原音。
- `node --test --test-concurrency=1 tests/stock-training-{dual-assists,garra-world,kon-world,sequential-assist-world,world,guard-world}.test.mjs` 25/25，`BVN_DEFAULT_ENTRY=1 BVN_DUAL_ASSISTS=1 node tests/stock-training-fight.browser.mjs` 通过，`python3 tools/rebuild-offline-inventory.py --check` 通过。浏览器均使用本机根 URL 与 Chromium。仅验上述代表站立命中，未扩展任意角色或多攻击同帧裁决。变身与跨场清理待核。

### B · 一护原卍解与援助归属

- A 已推送 `904179f8367738f730586b2b50a00d656bafe39c`。按 R-ichigo-X 原包 SHA-256 `8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2`，FighterMcCtrler.as 229–253、457–469、695–718、883–922、1531–1546，地面授万解、空中不授，受击先返回。FighterMain 仍是同一玩家。红例为 #1168 站立满槽触控 O 无召唤，近身真命中也被仅 F63 的限制丢弃。
- 无参首页 `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_BANKAI=assist node tests/stock-training-fight.browser.mjs`，真实 J+K 消耗 300，#642→外 F3/#1168 F912 后归站，触控 J 命中 30，P2 反击 20 至 F826。Canvas 原形态、新形态和特效，原声 4/601/1134/703。再触控 O 后魂命中 10，FZ 独立恢复，F69 后新形态 J 保持 HitVO 30、实际 39。复用原命中框首个有效 F37–64，限定普通站立与签名形态。
- 同命令 `gates` 实测超必后 0 气、空中 F59、受击 F777 均拒绝，恢复后真 J+K 交接时 HP 980、耐 100、FZ 100；`missing` 断开原图集拒绝变身且原 I 仍能出招。`node tests/stock-ichigo-neutral-bankai.browser.mjs` 通过签名、伪造/撤销、299.999 气边界。A 的 Node 命令追加 `tests/stock-kon-owner-power.test.mjs tests/stock-ichigo-bankai-burst.test.mjs`，29/29。离线清单复核通过。
- `BVN_DIDALA_GROUND_ROUTE=absent-special-labels node tests/stock-default-didala-ground.browser.mjs`，无原万解标签的迪达拉 #524 中性/上下 J+K 均不变身，仍 300 气。未外推到全部形态、全招或死亡交接。正式 KO 和切换、同页重开待验。

### C1 · 同页重开清场

- 已发布 B：`3ff4e206`。本片是既有清理行为的验收，不改引擎。无参首页 → 练习 → 现世，键盘 J+K 后，#1168 实际绘制 201 次，O 召出的魂尚在 F2 时按 Esc，从原暂停菜单两次确认返回标题。同页重新选择原一护、鸣人、魂、我爱罗；战斗代次 1→2。
- 重开后连续 125 个实际世界步：一护和鸣人均 F1，双方 HP 1000 / 气 300 / 援助 100；无变身绘制、旧援助/子体、buff、碰撞或后续已识别援助原声；再次按 O 能正常召唤、仅扣新主人援助槽。`BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_BANKAI=reopen node tests/stock-training-fight.browser.mjs`，本机 Chromium 无参根地址通过。
- 此例是 **卍解+魂** 清场，不声称我爱罗能对卍解一护造成命中：对变身后的目标同时按双援助时，P2 的槽保持 100，原有我爱罗命中凭证只支持默认一护站立。双方基础形态并存见 A；正式小队 KO/换人尚不据此勾验。

### C2 · 正式 KO、旧援助自退、真实换人

- C1 发布 `beb248c3`。红例：正式默认首页 → 小队对电脑，原一护＋魂 vs 鸣人，后备茶渡。实键 O、走位和 J，魂 F51 仍在命中窗时原鸣人真 KO。旧实现让魂时间线停在 F51，换人回执 `actualSwap=false`、`assist-settlement-boundary`。不通过写 HP、替换 CPU、发假结算或直接调用换人触发。
- 源：`GameCtrl.as` 484–553/644–730 结算锁操作但继续有效世界渲染、真实换人；`GameEndCtrl.as` 33 锁 HP；`FighterEventCtrl.as` 77–97 真实 owner、remove 回调；`EffectCtrl.as` 712–746 特写独立时钟；`FighterMain.as` 344–357 仅主人回调扣 buff，`GameState.as` 195–224 不凭空清掉胜者加成。
- 复用签名 KO 世界、援助演员及效果时钟。终局不再收新援助键、不再结算旧命中；保留原 F15/F30 特写、F62 原声、F69 胜者加成、F101 自退。实际成员被替换后旧音频上下文关闭。仍在场的一护保留自己的援助气及尚未到期的加成，只在真实主人步消耗；不把旧魂或其命中框交给新演员。
- 默认根 URL 双回放（Playwright 驱动真实按键，固定 CPU 随机种子与 RAF，不改游戏状态）：早出手实测 F7 KO，魂图集实际绘制 324 次；茶渡换入时加成仍余 25 主人步，开战前正常到期。特写后出手实测 F46 KO、实际绘制 330 次，换人时加成已到期。两条各录得 #44 原声 35210 样本，换人后该 AudioContext 均为 closed；新回合各观测 110 个世界步，按 O 不会激活旧组合，没有旧碰撞、绘制或根声音。具体 KO 帧随真实敌人动作而变，不规定 CPU 必须吃第一击。最终 HUD 增补回放也实测 F63 KO：有效演员步下显示的援助气与魂时钟相差不超过一图帧，比赛倒计时不走，旧源仍按时关闭，下一场 110 步干净。
- 复跑：从 `play/html5` 启动本机 HTTP 预览，指定 `CHROMIUM_PATH`、无 query 的 `BVN_PREVIEW_URL`。`BVN_TEAM_BATTLE=kon-ko-swap BVN_KON_KO_WINDOW=early node tests/stock-team-selection.browser.mjs`，再用 `late`。独立分支、气槽/KO/普通接触/防守/援助相邻 Node 回归 **78/78**；`python3 tools/rebuild-offline-inventory.py --check` 通过。清单 4324 项中的 3150 条原素材签名不变。
- 验收口径：A 双方独立援助；B 代表真变身、正反例；C1 卍解带魂中途退回标题并同页重开；C2 是**正式小队原一护＋魂**的 KO 及换人，不伪称正式小队已支持卍解一护或任意援助/被击形态。三个代表验收项闭合，不代替旧 279 票或 P0 整体关卡验收。
