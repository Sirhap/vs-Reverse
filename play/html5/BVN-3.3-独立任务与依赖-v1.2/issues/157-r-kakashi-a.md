# R-kakashi-A：旗木·卡卡西：空中动作与落地续接

**要做什么：** 在真实对局里把旗木·卡卡西这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-kakashi](155-r-kakashi.md)

**状态：** 未完成（A1 落地接 J、A2 二段跳、A3 普通跳砍已验证，其他分片待做）

**认领方：** 无。Codex Cloud-157 于 2027-01-02 20:49 UTC+08:00 释放认领。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原版条目与分片

- 普通外层 F2 → #642，授权原件 `assets/fighter/kakashi.swf` SHA-256 `b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958`。与 `stock-kakashi-motion`、`stock-kakashi-j1`、`stock-kakashi-encounter` 三个已签包相符。原图层、身体框及攻击框逐帧比对 F44–68 和 F140–156，只有 F143–144 有 k1atm。取原 SWF 的 #40、#54 解码，分别与对应 WAV 的 8064 个采样一致。
- **A1 已验**　地面普通 K，F44 起跳、F49 跳、F54 跳中、F64 落地，F66–68 允许接普通 J，未接则 F69 回站。普通跳跃到顶时控制器直接设置 falling，未经过另有标签的 F59「落」。F59 另随跌落路径验证。
- **A2 已验**　普通 K 二段跳、左右空移、提前按键、第三跳限制与落地恢复。
- **A3 已验**　F81 普通跳砍，F85–88 攻击窗，F89 授跳招，F93 收招。
- **后续待验**　台面下落、空中瞬步与受击恢复。F108 跳招（F114 发 tzatm，tz 类型 6，50 伤，F127 idle）另验独立输入与 F89 续招、禁止、命中、空挥与落地。#642 无「空中必杀」标签，`FighterMcCtrler.setBishaAIR` 先检查标签，故该默认授权不适用。实战禁用输入仍待验。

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

## A2 · 普通二段跳（2027-01-02）

- 原 `FighterMain.jumpTimes=2`，普通 #642 速度 10、跳力 16。`FighterMcCtrler.renderJumpAnimate` 到 F54 后经 5 次动画回调恢复 K，`doAirJump` 延迟 1 次回调再启 F49。`FighterKeyCtrl.jump` 排除 J。普通二跳检查剩余次数，30 点体力门槛属于 `doDashAir`。空移由 `doAirMove` 读取水平输入，每 world 5 px。落地恢复 2 次，回站才重新接受地面 K。
- 修前公共时钟两项 Node 已绿，正式 Mode40 持 K 却停在 F54、y=441、纵速 0。只为已签普通 P2 的常规跳跃接入公共空跳授权及原跳跃特效包，保留平台下落和其他模式的现有范围。
- 无参数首页练习，沿用 A1 选人和现世。Chromium 实键 K 朝右、模拟触屏 K 朝左（横移均用方向键），两次都从 F54 经 12 world 到第二次 F49，y=438.9、纵速 −16、剩余 0，最高 y=306.9。分别横移 +25 / −25 px。持续按过第二次重新授权也无第三跳。提前短按只跳一次，最高 y=438。三路都无攻击接触，F64 落回 y=570、F1 回站，退标题后旧战斗停止。未验实体触屏。
- 两向核对角色源裁片、身体框及空攻击框。原 `EffectModel` 的 jump / jump_air / touch_floor 分别绑定 `effect.swf` #181 / #172（加色）/ #196，原件 SHA-256 `4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc`。#7 与 #17 从授权包解码后逐采样匹配。实机画布与运行中音源捕获双跳 #7、#7、#17，提前短按 #7、#17。#7 是单声道公共效果，未触发角色 F46 的双声道 #40。
- Chromium 另以已签角色调用训练入口函数，两向 18 例通过。体力 0 和 29 均可二跳且不扣体力，下降期补按可跳，错误形态、Mode22、J+K 不获二跳，禁用输入及主地面下+K 不起跳。低体力由独立测试设置初值，正式对局未改状态。Node 97/97，离线库存 4510 项校验通过。
- 沿用上方预览服务器和环境变量，复验命令如下。

