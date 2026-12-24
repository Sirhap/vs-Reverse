# A-shikamaru：奈良·鹿丸：选择、召唤与结束

**要做什么：** 让奈良·鹿丸通过正常援助选单在真实对局里按原版规则可用。

**阻塞任务：** [CAT-A](032-cat-a.md)

**状态：** 已验证（默认 Mode40 正常入口，一护/鸣人、现世及原鹿丸影子束缚；第三关 Mode20 P2 宿主仍需独立整合）

## 验收

- [x] 真实选择→加载→召唤→命中/失手或效果→结束；核对实际音画、位置和资源。
- [x] 验证未准备/次数消耗、场景切换及残留清理，缺件不放行。


## 原素材与实际验收

- 上传的原 ZIP（SHA-256 `ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14`）明确包含 `assets/fighter/fz/shikamaru.swf`（16544 bytes，SHA-256 `c6892c137aebfbea492ee2f263543e2a2d7fc3dff9a0e993b3c636c6956f292c`）、原两面图和 assist.xml。输出保留 19 个原图形、根 F2–149/子 F1–65 源定位、F40–52 `atm0` 检测、独立 #43 F4–6 `atm1` 命中矩形，三个原声 PCM（6336、8820、11232）及既有签名共享 #397 type11 命中图/5344 PCM 原音。无重新合成音乐或素材替代。
- 无参数首页→练习→一护/鸣人→第26格奈良·鹿丸/我爱罗→现世，六项签名加载就绪。实际键 O 满槽召唤，在主人身后 30px 出现，F16–38 原演出停场。P2 正常左移进入实际距离，F42 检测成立，根 F80 跳转/F81 独立攻击者生成；子 F4 命中（实际碰撞 26.610×44.746px、type11/power10、HP1000→990、停顿24 wall），鸣人停 F1033、63→0 持续计数并解除。子 F65／根 F149 各自回收。实际 Canvas 原角色图集绘制573次，原3音、原命中音、出入场音与演出音真实启动，实画查看无替代。
- 低槽再按 O 拒绝，满槽恢复并正常右移离开检测覆盖后，第二次召唤走 F75 真失手路线、未生成独立攻击者、HP1000 不变；再满槽第三次召唤后由原暂停确认回标题，控件隐藏、旧世界 tick 固定、3.5 秒无旧图/音。
- 分别真实阻断鹿丸角色图、原音和头像，三次均停于完成两名主角后的鹿丸加载任务；无战斗/画音放行。相关既有自动 17/17。
- 第三关载入、CPU资格/守势、普通 Arcade KO 及任意阵容不能由本票的训练效果外推；时钟支持反向 seat 参数，真实第三关还应使用原自然抽样、准确舞台脚点及经签名的 P1 原格挡/受击姿态。混合攻击同帧、空中捕捉未验。未计入 ARC-2、CPU-2 或 MULTI-1 整票。

复核：本地 `play/html5/tools/serve-preview.py` + 设置 `BVN_PREVIEW_URL` 指向本地 `/html5/`，`node play/html5/tests/stock-default-shikamaru-training.browser.mjs`；逐次设 `BVN_SHIKAMARU_MISSING=actor|voice|face`。物理设备未验。


## 后续第三关 P2 鹿丸资源和宿主（不代表第三关已通关）

- 原首关和森林第二关的已签名两胜回合及原 WinnerState 生成第三关 Temari；真实 LoadingState 完成 [ichigo,temari,kon,shikamaru,louding,null] 六项队列，第四项拥有原鹿丸根/影子/子攻击/命中/原声/头像及共享出入场和必杀资源；所有权、一次性收据与伪造对象拒绝有效。源地图顶层脚点 Y115.5。
- 组件以真实第三关任务设置 Lv6，并把原 updateAssist 已抽取 roll 传入（不另抽 RNG）。守势 0.0499 小于原阈值 0.5/10，0.05 不通过；Lv1 守势、站立和两空中攻击态阈值为0，真实无召唤。低槽99、离地及攻击态不召；平台偏移出边界明确记录 unsupported-spawn（不是原版拒绝策略）。
- 固定入场坐标的组件验证：P2 鹿丸在屋顶 facing=-1，F44 探测→F81独立 #43→F4 接触真实 Ichigo F754 原守势矩形；源码 isBreakDef&&hitType==11 直接 doHurt，HP1000→990、停顿24、F777持续束缚+正常解脱。子F65、根F149独立移除，浏览器实际绘制264回调，原3 PCM 长度正确。原 Ichigo F777/F778 同 marker 矩阵（23976,0,0,67456,-166,-385）；原击中姿势未替代。
- 缺鹿丸 actor / type11 hit 音，均停3/6；缺屋顶停4/6；缺出场 BGM 停5/6；无伪造 ready 或替代场景。以上 Lv1/Lv6 两次真实资源与四次独立缺件验证均通过。
- 同帧竞争攻击/致死 type11 边界明确记录 unsupported-contact；本组件不是正常第三关 CPU 动作/比赛循环的验收，不宣称第三关真实通关或全部角色完成。待与原候选主机连接后再按 Arcade 整体验收。

复核：BVN_ROOFTOP_SHIKAMARU_LEVEL=1|6 node play/html5/tests/stock-arcade-forest-round.browser.mjs，坏件另设 BVN_ROOFTOP_SHIKAMARU_BAD=shikamaru|hit|roof|bgm，使用本地预览 URL 和 Chromium。
