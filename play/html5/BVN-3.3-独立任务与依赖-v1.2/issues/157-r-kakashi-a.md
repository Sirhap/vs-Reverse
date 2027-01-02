# R-kakashi-A：旗木·卡卡西：空中动作与落地续接

**要做什么：** 在真实对局里把旗木·卡卡西这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-kakashi](155-r-kakashi.md)

**状态：** 认领中（A1 已验，本次仅 A2 普通二段跳）

**认领方：** Codex Cloud-157，2027-01-02 20:29 UTC+08:00。核二段跳原时序、横向输入、体力及着地边界。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原版条目与分片

- 普通外层 F2 → #642，授权原件 `assets/fighter/kakashi.swf` SHA-256 `b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958`。与 `stock-kakashi-motion`、`stock-kakashi-j1`、`stock-kakashi-encounter` 三个已签包相符。原图层、身体框及攻击框逐帧比对 F44–68 和 F140–156，只有 F143–144 有 k1atm。取原 SWF 的 #40、#54 解码，分别与对应 WAV 的 8064 个采样一致。
- **A1 已验**　地面普通 K，F44 起跳、F49 跳、F54 跳中、F64 落地，F66–68 允许接普通 J，未接则 F69 回站。普通跳跃到顶时控制器直接设置 falling，未经过另有标签的 F59「落」。F59 另随跌落路径验证。
- **后续待验**　二跳、移向、台面下落、空中瞬步与受击恢复。F81 跳砍（tk，类型 1，30 伤，F89 授跳招、F93 idle）、F108 跳招（F114 发 tzatm，tz 类型 6，50 伤，F127 idle）各拆一片，含许可、禁止、命中、空挥与落地。#642 无「空中必杀」标签，`FighterMcCtrler.setBishaAIR` 先检查标签，故该默认授权不适用。实战禁用输入仍待验。

## A1 · 普通落地接 J（2027-01-02）

1. 原 `FighterMcCtrler.doJump` 以 `goFrame("起跳",false)` 停在 F44，两次动画回调后直达 F49。`FighterMC.goFrame/renderAnimate` 此时不推进主时间轴。F46 虽有 #40 声音标签，普通跳跃不会经过或播放它。`touchFloor` 在「落地」上设置 delay=1 的 setAttack，按 `delay-- <= 0` 在第二次回调后生效。`FighterKeyCtrl.attack` 排除上、下、跳，允许水平键。`kakashi_fla/Timeline_1` 的 F69 回站，J1 的 F143 移动、F153 收招、F157 回站沿用原实现。
2. 修前 Node 在 F66 得到空动作。正式入口第 377 tick 记录 F66 真 J 后直接 F67、68、站立，无 J1 图声。修后只在已签 Mode40 练习 P2 接入公共落地授权，核对本体、当前身体缓存、位置、朝向及速度。使用或继续移动时释放该次授权。站立、走中、其他角色与模式沿用原路径。
3. 无参数首页 → 练习 → 一护 / 普通卡卡西（第 29 格）→ 魂 / 我爱罗 → 现世。实键 F66 左 + J 远空，F67 向左近身键盘 J、P1 跳过换边后 F68 向右模拟触控 J。两次近身均 F143 单次 k1 类型 2，一护 HP 1000 → 970、水平受击速度 −3 / +3。两向核对画布源图裁切、镜像和恢复；三次出招各播一次 F144 #54 原 PCM，只有近身出现 22050 Hz 单声道 16128 采样接触音。早按及上 / 下 / 跳 + J 均不出招。正常恢复后暂停退标题，3.5 秒无旧战斗推进。触控为 Chromium 模拟，未验实体触屏。
4. 在 `play/html5` 运行 `python3 tools/serve-preview.py --port 8358`。另一个终端同目录执行下列命令。Node 106/106，覆盖双向 F64–65 冷窗、F66–68、过期、重复、伪造、错误形态与模式等边界。

```sh
export BVN_PREVIEW_URL=http://127.0.0.1:8358/html5/ CHROMIUM_PATH=/usr/bin/chromium
BVN_KAKASHI_LANDING=1 node tests/stock-default-kakashi-training.browser.mjs
node --test --test-concurrency=1 tests/stock-kakashi-first-j.test.mjs tests/*landing*.test.mjs tests/stock-jump.test.mjs tests/jump-preview-state.test.mjs tests/stock-jump-ledge-admission.test.mjs
node tests/stock-kakashi-first-j.browser.mjs
node tests/original-stock-kakashi.browser.mjs
node tests/original-stock-kakashi-encounter.browser.mjs
python3 tools/rebuild-offline-inventory.py --check
```
