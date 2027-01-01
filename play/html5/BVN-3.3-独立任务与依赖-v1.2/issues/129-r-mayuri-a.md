# R-mayuri-A：涅茧利：空中动作与落地续接

**要做什么：** 在真实对局里把涅茧利这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-mayuri](127-r-mayuri.md)

**状态：** 进行中（仅验证普通跳落地接砍1，整票仍开放）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 已验切片 · 普通涅茧利 #474 普通跳落地接砍1

- 条目核对。角色 `mayuri_fla/MainTimeline.as` 定义速度 6、跳力 15 和 tk、tz1、tz、k1。普通起跳、空中移动、再跳、瞬步、跳砍、跳招、空中必杀、下落、落地与恢复按 `FighterMcCtrler` 的状态及标签检查逐项核实。角色 `Timeline_1.as` F98 再授跳招，F109 另设「跳招21」落地。本次只验证普通跳落地，未将其他空中动作判为已完成或不适用。
- 依据。已登记 motion、j1、reactions 同属 F2 #474。普通跳 F53→58→63，跳过 F55 音。普通落地 F73，`touchFloor` 设 delay=1，`FighterMC` 两次动画回调后才授权，F73–74 不得提前，F75–77 可接，空过 F78 直接回站立。只接真实落地对象，按 `FighterKeyCtrl.attack` 排除上、下、跳，不修改地面按键或空中动作。
- 实测。无参数首页 → 练习 → 一护/涅茧利、魂/我爱罗、现世，六项就绪。修复前从 F74 持续按 J 到 F77 直接回站立。修复后 F74 持键到 F75 后接 F145 远距挥空，F76 键盘朝左、换边 F77 模拟触控朝右各 F146 命中一次，k1 Type 2，1000→980，横向速度 −3/+3。起跳后早按早松、授权期上+J 均无砍1。F53–77 及 F145–161 双向身体框与站立一致，攻击框仅 F146–147。核对画布、原 F147 #43 PCM 播放调用、恢复及退出。未测物理键盘、真机触屏或人耳听感。
- 复跑。启动本地 `tools/serve-preview.py`，设置 `BVN_PREVIEW_URL` 为无参数 /html5/ 地址及 `CHROMIUM_PATH`，运行 `BVN_ROOFTOP_FIGHTER=mayuri BVN_MAYURI_LANDING_J=1 node tests/stock-default-rooftop-rival-training.browser.mjs` 与 `node --test tests/stock-mayuri-*.test.mjs`。
