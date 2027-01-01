# P0-05a：正式练习入口完整闭环

**状态：** 已完成（A/B1/B2/C1/C2/C 代表范围三项通过并已发布）

**认领方：** Dot-03a（独立云端协作者，2027-01-02 01:08 UTC+08:00；本票已验收发布，释放认领）

**依赖：** P0-04b

**要交付：** 从标题进入练习，选定合法阵容/援助/地图后能完整互动、重置、暂停、出招表、返回再开。

**原版/现有证据：** UI-1/2、OPT-1/2/5、MOB-1/2、EVID-1。

## 验收

- [x] 不使用 URL 参数或诊断状态；真实输入执行代表 G/A/X 和训练恢复/重置。
- [x] 暂停、恢复、返回标题、再进练习，按键/资源/效果/时钟不串；控制与音量/画质有效。
- [x] 至少两种代表配置实际跑完；可信触控、键盘、离线缺件边界记录。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。

## 认领记录

- master `29f3fe6969f538c0924eae285cfd8d53be11deeb` 已确认 04b 完成，05a 未认领且依赖已满足；另一 Dot 06b 仍独立推进，不重复占票。验收按三项逐片实际完成，复用真实练习与设置模块，未签素材边界不冒充。

### A：同一正式练习 G/A/X、原训练资源自动恢复（05a 保持认领）

- 基线 `7563b2f2`，已读原 `TrainingCtrler.as`：initlize 双角色 qi=300、清 _trainAddDelay、transOut；render 在受击 state21/22 重置HP 60有效帧，其他HP缺额、气、援助缺额为120有效帧；三个 RECOVER_* 默认 true。原 `PauseDialog.as` 只有 GAME TITLE / MOVE LIST / CONTINUE，没有独立手动重置按钮/快捷键；尊重原版自动重置及重新建局，B另验返回再开。本片不增加虚构原暂停项、状态注入或资源写捷径。
- 已有04a三原ID逐招及04b原选单/六签/两原地图/双援助，旧 UI-1/2、OPT-1/2/5、MOB-1/2、EVID-1 原证。此处基线新综合断言直接通过，无新增引擎缺陷；原实现可复用，只有测试扩展。命令 `BVN_DEFAULT_ENTRY=1 BVN_TRAINING_FULL_RECOVERY=1 node play/html5/tests/stock-training-fight.browser.mjs`（真实本地无参首页和浏览器）。在一个正常 Mode40 一护/鸣人、魂/我爱罗、现世的实际对局，真实双席实体键靠近、P1可信触控 J F131 伤40，受击结束后60有效回调HP960→1000；同场键盘/可信触控空 J F87授权、F91伤30、反向空挥无碰撞，HP970→1000 同样60回调，真实HUD反映恢复。原空J Canvas绘制45次，实际原声 air73 两次、命中27一次。
- 反向真实触控 I F486，200气由真实HUD观测，空挥无命中、56冻结回调内world不推进；原 Bisha 实际绘制262次，观察实际 PCM 原声ID8/320/84/87/329/341；120有效世界回调 qi 回300且HUD回满，立即合法实体键 I 再开，原519/530/551三段真命中，HP920/840/600，恢复至原上限。随后实体键O真花援助槽，低资源时重复按住拒绝二次召唤，120有效world回调 FZ 回100、P2援助不受污染，实际角色、血量、气、援助槽复稳。无限计时/正常Canvas、原战斗入口无虚假CPU/ROUND/FIGHT或测试改状态。
- 第一轮组合已绿，增加正向 X 三段命中后的最终加强回归亦绿；中间一次重复跑被云机重置中断，最终正常完整通过。Node训练恢复/HUD 9/9；库存/差异校验。下一片B仍须练习实际暂停/恢复/出招表、返回与重新开战及真实普通设置控制，C两配置综合和离线另验，整票继续认领。

### B1 · 真实暂停、出招表与同页再练

