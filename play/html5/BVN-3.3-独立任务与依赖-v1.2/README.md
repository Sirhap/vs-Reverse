# BVN 3.3 执行任务清单

依据《BVN 3.3 需求与验收说明》v1.2。共 **279 张票**：39 张核心/集成票，48 张角色入场、144 张角色招式族、34 张援助及 14 张地图票。每票独立文件；编号按依赖顺序，编号相邻不表示必须串行。已有实验和实测结果可以复用作证据，不会自动关闭新票。原票 ID、文件编号保留，编号可有空缺。

**范围更新（2026-12-20）：** 本地双人对战（单人和小队）不在总任务和验收范围；已有代码及历史证据保留。单人/小队对电脑、闯关、练习和单个玩家多点触控继续保留。

## 当前开发目标（2027-01-01）

用户明确调整为 **完整功能优先，内容数量后置**。当前实施、派工和阶段验收一律以 [功能优先开发计划 v2.0](功能优先开发计划-v2.0.md) 为准：先公共战斗规则、完整招式与技能类型、代表阵容和正常模式完整闭环（包括小队及闯关），再逐一适配剩余角色、援助和地图。原 279 票的 ID、依赖与验收要求仍保持不变，属于全量原版还原目标；MATRIX/FINAL 不再是第一阶段发布的前置条件，且不因排序调整而提前关闭。

> 2027-01-02 15:17（UTC+08:00）用户更新派工规则：P0、P1 及后续优先级按高到低选择，但不限制在 P0。当高优先级无依赖满足、未被认领且互不冲突的票时，应从下一优先级合法单票继续实施，不等待整个阶段结束；已认领任务完成或明确释放后重新按优先级选择。原票和 P0 的验收边界与统计不变，不通过不勾。

