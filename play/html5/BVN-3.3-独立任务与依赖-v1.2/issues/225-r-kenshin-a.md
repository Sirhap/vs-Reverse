# R-kenshin-A：绯村·剑心：空中动作与落地续接

**要做什么：** 在真实对局里把绯村·剑心这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-kenshin](223-r-kenshin.md)

**状态：** 未完成（P1；A–F 动作分片已验证，原鬼步独立主音缺件，整票不关闭）

**认领方：** 无（本提交发布后 Dot-03a 明确释放；仅补件后重新认领）

**历史认领：** Dot-03a（独立云端协作者，2027-01-02 15:18 UTC+08:00；P0-05a 已完成释放，当前仅本票；15:51 Codex 额度耗尽，同一认领由正常 Dot 6.2 High 接续）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [x] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## A 二段跳和落地首砍

- 认领 `6fddf35b4f0252529cc96888cfac57b339c12d7e`。用户提供 assets-original.zip 的 SHA-256 为 ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14。仅取 fighter/kenshin.swf（2dbcc860…a899）与 config/fighter.xml（b8efb5cc…2624），同 223。普通剑心 slot54/F2 #618，非 F3 #1411。逐个读取原 1108 帧标签，与 kenshin_fla/全动作_1.as 和 MainTimeline.as frame2 对照。
- 地面及通用标签为站立 1、走 10、瞬步 27、砍1/2/3 156/174/194、砍技1/12/2 221/234/274、招1/2/3 316/376/444、摔1/2 471/488、防御/恢复 828/837、被打 845、击飞及落弹倒起 858/863/873/882/891、起身 912。必杀/1/0 520/555/601、上必杀 624、超必杀 687、万解 1069，过场开场/胜利/失败 932/1012/1042。224/226 另验。
- 空中条目为起跳/跳/跳中/落/落地 43/48/53/58/63、跳砍 80（F91 开放跳招）、跳招/2/3 105/110/128。FighterMain.as 45–47 两跳一次空击。FighterMcCtrler.as 246–253、419–445、987–1053、1169–1197、1390–1453、1546–1569 和 FighterKeyCtrl.as 70–97、164 起限定空中 J/U、二跳和复用瞬步 L，空中必杀因无此标签而不授权。普通落地 setAttack 延迟 1，第二动画回调后才读 J，排除上下及跳。经典 jumpQuick 不适用。共用鬼步条件独立于这些根标签，未据缺代码判为不适用。
- 红例：真实练习 P2 剑心，落地触控 J 原先走 64/65/66/67/1，未进首砍。另一次空中按 J 真实 j=true、y=515.75 仍 move F48，留下一片。Node 初测 F65 未得到 156。复用 jump-preview-state 的真实落地授权及 roleAirJump，限定 Mode40 P2；拒绝克隆授权、过早、下+J 和跳+J。
- `node --test tests/stock-kenshin-motion.test.mjs tests/stock-jump*.test.mjs tests/jump-preview-state.test.mjs` 60/60。play/html5 本机 HTTP 无参首页，`BVN_PREVIEW_URL=http://127.0.0.1:8125/html5/ CHROMIUM_PATH=/usr/bin/chromium BVN_ROOFTOP_FIGHTER=kenshin BVN_KENSHIN_AIR=1 node tests/stock-default-rooftop-rival-training.browser.mjs` 通过。现世一护/剑心，键盘 K、真实触控 J，F64/65→156…170→1。首跳及触控二跳 y=570/424.25，均 vecY=-17，实际原画原声、回标题通过。继续空击和空中瞬步，保留认领。

## B 跳砍与原空中素材

- A 已发布 `4969973cde79a5e5ad8f90479fbb8548e3947a4c`。A 的 j=true 仍 F48 红例已修。用已验签 SWF、fighter.xml、固定摘要 FFDec 26.6.0，`python3 tools/export-stock-kenshin.py --air-only <assets> <ffdec.jar> <out>` 导出 #618 的 61 个根帧与 #83 十子帧。核对外层、每帧 bdmn、tkatm/tzatm 矩阵及四份音效 SoundInfo 和 PCM，清单 SHA-256 971ecb478290245bc32caf05f42b9ae44d0a2df5e6bcdf79f65e854d38138b16。未取音乐。
- P2 练习用真实跳跃授权，F80 后横移，F82 原 #39 截至 out44=5286。实测推翻最初单次命中假设。F83–89 tk 持续，GameMainLogicCtrler.as 305 每次重读实时交集，FighterMcCtrler.as 929/1739/1898 在 4 个动画回调后重新允许受击。A 浏览器命令近身键盘 F83、87 两次各30至940，x=-1/y=7，首交集宽19.94219高44.71463，5286样本一次、Type1 7423样本两次，原空中图40绘制。跳高后可信触控 J F80–97→58→63…67→1，36绘制，零接触无命中声，正常退出。
- 旧预览进程的音频白名单对新 #39 返回404，正式第二加载任务拒绝。库存重建后重启预览服务转200，另加 `BVN_ROOFTOP_RIVAL_MISSING=airVoice` 断供 #60，实际 blocked=1、仅完成一护、admitted=false。合并 812e863 后 `node --test tests/stock-kenshin-*.test.mjs tests/stock-gaara-landing-j.test.mjs tests/stock-jump*.test.mjs tests/jump-preview-state.test.mjs` 64/64。待验跳招派生、落地段与空中瞬步。

