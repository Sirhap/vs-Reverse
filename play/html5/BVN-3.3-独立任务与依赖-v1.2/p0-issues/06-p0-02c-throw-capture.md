# P0-02c：投技与交互捕获

**状态：** 已完成（代表原证范围，B1–B4 真实入口和双轴验收通过）

**认领方：** 已归档（Dot，2027-01-01；无当前认领）

**依赖：** P0-02a

**要交付：** 玩家可按真实距离/方向与输入授权触发投技，上下文捕获、释放、失败和受创按原版。

**原版/现有证据：** FIGHT-5，原多角色双投有效证据。

## 验收

- [x] 至少一组完整双投正反向及抓取失败、低窗口/远距/抓技被阻断；投技期间双方状态锁、抓放时钟、伤害、回气、落地原证。
- [x] 与普通攻击/防守/反制优先级同场验证，不把假命中当捕获，互抢和无法抓取目标拒绝。
- [x] 投技回合归属在战斗中止后清空；沿用现有公共 buffered floor throw。

## 已验分片：捕获跨局所有权

在当前已发布生产代码上补充独立真实入口回归，未改生产。正常无参 Mode40：一护/重吾、魂/我爱罗、现世地图。第一局真实键盘贴身方向J，在 F496 Type11/sh1 零伤捕获（双方1000HP、被捕获 F777），freeze 解开后的第一个 world（96→97，攻方仍 F496）重新按真实 Escape 退标题；原图集 draw29、#25 5344@22050 mono 实际播放一次。按同一正常菜单重新选角入场，generation 1→2，连续125个新world无旧 hold/contact/伤害/捕获动作/音画；新局物理触摸 Numpad1 + ArrowLeft 再独立捕获，220→221，F496暂停退出，draw28、#25 一次，双方保1000，页面和外网请求异常均无。原有生产符合该边界，测试-only。复验 `BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-default-juggo-capture-round-scope.browser.mjs`（已签资源、Playwright）。

## 已验分片：抓技与普通攻击同世界反击

复用既有正常无参 Mode40 一护/鸣人初始样板。真实 D 与 ArrowLeft 贴近距25；P2真实 Numpad1 world38 F129，释放并观察四个world到F131；P1真实 D+J world43进F405，下一world同一真实碰撞快照两接触：P1 `sh1` Type11 F406→132 零伤，P2 `k1` Type2 F132→406 1000→980，双方 F777/F1033、state21。最后普通命中停顿3（两outer callback不跑world、第三恢复），70个outer回调后双方F1、无迟发sh12/F411—412/重伤，原throw/catch/ordinary-hit三图集实际绘制、5344@22050、8064@44100、16128@22050原声各一次running。真实原界面输入和结果，现生产已正确，测试-only。复验 `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_THROW_COUNTER=1 BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-training-fight.browser.mjs`（真实已签资产、Playwright）。

## 已验分片：原0.1秒抓取窗口第5/6帧

正常无参 Mode40 一护/重吾，真实接近且同地暖体。原#505没有变身标签；J与K在原规则下普通攻跳互斥，真实同时按 Numpad1+Numpad2 一world只采抓取J边沿，松开双键；在第5/6world仅按ArrowLeft。正例 W96→101（W+5）：F495入摔、F496 Type11 1000→1000、F501 Type3 1000→950、原throw/capture/heavy图实际绘制，四原声 5344@22050/5787@11025/4130@11025/8064@11025 各一次running，实际恢复回站退标题。反例 W95→101（W+6）：不入摔、无接触/伤害/特殊图和音，恢复退标题；两场EXIT0。复验 `BVN_JUGGO_THROW_BUFFER=5|6 BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-default-juggo-chain.browser.mjs`（分别5和6）。

第一项的其余完整双投/镜向/远距/暖防/不可抓目标及回气有既有真实证据：[重吾](../issues/110-r-juggo-x.md)、[一角](../issues/086-r-ikkaku-x.md)、[一护](../issues/042-r-ichigo-x.md)、[迪达拉低气](../issues/102-r-didala-x.md)；本轮B2补同帧普通反击、B3补真实低窗。B4 补齐真实两席同拍互投，并保留训练 P2 与原 Arcade P1 的独立入口。

## 已验分片：真实两席互投、单投与远距（B4）

原版 #642 一护 F405→406/407 sh1、#737 鸣人 F520→521/522 sh1；Type11 power 0；原 GameMainLogicCtrler 在结算前双向读取同一帧几何。鸣人 F526/527 sh12 Type3 power 50、F525 双声，F540回站；捕获受击 F777/F1033。最小接入正常 Mode40 一护/鸣人、魂/我爱罗、现世地图，复用有签原包、公共抓取时钟、认证实际 body、保护恢复及音画，不借 Arcade mission 或他角色形态。

- 真实默认入口（原验基线 5361f59f）：物理贴近 gap21.75，world42 一护 F406 与鸣人 F521 同拍双方 sh1，均为 Type11 零伤，双方 1000HP，24 冻（23次无世界推进），原 #397 两独立特效及两 #25 5344@22050 mono PCM 实际 running；第34动画回站，35后恢复，world114 双方F1，无迟发 sh12/F410/F525。正常单P2：world42 F521零伤，world52 F526 sh12 50伤害，一护950HP/鸣人1000，world142回站；原鸣人图集、#397/#651及 #25、F525 #84/#115、真实一护受击#2、#9均实际绘制/PCM running。远距 gap263、world2 普通J F129零接触、不误入投技。三场真实浏览器 EXIT0。
- TDD：重复新J、W+5/6、同按J+K优先、签名 clock/裸矩形拒绝、普通钢 F191 被原Type11捕获、后段真实签名防守组件（997.5HP/90气/3冻）、墙边真实物理走近 F526 攻方反冲0→+7、下一world+3.5并衰减6.1，以及 P1 S+J F197 kj1 与 P2 F521 sh1 双采样（P2 920HP、P1 1000HP、P1 F777/P2 ground-u-fly、24冻、旧clock/pack清除）均实际通过。独立规格和标准双轴复审通过。固定候选 Node/AS3 64/64；在最新 03a 基线合并无冲突的 air-U 调度行后，相关新增投技/防御/空U回归 32/32，库存重建和 --check/Python 1/1，通过，3150原资产摘要不变、总4324条。
- 正式发布：`70556beb6240a27c52f13a28e0208ab738ac5d89`，父 `3f1b0dd4240032db2a2c67b0464bfd3018a93a05`，tree `46c047399619b873a3f79040499925419c0621a1`。正式浏览器复验：`BVN_DEFAULT_ENTRY=1 BVN_TRAINING_NARUTO_THROW1=dual|single|far BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-training-fight.browser.mjs`（分别运行三种）。源码复验 `node --test play/html5/tests/stock-naruto-training-throw1.test.mjs`。本票所列代表边界验收全部通过，关闭。
- 保留事实边界：后段防守为真实签名组件证据，不冒称首次捕获后同局自然防守；未实证其他场地、配对、P1 W+J/S+U/J3/空J 与新投技同拍的全部组合、带旧副速度入Type11以及sh12后段特殊钢体，亦不宣称全角色全部招式已还原。原279票与九项父目标另行验收。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