- 2027-01-02 15:18：Dot-03a 已释放 P0-05a；最新 P0 17/20，08a 由原 Dot 认领，08b/09a 等待依赖。按用户全池优先级规则认领 P1 [R-kenshin-A](issues/225-r-kenshin-a.md)，其依赖 R-kenshin 已验证；仅普通剑心空中招式与落地续接，不做地面/特殊票或 08a。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G6a：站立下U及F239授下U、原独立#282固定目标出生/无追踪/真实回收和退标题、70伤Type6原画音与真实跳躲；F457后续派生仍待，整票继续认领；6c8c23d合并验收Node19/19及Gaara/小南真实入口通过；再合并dc745321保留Gaara 145完成/Neji 149认领与彼方Mode20，新增Gaara专属测试入口无本片行为变化，相关Node 9/9通过。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G6b：原F457–465授上J/中性U，真实键盘及反向触控、子#282固定原点跨父动作同屏且仅一次接触/跳躲、F30原回收，真实两条派生与F455/F466窗外拒绝、上必仍待X；合并最新5c3421c2宁次/小樱保留全部原库存，恢复后真四路/签名及相关Node13/13通过，整票继续认领；最终再合997a871（独立Mode20小樱墙派生），相关Node 2/2，库存通过。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G7：原上U站/走、独立#342两原marker Type11/20+Type7/80、原停帧/飞倒及附身火、双原音/命中声、真近/反向触控/走中/跑离空挥+W+U+K优先、签名双方向非封顶+10/接触增气；合并bca1a0b4保留宁次/鸣人，实际五路与最新签名/Node13/13、库存通过，整票继续认领；最终再合59c8fa1（独立Mode20鸣人上J墙派生），相关Node 6/6，库存通过。 再合c0be045d保留宁次空U/F85接续，Node16/16、原真实宁次入口及小南签名通过。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G8：原站/走L及F169–174授瞬步，真实左右穿身/F169真实派生、F167/F175实采样拒绝，原F27/#46一次、20体/24帧冷却与非封顶超载签名；恢复6f830f57树真入口、签名/原媒体、Node28/28通过，无新素材，必杀/空瞬仍属X/A；G9原F355授跳待，整票继续认领；最终合8de1d5a4宁次原空hurt/F33及鸣人台面落下，Node32/32、原小南签名与真实宁次高位受击通过，库存原样。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G9：原F355–363授K跳，预算0拒/1→0/2→1，原F53/58/63/73–77/F78回站、真实近键盘/反向触控/普通K、公共原#181/#196及#7/#17真画音，K+U优先U、真窗外拒绝；G5/G6签名回归，Node相关96/96、扩大99/100（非本票一护F94基线同错如实保留）；源完整清单确认F928防御/F934恢复未接，G10待，整票继续认领；最终无冲突合98310311剑心/宁次/佐助，Node34/34、两角色签名及宁次真入口全绿，库存原样；最终再合37d3cf0（独立Mode20小樱前置投射中断），相关Node 4/4，库存通过。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G10a：原F928–931守/F934恢复，物理及反向触控正防2chip/8体、背击40、真实六次L耗至0后6chip破防及原#571/#679/#14/#6；真hold拒、恢复下U子#282/70伤、走中先守后下J/70伤，原体力持续与G8/G9签名回归；相关Node27/27、缺两盾资源只禁守，G10b台面S+K待，整票继续认领；最终无冲突合f99a5b9剑心/鸣人/李洛克，Node35/35、两角色签名真浏览器绿、库存3245资产原样；最终再合f04c40d（独立Mode20小樱上J空挥后原空中转向），相关Node 4/4，库存通过。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G5：原中性U站/走及F239/F277/F355授U，原根动态Type5/80、真飞倒/两落地、原双音/反向触控空挥与非封顶+5气验证通过。下U/上U仍待，整票继续 Dot-Direct 认领。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G4：原站/走上J及F277授上J，动态原Type4长窗、原加色叶片/双音、普通上抛恢复和非封顶+10气验证通过。F355后续授动作尚未计入，Dot-Direct仍认领。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G3b：F277→原砍技12，Type1/50、真实飞倒落地/起身、签名共享原音及反向空挥、早晚按拒绝通过；整票仍由 Dot-Direct 认领。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G3a：站立下J 与原 J2 授下J，Type6 70伤、原共享双音、两向输入、签名非封顶 F270 加气10已单片验；G3b 后续待做，Dot-Direct 仍认领。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G2：真实首J→二J→原砍3，F233 Type6 60伤、原四层纸片及双原音、反向空挥和缺签拒绝；Dot-Direct 仍认领，F239 后续招式未完成。
- 2027-01-02：[R-konan-G](issues/180-r-konan-g.md) 分片 G1：默认练习小南首 J 接原砍2，键盘近距 1000→980→940、反向触控空挥；精确授权、独立源图与共享原音均在票内留证。Dot-Direct 仍认领；J3、两种方向 J 及 U 系未计完成。
- 2027-01-02 15:24：用户明确授权 Codex Cloud 与 Dot 本体作为两个独立执行方各认领一张互不冲突的票。Codex Cloud 保持 Dot-03a 的 R-kenshin-A 认领，Dot 本体独立标识 Dot-Direct，认领 P1 [R-konan-G](issues/180-r-konan-g.md)（依赖 R-konan 已验证），只做小南地面招式与派生。08a 仍由原 Dot 独立实施，P0 17/20；不碰彼此票内实现，公共文件仅按最新 master 串行合并。每个执行方仍只一票。

`make progress` 继续统计 v1.2 的整票验收；P0 独立勾选及报告，不把旧比例解释为功能完整率。

## 大项与交付方式（2026-12-20 历史基线）

按原任务票归组；以下是旧全量交付分组，保留作历史及 P1 依据。当前先后顺序按上方 v2.0 新目标执行，原任务范围和依赖不修改。

| 大项 | 怎样算交付 | 现有任务票举例 |
| --- | --- | --- |
| 正常进入并完成对局 | 从正式首页进入对局，玩家实际能操作，电脑按原版规则应战，打完能结算、再开。 | MODE-22、CPU-1/2、UI-1/2、OPT-3/4 |
| 角色、招式与援助可用 | 从能选、能进场，做到按键或 AI 真实触发，正确呈现原版动作、时序、规则和命中。 | CAT-F/A、R-*、A-*、FIGHT-*、MULTI-1 |
| 地图、其他模式与操作适配 | 从正常入口玩到对应地图或模式；鼠标、键盘、模拟触控分别验证，明确是否实测真机。 | CAT-M、S-*、ARC-*、TEAM-*、MOB-* |
| 交付与发布验收 | 能从干净检出验证，用程序核对发布包，发布后从正式入口实测；GitHub 状态另行核实。 | BASE、EVID-1/2、MATRIX、FINAL |