## C 跳招、跳砍续招与着地

- B 已发布 `7d2d69a9c9fb1aed98211684b28bcd83c256ff25`。#618 全动作_1.as 跳招 105→110→128，先以真签跳跃接 U 复现无 F105。`node tests/original-stock-kenshin-air.browser.mjs`（同 A 环境）原包独立时钟 32 个帧变化，F106 气 201→206，F110 下冲，F128 触地。触地同拍有动画回调时直接绘制 F129，仍只播一次 F128 音。F130 endAct，F149 回站立。
- A 同一无参首页浏览器命令实测，可信触屏 U 在 F113 命中 tz Type7 80→920，F85 提前键盘 U 被拒至 F97，F91 后 U 成功于 F112 命中。拉远后 U 零接触，仍有原落地段至 F148，Canvas 空招绘制 92 次。#57/60/90 分别实播 5938/6345/9216 样本各一次。复用签名火焰、击飞和落地效果。B 的 Node 回归 64/64。空中 L 与鬼步仍待验。

## D 空中瞬步与二跳排他

- C 已发布 `d34a9784b7c862cc82cc826041bc17d25e404ee0`。原首页 Mode40 Numpad3 被隐藏，新增可见断言实测 true !== false。仅对现世普通剑心开放已签名跳跃的 L。FighterMcCtrler.as 987–1053/1390–1406 与 全动作_1.as 28/29/32/38，F28 #365、#18，F29 dash(4.5)，F32 dashStop(.5)，F38 接落。虽 F29 setBisha 等，悬空状态15不在 FighterActionState.isAttacking 的 10–13，且没有独立空必杀。
- C 同一签名测试验证 F27–33 身体为空、34–37 恢复，速度 54，跳数归零，F58 接回。体力30→0不过载，29→0过载，过载且29拒绝，拒绝复制跳跃与 #1411。A 浏览器命令二跳后 L 无位移技、无尘无声，键盘及可信触控单跳 L 扣至70，F32 起可受击，#18 实播17952样本各一次，落地声3990并回站立。落地与动画同拍时可直显 F64。另按 Numpad5 未切到必杀。B 的 Node 命令附加 `tests/*dash*.test.mjs` 116/116。鬼步另验。

## 执行接续

- 2027-01-02 15:51：R-kenshin-A 官方 Codex Cloud 原 A–D 已远端发布至 `9f076022`，因正常额度耗尽停止；Dot-03a 保留唯一认领，由正常可用的 Dot 6.2 Astra High 独立子执行方接续同票剩余验收。Dot-Direct 小南票仍独立、不得争用彼此工作树。未验项不标完成。

## E 中性空中上/下鬼步（#618）

- 以 `1ec0c411` 为基线合并小南独立分片，不改其实现。先从无参正式首页选练习→现世→普通剑心 P2，真实键盘跳至 F53 后 ↑+L；旧版仍 F53、气 300→300，原要求的鬼步未出现。另发现触控 ↓ 被隐藏；只在本角色的练习入口展示上下方向，退出恢复原用途。
- FighterKeyCtrl.as 94–97、199–207 和 FighterMcCtrler.as 1054–1061、2156–2231：上/下鬼步独立于普通瞬步授权。用真签动作源和已有独占时钟：气 60、体力 80，单跳后上鬼步先付普通空瞬 30，升至 #618 F48 / #25；下降 #618 F58 / #30。二跳已耗尽仍可上鬼步（不再付 30）。剑心 F48 子图静止，F58 四子帧；共用无伤、穿越、锁定对手、朝向、受击恢复及原蓝色残影，不用一护图。
- `BVN_PREVIEW_URL=http://127.0.0.1:8139/html5/ BVN_ROOFTOP_FIGHTER=kenshin CHROMIUM_PATH=/tmp/chromium BVN_KENSHIN_GHOST=1 node tests/stock-default-rooftop-rival-training.browser.mjs`。云机系统启动器缺实际二进制，改用可工作的 Chromium 158.0.8127.0：上鬼步键盘 y=403→297.5，13 动画拍，黑/蓝像素 424344/2455；下鬼步真实浏览器双点触控 y=474.5→577.5，8 拍因严格过底提前结束，424154/2606。两次气均 300→240；期间对手/世界冻结，无接触或误播普通瞬步 #18、地面鬼步 #21，最终回标题。非物理手机测试。
- `node --test tests/stock-kenshin-*.test.mjs tests/*ghost*.test.mjs tests/*dash*.test.mjs tests/stock-jump*.test.mjs tests/jump-preview-state.test.mjs` 124/124；含非本席、F3 #1411、伪造运动票据、气与过载体力不足、精确边界和二跳耗尽。离线清单重建后 `python3 tools/rebuild-offline-inventory.py --check` 通过。
- 独立原音缺件：EffectCtrl.as 953–962 调主包 `snd_ghost_jump`；FighterEffectCtrl.as 146–152 只在鬼步的走路回调调 `ghost_step`。核对授权 ZIP 的全部 91 个 SWF 的 ExportAssets/SymbolClass，只有 effect.swf #313 XG_ghost_step / #21 snd_ghost_step，没有 snd_ghost_jump。这里有真实位移和残影，不伪造主音、不以 #21 填空。仅计中性空中入口；空中动作中的转换、整票和缺音仍未通过。

