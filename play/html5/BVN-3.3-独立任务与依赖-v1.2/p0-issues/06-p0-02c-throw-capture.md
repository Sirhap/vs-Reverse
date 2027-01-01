# P0-02c：投技与交互捕获

**状态：** 进行中（02a 已验收）

**依赖：** P0-02a

**要交付：** 玩家可按真实距离/方向与输入授权触发投技，上下文捕获、释放、失败和受创按原版。

**原版/现有证据：** FIGHT-5，原多角色双投有效证据。

## 验收

- [ ] 至少一组完整双投正反向及抓取失败、低窗口/远距/抓技被阻断；投技期间双方状态锁、抓放时钟、伤害、回气、落地原证。
- [ ] 与普通攻击/防守/反制优先级同场验证，不把假命中当捕获，互抢和无法抓取目标拒绝。
- [x] 投技回合归属在战斗中止后清空；沿用现有公共 buffered floor throw。

## 已验分片：捕获跨局所有权

在当前已发布生产代码上补充独立真实入口回归，未改生产。正常无参 Mode40：一护/重吾、魂/我爱罗、现世地图。第一局真实键盘贴身方向J，在 F496 Type11/sh1 零伤捕获（双方1000HP、被捕获 F777），freeze 解开后的第一个 world（96→97，攻方仍 F496）重新按真实 Escape 退标题；原图集 draw29、#25 5344@22050 mono 实际播放一次。按同一正常菜单重新选角入场，generation 1→2，连续125个新world无旧 hold/contact/伤害/捕获动作/音画；新局物理触摸 Numpad1 + ArrowLeft 再独立捕获，220→221，F496暂停退出，draw28、#25 一次，双方保1000，页面和外网请求异常均无。原有生产符合该边界，测试-only。复验 `BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-default-juggo-capture-round-scope.browser.mjs`（已签资源、Playwright）。

## 已验分片：抓技与普通攻击同世界反击

复用既有正常无参 Mode40 一护/鸣人初始样板。真实 D 与 ArrowLeft 贴近距25；P2真实 Numpad1 world38 F129，释放并观察四个world到F131；P1真实 D+J world43进F405，下一world同一真实碰撞快照两接触：P1 `sh1` Type11 F406→132 零伤，P2 `k1` Type2 F132→406 1000→980，双方 F777/F1033、state21。最后普通命中停顿3（两outer callback不跑world、第三恢复），70个outer回调后双方F1、无迟发sh12/F411—412/重伤，原throw/catch/ordinary-hit三图集实际绘制、5344@22050、8064@44100、16128@22050原声各一次running。真实原界面输入和结果，现生产已正确，测试-only。复验 `BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_THROW_COUNTER=1 BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 node play/html5/tests/stock-training-fight.browser.mjs`（真实已签资产、Playwright）。

其余双向接触、抓失败/低窗/远距/被阻断、真正两席互抢与反制优先级仍按前两项核既有证据及必要新增验证，不勾父票整项。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