- **并行做可完整验收的小块。** 依赖满足的工作可以并行，各自把原版资料、输入、动作、判定和浏览器操作串起来。缺原始素材时说明缺件和受阻范围，继续其他已确认事项，不拿近似资源充数。
- **固定步骤交给程序。** 复用选人、选图、实际输入、截图、日志和发布包核验命令。按改动风险跑相关测试；发布后的真实浏览器验证不能省，也不机械重跑已通过且未受影响的检查。
- **按大项报结果。** 只报新增哪些能玩的操作、还缺什么、在哪试；正式公开、私有验证、本地提交和远端已推送分开，注明输入设备与未验证项。不用子票数或测试数代替完成比例。
- **现有授权原样保留。** 依既有权限和流程处理 GitHub 与同一公开试玩站，不扩大发布范围。

## 执行记录（2026-12-22）

- BASE 已验证；UI-1、UI-5、MODE-22 已分别完成默认真实入口与归档边界验证（MODE-22 仅现有阵容与有限 CPU）。
- DASH-1、FIGHT-1 已在有原版素材的专用练习入口完成当前票的验收，其中 FIGHT-1 修复防守起手和背向漏判；尚未整合为默认入口的并存能力。
- 第二批 DASH-2、DASH-3、FIGHT-2、CPU-1 已实测验收；范围仍仅目前原版资源的专项/默认固定阵容，不代表所有角色和全部 AI。
- 找回完整原始 SWF，项目原有校验全部通过；UI-2 三个原版素材包已重新导出并接通，无参数练习从暂停、出招表、返回标题到新一局通过真实输入验证。
- 下一批依赖解锁：CAT-F/A/M、MOB-1、EVID-1 可独立推进，同时有 DASH/FIGHT 后继票可做。露琪亚多组图集已从准确原包导出，声音摘要差异及流魂街场景仍待逐项导出和实战验证。详见 `work/remake/parity/ORIGINAL-SOURCE-RECOVERY.md` 与 `ASSET-READINESS.md`。
- 原票数量、范围和依赖保持不变；随票记录 MATRIX 证据，不以素材准入替代完成。

## 云端持续实施（2026-12-22 晚）

- DASH-4、FIGHT-3、CAT-A 完成各自实测场景；CAT-M 已精确导出并加载原版素材、地图几何及地图音乐，尚待正常入口实战链路；CAT-F 原图集和音频原 pin 已全部预导，正常选人流程仍待实施。
- 项目已迁入云端；按每票文件职责并行实施，完成验收后立即独立提交。维护者已确认授权将正常运行所需、独立验证的 HTML5 `assets/` 一起提交，并向现有 `Sirhap/vs-Reverse` 的 `master` 正常 push；原始 SWF、原始素材 ZIP、工具及私有参考档案不提交。任何 GitHub 身份认证缺失期间保留本地提交，恢复后按已授权分支正常推送，不强推。
- 云端原始参考目录位于项目的相邻 `BVN3.3-reference/`。用仓库的 `verify-reference.py` 核对其中 `main.swf`；真实浏览器测试应使用独立端口，不能覆盖用户现有试玩。
- 监督间隔为每30分钟；执行本身不等待定时调度，验收提交后按当前全任务池优先级重新计算依赖并补位。

## 历史实施顺序（v1.2；仅供原全量任务对照）

1. **第一批并行**：`DASH-1` 近身冲刺不误推、`FIGHT-1` 防守方向与边界、`BASE` 冻结可复测基线、`UI-5` 旧平台与生存入口只读核对。
2. **最短验收链**：`DASH-1 → DASH-2`（穿身→制动恢复）；`DASH-3` 在 `DASH-1` 后可独立开始。另一条 `BASE → UI-1 → UI-2` 先把经验证练习接进默认流程。
3. **并行扩充**：`UI-2` 后分别做角色、援助、地图样板 `CAT-F/A/M`、移动双触点 `MOB-1` 和音画回归 `EVID-1`。样板通过即展开相应目录，不等待其他样板。
4. **正式模式**：当前主链为 `UI-1 → MODE-22 → CPU-1 → CPU-2`；先把鸣人「招3」接入对战电脑。闯关和小队依下表。小队必须用足够数量的合法、已可实战角色，不拿重复角色凑。
5. **收口**：目录审核 `MATRIX` 和干净检出验收 `EVID-2` 可分别验证，最终由 `FINAL` 合并判断。旧服务核实属于验收记录，不授权建服务或制造数据。