- 认领 `7563b2f28e9936d06d6fd289727c2f42a50c348b`，A 已发布 `333616be1ed7acc621a940f590386f63dcd6ea91`。按 PauseDialog.as 76–111 与 GameCtrl.as 432–464，暂停期间不推进对局，菜单确认键仍生效。复核时用 J 发现它会确认当前 CONTINUE，改用双方方向键检验暂停隔离。标题沿用共享 AudioContext，检查的是旧魂音源实际结束及后续无新播放。现有实现符合原规则，仅加强浏览器测试。
- `BVN_DEFAULT_ENTRY=1 BVN_TRAINING_CONTINUE=1 BVN_VERIFY_VILLAGE=1 node tests/stock-training-title-return.browser.mjs`。工作目录 play/html5，Chromium 156，本机 HTTP 无参首页。现世一护实体 J 命中 40，P2 HP 960 待恢复时按 Esc，暂停 132 回调仍 world 47、无资源补丁、HUD 不变。触控 CONTINUE 后首世界步 48，暂停方向没有残留。再按 O 实召魂 F2、低槽暂停，真实出招表 #2219 及一护说明出现，BACK 收起，GAME TITLE 先否再是。
- 同页标题重选流魂街六签，原画布不变。旧魂实际绘制 37 次，17952 样本音源播放一次、结束一次。新局 world 0→125 双方 HP/气/援助槽满，旧按键、伤害、援助、增益及音画均未遗留。

### B2 · OPTION 保存并在重载后的练习实测

- B1 已推送并核实 `53255ddd5226ffa210f2fdba7c7ad5e7df963920`。对照 SettingState.as 68–76 的内层键位设置、外层 APPLY 保存并应用，ConfigVO.as 的独立菜单键、玩家键、音量与质量。复用实际 Web Audio 路由和 Canvas 比对探针，只有观察，未注入设置值。基线已符合，未改运行代码。首次断言取了该席不展示的 pose，改按实际 J1 准入帧 F127 与命中帧 F131 验证。
- `BVN_DEFAULT_ENTRY=1 BVN_TRAINING_OPTIONS=1 node tests/stock-training-fight.browser.mjs`。同一无参首页手动配置 P1 左右 G/H、攻击 F，内层确定尚未存档，改 SOUND 0.3、BGM 0.5、QUALITY best，再 APPLY、重载文档及真实选人。旧 D/J 无效，H 右行至 470.1，F 挥刀 F131 命中 40。实际源至输出的 479808 样本地图循环 Gain 0.5，第 62 回调的 44100Hz/8064 挥刀与 22050Hz/7423 命中原声 Gain 均 0.3000000119。
- 原 #519 在游戏 Canvas 实际绘制，独立画布按同底图与矩阵只比对像素。13084 个有区分度像素中 13074 匹配平滑、0 匹配非平滑。关联 `node --test tests/stock-{practice-pause-state,training-pause-controller,training-restore,player-key-config,effect-quality,settings-audio,settings-state,volume-prefs}.test.mjs` 36/36。

### C1 · 断网练习与缺件边界

- 复用 04b D（`29f3fe6969f538c0924eae285cfd8d53be11deeb`）真实义骸首击 manifest 坏签拒绝、流魂街 front.png 缺失拒绝、修复后第三次选人六签恢复的证据。本片重新验证离线安装、重试和断网对局。原测试在准备中按 J 后一直等选人，实际停留标题。按 preview.mjs 的 PRACTICE_READY_NOTICE，仅在显示准备好且练习仍聚焦时再次真实按 J，明确不可用仍失败。
- `python3 tests/helpers/serve-offline-faults.py --port 8096 --fault-file /tmp/05fault`（初值 ok），`BVN_PREVIEW_URL=http://127.0.0.1:8096/html5/ BVN_OFFLINE_FAULT_FILE=/tmp/05fault CHROMIUM_PATH=/usr/bin/chromium node tests/stock-offline-assets.browser.mjs`。真实 SW 索引 404 和内容损坏各拒绝一次，均无安装 marker，可重试。恢复后 4334 条缓存与清单 URL 集合相等，含 3153 素材。断网重载验签成功，出现准备完成提示，按 J 后触控选择一护/鸣人、魂/我爱罗、现世，Mode40 双 HP1000，实体 A 移动，navigator.onLine=false。
- 实测 dd60ee0 经重建的 `4280642b1841bf68a1550dfef2a63f5599063bf7828afd1e5e493cc7810353af`。后续快进至 6b8c984，库存 --check 再次报 stale，重建仅同步首页 bvn-release 至 b8ab3b97…，校验通过。未将前一快照的断网结果外推为新快照已重装。Python 库存及登记测试 8/8。

