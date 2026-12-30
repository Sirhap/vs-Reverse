# R-didala-X：迪达拉：特殊机制与必杀

**要做什么：** 在真实对局里把迪达拉这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-didala](099-r-didala.md)

**状态：** 部分验证（双投、地面正面格挡／恢复、破防音画与30档冻结、S+J/S+U 授权及背击反例通过，三类必杀、援助及其他防御机制待验）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 该形态实际拥有的必杀、投技、取消、变身或反制；验证资源门槛及起停状态；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原包范围

- 上传的 `assets/fighter/didala.swf` 内 #524 标签含 F411 摔1、F433 摔2、F478 必杀、F583 上必杀、F709 超必杀、F844 招换、F883 防御与 F890 防御恢复。没有独立变身或空中必杀标签。地面瞬步和空中瞬步另见 R-didala、R-didala-A。其余公共取消、反制须核对控制器。
- F481 和 F585 使用「迪达拉1」，F711 使用「迪达拉2」。分别在 F500、F621、F773 执行 endBisha。超必杀另有 F830 向上位移 250。F849 触发 doZhaoHuan。此处只记原包范围，不计已验收。

## 双投

- 默认现世练习触屏贴身后按水平箭头＋攻或技。摔1 F412 先加气 10，F412–413 抓取，F416 同帧 #100、#101，F419–420 打击 50，F427 回站。摔2 F434 先加气 20，F434–435 抓取，F440 #74，F448 #279，F448–449 爆炸 150，F471 回站。原包摔2 无 bdmn。受抓时一护停在 F777，后续攻击仍需相交。
- `BVN_DIDALA_GROUND_ROUTE=throws` 通过默认入口，实绘双投、#397 抓取与 #651／#825 命中特效，四段出招音分别播放一次，HP 1000→950 或 850。桌面 Chrome 模拟多点触控。
- `stock-didala-throws.browser.mjs` 双向近距、远距与目标提前跳离共 28 例。起始气为零时实测受击方／出招方气值分别 4／18.5 和 12／35。间距 25 可抓取，28 转普通攻击或技能。

## 地面防御与防御恢复

- 复用 `stock-didala-reactions` F883 防御／F890 防御恢复，原规则 defenseType=1、speed=10、start=883、hold=886、recovery=890；`stock-didala-guard.test.mjs` 按原 manifest 的 BDMN 矩阵核对实际身体矩形。
- `BVN_DIDALA_GROUND_ROUTE=guard` 默认练习真实键盘按住↓：F883 进入后观察到 F884–886，F890 恢复；一护 F131 命中记录 `block`，HP 1000→998、体力 100→92、chip 2／cost 8，原 #571 火花与 #14 音各一次；松开↓ 后回站。同一招不防御时记录 `hit`，HP 1000→960；两次试验均在一护起手 F131 前松开 KeyJ，直到回站各仅一次接触。
- 同入口用实际模拟触控按住／松开 P2 ↓ 完成防御与恢复；防御中 S+J 及触控 S+J 仍进入原砍技1 并命中至 920，未吞方向招。
- 破防正例与能量边界对照（同入口真实键盘，不注入状态）：按住 P2 ↓ 连吃一护 F131 格挡，体力 100 起按 100→92→…→20→12 精确扣 8（间隔内回体为零）。energyBefore=12（8–15 区间）边界对照仍为 `block`：chip 2／extraChip 0、HP 990→988、体力 12→4、energyCost 8、holdAnimation 5、hitGap 4，接触后连续 2 行 `worldRan:false` 且 world 不变（保持原 3 档冻结）。随后 energyBefore=4（<8）触发 `break`：chip 2＋extraChip 4（HP 1000→994，共削 6）、energyCost 8、energyAfter 0、hitGap 4、holdAnimation 42、vectorX=5（±5×攻方朝向）。
- 破防音画与 30 档冻结：原 doBreakDefense 保留 #571／#14，并追加 break_def（#679，`XG_mfdjx`，add、不随机旋转、朝向取受击方 `battle.p2.facing`）与 #6（`snd_mfdjx`，11025Hz／1ch／9216 帧）及 `startShakeX(6,400)`。实测破防接触行 `xzJ4.effects` 同帧含 source 571 与 679、cue 含 14 与 6，`#14` 与 `#6` PCM 各实播 +1 次；横震 `shakeX` 非零且峰值绝对值为 6。破防接触后连续 29 行 `worldRan:false` 且 world 不变（30 档 hitstop）；P2 进入 `didala-guard-break` 被打帧 F907–F914 后回站，破防前全程与破防后至回站均不重复 k1、完整序列仅预期次数的接触。
- 防御中 S+U：按住 ↓ 进 guard 后按 Numpad4（input.skill）再松开，进入原招2（`candidate-j`）；首拍 F334（进入拍恰逢 animation 帧时当拍步进为 F335，同原 S+J F215/216 规则）后连续无跳帧至 F378，随后回站 idle F1（active=move），期间不重进 guard。近距实测命中原招2 的 3 段（zh21 F343 20 伤、zh21 F347/348 20 伤、zh2 F355 150 伤，HP 1000→980→960→810），测试只记录实际段数，不按单段误判。
- 背击反例：P2 站 P1 右侧按住 ArrowRight＋ArrowDown 使 guard 朝向 +1（背向左侧 P1，双方 facing=+1，接触时 `p2.x-p1.x`≈22.95–23.6>5，满足 `stockGuardRearHit`），一护 F131 命中记录 `kind="hit"`（非 block/break），HP 1000→960（全伤 40，非削血），当拍脱离 `didala-guard` 进受击，无 #571 且 #14 实播增量 0；完整接触序列仅 1 次 k1，松开方向键后 P2 回站并恢复 HP 1000。`stock-didala-guard.test.mjs` 与 `make test-didala CASE=guard`（含 `REPEAT=5` 全绿）通过。尚未验证屋顶下落、超必杀／下跳授权、真机、三类必杀／援助及其他防御边界，故本票保持部分验证。