每张功能票要跑相关自动化，并从实际游戏入口演示；画面/声音再留真实浏览器证据。记录输入设备、版本、截图或播放/帧轨迹以及明确未覆盖项。相关检查通过后单独提交；本任务拆分最初不授权创建 Issues、推送、做 Release 或部署；上述维护者 2026-12-22 明确授权的正常 Git push 除外，仍不授权 Release 或部署。

## 核心票索引

| 票 | 交付 | 先完成 |
| --- | --- | --- |
| BASE | 固定可复测的版本与原版对照 | 无 |
| DASH-1 | 近身冲刺穿身，不误触推挤 | 无 |
| DASH-2 | 制动当帧恢复推挤和受击资格 | DASH-1 |
| DASH-3 | 有对手的墙边减速 | DASH-1 |
| DASH-4 | 空中冲刺从按键到落地 | BASE |
| DASH-5 | 低体力冲刺与过载 | BASE |
| FIGHT-1 | 防守方向、起手和松开 | 无 |
| FIGHT-2 | 破防到存活恢复 | FIGHT-1 |
| FIGHT-3 | 双方同时出招与停顿 | BASE |
| FIGHT-4 | 击飞、倒地和受身 | FIGHT-3 |
| FIGHT-5 | 取消窗口和投技首例 | FIGHT-3 |
| UI-1 | 默认冷启动到菜单 | BASE |
| UI-2 | 默认练习：选人到再开一场 | UI-1 |
| UI-3 | 随机选择与未支持项 | UI-1 |
| UI-4 | 制作组和原焦点返回 | UI-1 |
| UI-5 | 旧平台入口与生存可达性 | 无 |
| OPT-1 | 音量设置跨场景保持 | UI-1 |
| OPT-2 | 玩家改键与取消 | UI-1 |
| MOB-1 | 两触点在横竖屏各自有效 | UI-2 |
| MOB-2 | 旋转和切前后台不粘键 | MOB-1 |
| MODE-22 | 默认单人对电脑走完一场 | UI-1 |
| CPU-1 | 电脑走位、跳跃与防御 | MODE-22 |
| CPU-2 | 电脑攻击、反制和难度 | CPU-1、FIGHT-3 |
| OPT-3 | 血量设定进入普通对战 | MODE-22 |
| OPT-4 | 回合时间真实影响超时 | MODE-22 |
| OPT-5 | 画质影响表现、不改判定 | UI-2 |
| ARC-1 | 单人闯关首关与续关 | MODE-22、CPU-1 |
| ARC-2 | 单人闯关逐关直到通关 | ARC-1、CPU-2 |
| MULTI-1 | 原版双援助同场不互相替代 | UI-2 |
| CAT-F | 角色接入样板：从选中到可操作 | UI-2 |
| CAT-A | 援助接入样板：从召唤到回收 | UI-2 |
| CAT-M | 第二地图接入样板 | UI-2 |
| TEAM-1 | 小队电脑对战：选队与真实换人 | MODE-22、CAT-F |
| TEAM-2 | 小队对电脑打完一场 | TEAM-1、CPU-2 |
| TEAM-3 | 小队闯关首关及跨关 | TEAM-1、ARC-1 |
| EVID-1 | 画面与实播音频对照 | UI-2 |
| EVID-2 | 干净检出走默认入口验收 | MOB-2、EVID-1、BASE |
| MATRIX | 原版目录与实际可玩矩阵验收 | 目录中的角色三类招式、每援助、每地图 + UI-3 / MULTI-1 |
| FINAL | 按新版需求说明验收原版还原范围 | MATRIX、EVID-2、CPU-2、ARC-2、TEAM-2、TEAM-3、OPT-1、OPT-2、OPT-3、OPT-4、OPT-5、UI-4、UI-5、DASH-2、DASH-3、DASH-4、DASH-5、FIGHT-2、FIGHT-4、FIGHT-5 |

## 逐项索引

### 角色（48）