```sh
BVN_KAKASHI_SECOND_JUMP=1 node tests/stock-default-kakashi-training.browser.mjs
node tests/stock-kakashi-second-jump.browser.mjs
node --test --test-concurrency=1 tests/stock-kakashi-second-jump.test.mjs tests/stock-kakashi-first-j.test.mjs tests/stock-kakashi-landing-j.test.mjs tests/stock-jump.test.mjs tests/stock-jump-ledge-admission.test.mjs tests/jump-preview-state.test.mjs tests/stock-held-k-landing.test.mjs tests/stock-gaara-second-jump.test.mjs tests/stock-air-dash-jump-priority.test.mjs
python3 tools/rebuild-offline-inventory.py --check
```

## A3 · 普通跳砍（2027-01-02）

- 原 `kakashi_fla/Timeline_1` 的 F81 开空移，F89 调用 `setSkillAIR`，F93 调用 `idle`。`MainTimeline` 的 tk 为类型 1，原伤 30，hitx 5、hity 4、hurtTime 500。`FighterMcCtrler.renderAirAction` 先处理 J 再读水平输入，`doAirAttack` 消耗一次空中攻击并清零跳跃次数。原 F49 写入纵速 −16，下一 world 先离地再读 J。修前无参练习 K 后真 J 仍在 F49（y=554.25），首版最早输入也在 world 5 错过 F81。现两向 world 5 和 7 都能进入 F81。
- 从授权包普通 #642 的深度 23 导出 #51、53、56、58、60、62 六个原裁片和逐帧身体框。只有 F85–88 有 tkatm。两次导出 PNG 和清单逐字节一致。F83 StartSound `360002a6140000` 复用同源 #54，按 OutPoint 只播前 5286 / 44100 秒。原 #54 的 8064 个采样、effect.swf #27 的 7423 个采样均独立解码核对一致，未用替代音。
- 沿用 A1 无参数 Mode40 入口、选角与现世。在 Chromium 用实键 K 后立即右 + J，F81 水平移动 5 px，远空零接触。近身实键向左和一护跳过换边后模拟触控向右、触控 J，两次均在 F85 只命中一次，一护 HP 1000 → 970、受击速度 (−5,4) / (+5,4) 并进入 F777。三路都捕获到对应镜像原裁片、一次裁短的 #54，仅命中时绘制加色 #519、播放一次 #27。未改对局状态，未验实体触屏。
- F93 回调时控制器尚未收到落地通知，`idle` 先转 F59，随后 F64–68、F1 回站。J+K 优先跳砍，收招时 `fall` 虽设置跳跃许可，剩余次数仍为 0，没有二跳。F89–92 的跳招许可限当前动作，一次消费或过帧后旧状态失效。另用真实签名入口检验双向临界贴边、0.001 px 交叠、重复命中、禁用输入、错误形态和模式、复制及释放状态、篡改图集和清单。
- 此片验证地面常态一护的非墙、非致死命中。防御、空中受击、墙边、致死与 F108 实际执行未验。Node 103/103，离线库存 4518 项通过。沿用 A1 服务器和环境变量，在 `play/html5` 复验。

```sh
BVN_KAKASHI_AIR_J=1 node tests/stock-default-kakashi-training.browser.mjs
node tests/stock-kakashi-air-j.browser.mjs
node tests/stock-kakashi-second-jump.browser.mjs
node --test --test-concurrency=1 tests/stock-kakashi-*.test.mjs tests/stock-jump.test.mjs tests/stock-jump-ledge-admission.test.mjs tests/jump-preview-state.test.mjs tests/stock-held-k-landing.test.mjs tests/stock-gaara-second-jump.test.mjs tests/stock-air-dash-jump-priority.test.mjs
python3 tools/rebuild-offline-inventory.py --check
```