## F 空中动作内取消、落地先后与缺件交接

- E 已发布 `2a8631ab0245ee2e3531ba67b7d4297afe7aeef0`。FighterMcCtrler.as 708–718、976–1061、1389–1406、1546–1568、2156–2231：空中控制先处理 J/U、跳及普通 L，再轮询上/下鬼步；不以角色缺少单独鬼步标签判不适用。通过真实根帧和当前角色动作收据继承剩余空击、跳数、速度和重力；鬼步结束不重放被打断的刀、落地技或普通瞬步音。
- 新默认入口红例：F84 跳砍中 ↓+L 后仍 F85，气 300 未扣。修复后 `BVN_KENSHIN_GHOST_CANCEL=1` 运行与 E 相同默认入口测试，剑心 #618 J 的 F84↓/F92↑、U 的 F108↑/F112↓（浏览器可信双触控）、L 的 F30↓/F34↑（键盘）六种均成功：上升切 F48、下降切 F58，每次气 300→240、没有重复普通瞬步扣费；上向三次按时钟结束、下向三次按底边提前结束。对手世界冻结，未播假音、无旧招残留/命中；全部落地回 F1，正常退出至标题。
- 两条先后序新红例：① 气不足 60 或已过载且付普通 L 后不足 80，原实现会把两者全拒；实际签名包的 `node tests/original-stock-kenshin-air.browser.mjs` 验到 ↑+L 分别保留 F27：气 59/体 100→59/70；气 201/体 79→201/49，鬼步不启动。伪造空击/空瞬收据、错帧、错形态和地面也拒绝。② 真实自由落体 y=562.25→570、F53→64 那一拍，触地回调优先，不再误消耗鬼步。E 的相关 Node 命令 125/125。串行合入小南、我爱罗等最新 `d78bfe8c` 后，加跑 `tests/stock-gaara-*.test.mjs tests/stock-konan-*.test.mjs`，共 139/139；离线 release `8ff8784da8e5ea289ec90819c7d99f2779f5cee67190f282063618f7591d7e08` 经重建与检查一致。
- 回归 `BVN_KENSHIN_AIR=1` 的正式入口：F65 延迟接 F156、双跳 y=570/424.25、两次真实跳砍/空挥、跳招 F91 授权与落地音再次通过。跳数耗尽后正常瞬步拒绝；可用时键盘及可信触控 L 各播一次 #18（17952 样本）、落地 3990。控制测试不声称物理手机，也未将同一回调任意多动作键的全部排列写成实测。
- 测试曾用固定 40ms 后松键，只读到一次 F92→F93、气未扣，没有记录当时高度或游戏实际收到的组合，不能据此认定是触地或输入漏采。现保留红例，游戏规则不改：真实按键保持到紧邻的第一外拍，拒绝跨帧补算。无参首页外拍 996 原状态 10 / F92，y=513.5、距对手 63.75、无接触、世界在走；997 游戏已采样 L、J/K 已松，立即切 F48、气 300→240、世界冻结。其余五路同样在紧邻第一拍切换。独立签名资源改变真实出招拍而非修改坐标：同是 F92，y=506/508.25/518.75/544.25、目标左右均可；三种较晚时机均已落到 y=570，左右均拒绝。准备场景只多给资源 I/O 墙钟时间，不放宽动作采样断言。
- 最终合入小南 G3b、我爱罗空瞬刹车及 08a 的 master `396c9ecc`。共享文件仅并入独立剑心分支；该基线的相关 Node 检查 143/143，全通过。离线清单重建与 `--check` 一致，release `a0de3ba5f603dda8679f553fbca0123301f5a051bb67e86f40c8c6d58ba74c9c`。
- **整票未完成，发布本分片后释放认领。** 第二项拆分与不适用出处完成（A–F；无独立空中必杀，经典 jumpQuick 不适用）；第一项音画完整性仍因独立 `snd_ghost_jump` 缺失未勾。通过 E 的 91 个授权 SWF 的 SymbolClass / ExportAssets 扫描只能核到 #313 与 #21 地面走步独立效果；不可用 #21 代主音。仓库 `BVN-ANALYSIS.md`、`tools/export-round-opening-audio.py` 登记的原主包是 `main.swf`，FWS14，69,431,196 字节，SHA-256 `5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e`。本次可访问的授权素材中没有主包文件或可核验的该音频样本。补入匹配主包或可核验来源的独立原音后，新认领者须核对绑定/SoundInfo/PCM，并在正常入口用上下鬼步实播同一原音一次、拒绝及落地路径不误播，再评整票。不将缺件解释为“不适用”。