- 黑崎·一护：`R-ichigo`；招式：`R-ichigo-G` 地面、`R-ichigo-A` 空中、`R-ichigo-X` 特殊/必杀
- 朽木·露琪亚 义骸：`R-rukia`；招式：`R-rukia-G` 地面、`R-rukia-A` 空中、`R-rukia-X` 特殊/必杀
- 阿散井·恋次：`R-renji`；招式：`R-renji-G` 地面、`R-renji-A` 空中、`R-renji-X` 特殊/必杀
- 黑崎·一护 卍解：`R-ichigo_wanjie`；招式：`R-ichigo_wanjie-G` 地面、`R-ichigo_wanjie-A` 空中、`R-ichigo_wanjie-X` 特殊/必杀
- 朽木·露琪亚 始解：`R-rukia_shijie`；招式：`R-rukia_shijie-G` 地面、`R-rukia_shijie-A` 空中、`R-rukia_shijie-X` 特殊/必杀
- 宇智波·佐助 咒怨：`R-sasuke_zy`；招式：`R-sasuke_zy-G` 地面、`R-sasuke_zy-A` 空中、`R-sasuke_zy-X` 特殊/必杀
- 漩涡·鸣人 一尾：`R-naruto_yw`；招式：`R-naruto_yw-G` 地面、`R-naruto_yw-A` 空中、`R-naruto_yw-X` 特殊/必杀
- 宇智波·佐助：`R-sasuke`；招式：`R-sasuke-G` 地面、`R-sasuke-A` 空中、`R-sasuke-X` 特殊/必杀
- 春野·樱：`R-sakura`；招式：`R-sakura-G` 地面、`R-sakura-A` 空中、`R-sakura-X` 特殊/必杀
- 漩涡·鸣人：`R-naruto`；招式：`R-naruto-G` 地面、`R-naruto-A` 空中、`R-naruto-X` 特殊/必杀
- 更木·剑八：`R-kenpachi`；招式：`R-kenpachi-G` 地面、`R-kenpachi-A` 空中、`R-kenpachi-X` 特殊/必杀
- 斑目·一角：`R-ikkaku`；招式：`R-ikkaku-G` 地面、`R-ikkaku-A` 空中、`R-ikkaku-X` 特殊/必杀
- 市丸·银：`R-yin`；招式：`R-yin-G` 地面、`R-yin-A` 空中、`R-yin-X` 特殊/必杀
- 茶渡·泰虎：`R-chad`；招式：`R-chad-G` 地面、`R-chad-A` 空中、`R-chad-X` 特殊/必杀
- 石田·雨龙：`R-uryuu`；招式：`R-uryuu-G` 地面、`R-uryuu-A` 空中、`R-uryuu-X` 特殊/必杀
- 迪达拉：`R-didala`；招式：`R-didala-G` 地面、`R-didala-A` 空中、`R-didala-X` 特殊/必杀
- 宇智波·鼬：`R-itachi`；招式：`R-itachi-G` 地面、`R-itachi-A` 空中、`R-itachi-X` 特殊/必杀
- 天秤·重吾：`R-juggo`；招式：`R-juggo-G` 地面、`R-juggo-A` 空中、`R-juggo-X` 特殊/必杀
- 漩涡·香磷：`R-karin`；招式：`R-karin-G` 地面、`R-karin-A` 空中、`R-karin-X` 特殊/必杀
- 宇智波·佐助 须佐能乎：`R-sasuke_xz`；招式：`R-sasuke_xz-G` 地面、`R-sasuke_xz-A` 空中、`R-sasuke_xz-X` 特殊/必杀
- 日番谷·东狮郎：`R-toushirou`；招式：`R-toushirou-G` 地面、`R-toushirou-A` 空中、`R-toushirou-X` 特殊/必杀
- 朽木·白哉：`R-byakuya`；招式：`R-byakuya-G` 地面、`R-byakuya-A` 空中、`R-byakuya-X` 特殊/必杀
- 涅茧利：`R-mayuri`；招式：`R-mayuri-G` 地面、`R-mayuri-A` 空中、`R-mayuri-X` 特殊/必杀
- 日番谷·东狮郎 卍解：`R-toushirou_wanjie`；招式：`R-toushirou_wanjie-G` 地面、`R-toushirou_wanjie-A` 空中、`R-toushirou_wanjie-X` 特殊/必杀
- 朽木·白哉 卍解：`R-byakuya_wanjie`；招式：`R-byakuya_wanjie-G` 地面、`R-byakuya_wanjie-A` 空中、`R-byakuya_wanjie-X` 特殊/必杀
- 手鞠：`R-temari`；招式：`R-temari-G` 地面、`R-temari-A` 空中、`R-temari-X` 特殊/必杀
- 我爱罗：`R-gaara`；招式：`R-gaara-G` 地面、`R-gaara-A` 空中、`R-gaara-X` 特殊/必杀
- 日向·宁次：`R-neji`；招式：`R-neji-G` 地面、`R-neji-A` 空中、`R-neji-X` 特殊/必杀
- 李·洛克：`R-lee`；招式：`R-lee-G` 地面、`R-lee-A` 空中、`R-lee-X` 特殊/必杀
- 旗木·卡卡西：`R-kakashi`；招式：`R-kakashi-G` 地面、`R-kakashi-A` 空中、`R-kakashi-X` 特殊/必杀
- 黑崎·一护 零段：`R-ichigo_zero`；招式：`R-ichigo_zero-G` 地面、`R-ichigo_zero-A` 空中、`R-ichigo_zero-X` 特殊/必杀
- 井上·织姬：`R-orihime`；招式：`R-orihime-G` 地面、`R-orihime-A` 空中、`R-orihime-X` 特殊/必杀
- 碎蜂：`R-soifon`；招式：`R-soifon-G` 地面、`R-soifon-A` 空中、`R-soifon-X` 特殊/必杀
- 黑崎·一护 内虚：`R-ichigo_neixu`；招式：`R-ichigo_neixu-G` 地面、`R-ichigo_neixu-A` 空中、`R-ichigo_neixu-X` 特殊/必杀
- 黑崎·一护 半虚：`R-ichigo_xuhua_half`；招式：`R-ichigo_xuhua_half-G` 地面、`R-ichigo_xuhua_half-A` 空中、`R-ichigo_xuhua_half-X` 特殊/必杀
- 小南：`R-konan`；招式：`R-konan-G` 地面、`R-konan-A` 空中、`R-konan-X` 特殊/必杀
- 佩恩：`R-pain`；招式：`R-pain-G` 地面、`R-pain-A` 空中、`R-pain-X` 特殊/必杀
- 奇拉比：`R-killerbee`；招式：`R-killerbee-G` 地面、`R-killerbee-A` 空中、`R-killerbee-X` 特殊/必杀
- 大蛇丸：`R-orochimaru`；招式：`R-orochimaru-G` 地面、`R-orochimaru-A` 空中、`R-orochimaru-X` 特殊/必杀
- 自来也：`R-jiraiya`；招式：`R-jiraiya-G` 地面、`R-jiraiya-A` 空中、`R-jiraiya-X` 特殊/必杀
- 葛力姆乔·贾卡杰克：`R-grimmjow`；招式：`R-grimmjow-G` 地面、`R-grimmjow-A` 空中、`R-grimmjow-X` 特殊/必杀
- 乌尔奇奥拉：`R-ulquiorra`；招式：`R-ulquiorra-G` 地面、`R-ulquiorra-A` 空中、`R-ulquiorra-X` 特殊/必杀
- 旗木·卡卡西 神威：`R-kakashi_sw`；招式：`R-kakashi_sw-G` 地面、`R-kakashi_sw-A` 空中、`R-kakashi_sw-X` 特殊/必杀
- 宇智波·带土：`R-obito`；招式：`R-obito-G` 地面、`R-obito-A` 空中、`R-obito-X` 特殊/必杀
- 漩涡·鸣人 仙人：`R-naruto_xianren`；招式：`R-naruto_xianren-G` 地面、`R-naruto_xianren-A` 空中、`R-naruto_xianren-X` 特殊/必杀
- 蓝染·惣右介：`R-aizen`；招式：`R-aizen-G` 地面、`R-aizen-A` 空中、`R-aizen-X` 特殊/必杀
- 绯村·剑心：`R-kenshin`；招式：`R-kenshin-G` 地面、`R-kenshin-A` 空中、`R-kenshin-X` 特殊/必杀
- 宇智波·斑：`R-madara`；招式：`R-madara-G` 地面、`R-madara-A` 空中、`R-madara-X` 特殊/必杀