### C2 · 直选始解露琪亚的实战、双席援助与退出

- `BVN_PREVIEW_URL=http://127.0.0.1:8096/html5/ CHROMIUM_PATH=/usr/bin/chromium BVN_RUKIA_SHIKAI_DIRECT=1 BVN_RUKIA_TOUCH=1 BVN_RUKIA_GARRA_ASSIST=loop node tests/stock-default-rukia-training.browser.mjs`。从真实无参首页开始，第一次测试等待选人超时。与 C1 相同，页面提示准备完成时需再次确认，实测可见提示后用键盘 J 再进。未改页面或战斗逻辑。复用原始解/出招表/我爱罗用例，援助声音只截取本次召唤后的真实播放，避免混入前一段 J。
- 现世直选 `rukia_shijie` 对鸣人（魂、我爱罗），原 #952、外层 F3、头像像素，可信触控 K 跳 F58、走速 9、J+K 拒绝二次变身，J 空挥与 F155 命中 30、#519 及 8064/7423 样本、P2 键盘反击 20，双向实际恢复至 1000。Esc/W/J 进入原 #2219 及始解出招表，触控 BACK、键盘恢复。
- 触控 P2 Numpad6，原 F44 分离、子 F7 命中 50，64 种受击帧龄，重复召唤拒绝，120 有效世界回调后双方援助 100。真实 Canvas 主/子绘制 190/81 次，PCM 10/8/27/53/6/10。再以键盘 O 与触控同召，切入独占 30/44 回调，魂绘制 103 次、入口原声 1 次，双援助仍在场时暂停，触控回标题，继续 900ms 无旧援助绘制或声音新增。结合 A/B 一护现世、流魂街，已覆盖两名代表可控角色与两张实图，未开放不合法配对。相关 Node 测试 55/55，继续额外援助组合核验。

### C · 补验独立援助配置与整体验收

- `BVN_PREVIEW_URL=http://127.0.0.1:8096/html5/ CHROMIUM_PATH=/usr/bin/chromium node tests/stock-default-kimimaro-assist-training.browser.mjs` 既有用例原样通过。默认首页实际选择一护/鸣人、君麻吕/我爱罗、现世，六份原加载回执齐备。实体 O 召唤后低槽重复拒绝，F71–99 八次各 15 伤，HP1000→880，F129 退场。真实恢复后 P2 防御，八次各 0.75 削血至 994，原命中/防御样本 7423/13824 各八次，Canvas 记录援助 686、命中 157、防御 156 次。反向可信触控 O 空挥，F65 退场，零接触。再满槽召唤，暂停后触控回标题，3500ms 内旧战斗 tick、援助绘制和对应原声调用不再增加，战斗控件隐藏。
- 结合 A、B1/B2、C1/C2，已实测一护与直选始解露琪亚、现世与流魂街、魂和君麻吕两种首席援助及对席我爱罗，键盘和可信触控有效。不同配置依照已有合法选项独立验证，未宣称每对角色/地图/援助组合都已验。正式练习三项通过。

### 验收结论

- 认领 `7563b2f28e9936d06d6fd289727c2f42a50c348b`，A `333616be1ed7acc621a940f590386f63dcd6ea91`，B1 `53255ddd5226ffa210f2fdba7c7ad5e7df963920`，B2 `8247a6e2ab400ab537eddcc0a21d5f97f251c49e`，C1 `4ce06b06a4aeb2320d85f6a8d44741b94bb337c6`，C2 `97aaa44eaa41b96d287915d74bf21a573d2ac162`，C `8515042e0d4b4e9bff3e74630b0820555371f73a` 均已核对 master。
- 规范复核覆盖真实无参输入、战斗、暂停、原菜单、按原规则恢复、回标题重开、持久设置及离线边界。规格复核覆盖两位可控角色、两图、不同援助与实际音画，没有为测试写入存储或战斗状态。按正式练习代表范围验收，保留原选择限制、主鬼步独立原声缺件和 P1 范围。未新增手动 RESET，未推定 P0-05 父项完成，原 279 票不变。