### 援助（34）

- 魂：`A-kon`
- 井上·织姬：`A-orihime`
- 四枫院·夜一：`A-yoruichi`
- 石田·雨龙：`A-uryuu`
- 更木·剑八：`A-kenpachi`
- 宇智波·鼬：`A-itachi`
- 天天：`A-tenten`
- 山中·井野：`A-ino`
- 手鞠：`A-temari`
- 我爱罗：`A-garra`
- 一护·虚·二段：`A-ichigo_white2`
- 草鹿·八千流：`A-yachiru`
- 托尼·斯塔克：`A-stake`
- 蒂雅.赫丽贝尔：`A-halibel`
- 葛力姆乔·贾卡杰克：`A-grimmjow`
- 自来也：`A-jiraiya`
- 四代火影：`A-minato`
- 土影：`A-tsuchikage`
- 纲手：`A-tsunate`
- 日向·雏田：`A-hinata`
- 碎蜂：`A-soifon`
- 涅音梦：`A-nemu`
- 黑崎·一护·修行：`A-ichigo_padipata`
- 市丸·银：`A-yin`
- 松本·乱菊：`A-rangiku`
- 宇智波·带土：`A-obito`
- 奈良·鹿丸：`A-shikamaru`
- 君麻吕：`A-kimimaro`
- 佐井：`A-sai`
- 鬼灯·水月：`A-suigetsu`
- 朽木·白哉：`A-byakuya`
- 山本元柳斎重国：`A-yamamoto`
- 志志雄·真实：`A-shishio`
- 宇智波·斑：`A-madara`

### 地图（14）

- 现世：`S-xianshi`
- 流魂街：`S-liuhunjie`
- 静涎亭：`S-jingyantin`
- 双极：`S-shuangji`
- 尸魂界通道：`S-shihunjietongdao`
- 斩魂刀冢：`S-jianchang`
- 十三番队：`S-zoulang`
- 木叶村：`S-muyecun`
- 温泉：`S-wenquan`
- 火影瀑布：`S-pubu`
- 楼顶：`S-louding`
- 宇智波村：`S-yuzhibocun`
- 森林：`S-senlin`
- 水影村：`S-wuyingcun`

逐项票、完整依赖边和可导入 CSV 均在随附 ZIP 中；**未创建 GitHub Issue**。

- 2027-01-02 15:24 UTC+08:00：原 Dot 原生与其唯一官方 Codex Cloud 分别执行独立单票。Cloud 保持 P0-08a；原 Dot 原生认领 P1 [R-gaara-A](issues/145-r-gaara-a.md)，依赖 R-gaara 已验证。恢复原暂停断点，优先实际原落地 J，未验不勾整票；与普通剑心及小南地面票不同任务，禁止共享调度覆盖。

- 225 R-kenshin-A · A 二段跳和落地首砍：键盘及可信触控已验两跳和 F65 合法首砍，原标签见本票，仍认领中，继续空击与瞬步。

- 225 R-kenshin-A · B 跳砍与原空中素材：原跳砍近身两击与高处触控空挥、落地恢复、原音画和缺音拒载通过。仍认领中。

- 225 R-kenshin-A · C 跳招、跳砍续招与着地：实机 U 直发、F85 拒绝与 F91 续接、空挥落地均通过。空中瞬步等未结，认领中。

- 225 R-kenshin-A · D 空中瞬步与二跳排他：空中 L 键盘、触摸、二跳耗尽及身体/原音效已测，鬼步待验，认领中。

- 2027-01-02 15:49 UTC+08:00：原 Dot 官方 Cloud 08a已发布小樱招2与佐助防守，第三轮额度限制；原 Dot 原生独立执行方接续08a下一原证 zhao1（无可接净patch，不计新验收）；另一个独立原生执行方继续145空中动作。各方单票、重型真机及共享合并协调；P0 17/20不变。

- 2027-01-02 15:51：R-kenshin-A 官方 Codex Cloud 原 A–D 已远端发布至 `9f076022`，因正常额度耗尽停止；Dot-03a 保留唯一认领，由正常可用的 Dot 6.2 Astra High 独立子执行方接续同票剩余验收。Dot-Direct 小南票仍独立、不得争用彼此工作树。未验项不标完成。

- 225 R-kenshin-A · E：普通剑心中性空中上/下鬼步已从默认练习入口键盘及可信双触控验收；原角色姿态与独占时钟通过，91 包未见独立主音。空中派生与整票仍未结，Dot-03a 认领中。

- 225 R-kenshin-A · F：普通剑心已从真实空中 J/U/L 完成上下六向鬼步，低气保留普通 L、触地优先及 A–D 回归通过。本提交发布后 Dot-03a 释放认领，原票未完成（1/2），P0 统计不变。缺 `snd_ghost_jump`，须补已登记 `main.swf`（69,431,196 字节，SHA-256 `5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e`）或有可核对来源的对应原音；不以 #21 替代。

- 2027-01-02 16:20：Dot-03a 已将 R-kenshin-A 空中动作实证发布 `638c8e6`，仅主音缺件，整票未完成且明确释放。P0 仍无可合法领取票，按全池优先级转而认领 [R-kenshin-G](issues/224-r-kenshin-g.md)（依赖普通 R-kenshin 已验证），只做地面招式与派生，空中音缺件独立保留；Dot-Direct 小南仍为独立认领。

- 2027-01-02 16:29：R-kenshin-G G1 普通 J1→J2→J3 独立分片已实证（真签名 #618、实际默认键盘/触控及 20/30/60 伤害），未完方向、摔技及接续，Dot-03a 仍只认领本票。

- 2027-01-02 16:43：R-kenshin-G G2a 地面下J原 F223 独立 checker、F234 自然/提前派生、F235 实际50伤害、F245 J3 接续及原 PCM 正反例验收通过，仍由 Dot-03a 认领同票；下一分片 G2b 上J两段。

- 2027-01-02 17:05 UTC+08:00：原 Dot 原生已完成并释放 P1 [145 R-gaara-A](issues/145-r-gaara-a.md)（master 548255b，2/2代表Mode40原形态空动作、禁止项及真落地；非全战斗全模式）。P0 仍17/20，08a 独立执行方认领，08b/09a待依赖；原 Dot 原生按全池优先级规则另认领单票 [149 R-neji-A](issues/149-r-neji-a.md)，依赖147已验，先核普通#539和先前未验断点，不重做他方任务。官方Cloud尚无可证额度恢复，保持唯一会话，正常原生接续。
- 2027-01-02 17:07：R-kenshin-G G2b 原上J F289/298 分段100/80、真一护挡击及破防、原音画正反例验收通过，Dot-03a 仍只认领本票；下一分片 G3 地面 U/方向技。
- 2027-01-02 18:24 UTC+08:00：R-kenshin-G G3a 原普通U F316–355、F324–335 四段推进根标记、真实左右距离矩阵/气/Type4/防御及原双音验收；正式默认键盘、可信触控与缺原音负例通过。Dot-03a 仍仅认领224，方向U/摔技及跨派生继续。
- 2027-01-02 17:44 UTC+08:00：R-kenshin-G G3b原下U F376–438、真实站直授/走先真守再授/持守恢复后授、原持续根标记39帧与双声精确14圈，双方真守/伤害/体力、反向空挥、缺音全验。Dot-03a仍仅认领224，下一独立补G2a原站立/防御下J授权，继续上U/摔技。
- 2027-01-02 17:59 UTC+08:00：R-kenshin-G 补原G2a站立/真防御下J合法授予，走真实F829守后下一世界拍入F221，受击hold拒；真实默认双方向近命中、远空挥、Checker零伤/原F235 50及J3后继、既有J2和G3b守势回归通过。原签名资源不变，Dot-03a仍只认领224，方向上U/摔技及跨派生继续；最终再合83e2eb4（含91514ef宁次空中输入顺序和独立Mode20佐助J3），相关Node 5/5，库存通过。

- 2027-01-02 18:13 UTC+08:00：原 Dot 原生释放 P1 [149 R-neji-A](issues/149-r-neji-a.md)，普通#539起跳/二段跳、空J/U/L、真实受击恢复、方向及优先级、底面/台面续接已逐片发布；公共上/下鬼步现有引擎真实九路径的几何、原蓝影、黑底独占时钟及回落通过，但原独立 `snd_ghost_jump`（主包 /_assets/2213_snd_ghost_jump.mp3）缺授权原件，明确未完成、不勾验收、不算闭票，保留其缺件与补件后复验指令，释放认领以按全池优先级选择下一张依赖就绪未认领任务。P0 仍17/20，08a独立认领，08b/09a待依赖。

- 2027-01-02 18:18 UTC+08:00：原 Dot 原生按全池优先级单票认领 [153 R-lee-A](issues/153-r-lee-a.md)，依赖151已验，先恢复旧153净补丁与验收断点，普通#472，不重做其他执行方，149已因原声缺件释放。P0 仍17/20，08a独立认领，08b/09a待依赖；唯一官方Cloud最新读仍限额失败，无可证恢复信号。

- 2027-01-02 18:16 UTC+08:00：R-kenshin-G G3c 原上U F444–465，真实F446–451钢体、F452原升空根110/Type6、真守5.5HP/22体、原J3 F203–210派生与F58原余量、真实默认键触/命中/空挥/钢体/后继、缺原音负例与逐样本原音画验收；Dot-03a仍仅认领224，继续G4摔技与G5；最终再合7c69355（独立Mode20鸣人第二墙击），相关Node 7/7，库存通过；再次合69f1cde（独立Mode20鸣人同向追击招3），相关Node 15/15，库存通过。
