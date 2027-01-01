# BVN3.3 P0-02a 双线预审与验收计划（未解锁，不闭票）

基线 master `84c4912acd015131454585acbfbd9b8c8c3dda74`。两条 GPT-6.2 Astra high 只读线（6.3 在当前账号不支持）。本轮无项目源码变更、无新提交、无 push。P0-01b、P0-01c 仍是正式开发前置；旧 P0-01c-M WIP 原样保存。本报告不是正式入口验收。参考已检出的 Matt Pocock 原文修订 `558baad362af1352fb24c7998d758ba15ed8d581` 中 ask-matt、implement、tdd、code-review；现有 to-spec/to-tickets 已完成，本轮仅前置准备。

## 首个建议修复：异种普通攻击同帧漏判

B 线独立探针调用真实 Mode40 接触函数 `resolveLocalStockContacts()`，输入合成当帧状态并以独立已登记原始几何 fixture 对照；无防御、钢体、HP各1000、无援助、地面、非墙、样本在身体挤压后的最终距离。普通一护 #642 J2 F148、鸣人 #737 J1 F132：

| 距离 | 原证几何 | 预期 HP(一护,鸣人) | 实际 | 判定 |
|---|---|---|---|---|
| 34，正反镜像 | 双向交叠 | 980,950 | 1000,1000 | 2 红 |
| 60，正反镜像 | 仅一护交叠 | 1000,950 | 1000,1000 | 2 红 |
| 200，正反镜像 | 双空 | 1000,1000 | 1000,1000 | 2 绿 |
| J1/J1 距34 | 双向交叠 | 980,960 | 980,960 | 绿 |
| J2/待机 距34 | 一护命中 | 1000,950 | 1000,950 | 绿 |

原版证据，路径均为仓库根相对：
- `decompiled/main/scripts/net/play5d/game/bvn/ctrl/game_ctrls/GameMainLogicCtrler.as` 93–101、125–129：先运动/身体挤压，动画拍再判；305–342 双方当前攻击、可受击体在任何 beHit/hit 之前各向独立采样（331–332）；345–381 正面积交集，不能碰边即中。不能先打断弱一方再丢掉已经采得的反向接触。
- `decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as` 1199–1221 普通 doAction 设置可受击并清旧授权；1728–1740 普通受击扣 getDamage、进入4回调间隙。格挡、无敌和钢体另有边界。
- `decompiled/fighters/ichigo/scripts/ichigo_fla/MainTimeline.as` 88–96 k2=50/type1/速度(2,0)/400ms；`decompiled/fighters/naruto/scripts/naruto_fla/MainTimeline.as` 82–90 k1=20/type2/速度(2,0)/300ms。以上是平倍率且命中时的源规则，非原SWF运行实测。
- 原 SWF 登记的指纹（仅 manifest 原证，未读取/重新计算原 SWF）：一护 #642 `8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2`；鸣人 #737 `73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad`。
- 现代实现 `play/html5/core/local-duel-contact.mjs` 259–273 双攻击遇一护非砍1提前拒绝；`stock-second-j.mjs` 88–104 下游仅接纳待机/受击；`stock-first-j.mjs` 76–93 不能用J1读取代替J2。修复必须独立采集真实已认证当帧攻击/身体包，再结算。不要只去掉一个 return、伪造双中，或重复角色名单。该共享文件涉及 P0-01b，先等协调方验收合并并重新确认归属。

## 其他两条原证测试向量（尚未判定实现是否有 bug）

1. 跨角色 J2 空挥后取消权限。普通一护 `decompiled/fighters/ichigo/scripts/ichigo_fla/一护全动作_1.as` 182–198：F152授上J、J3、超必杀、下U；F160 endAct 清授权、F162 idle。普通鸣人 `decompiled/fighters/naruto/scripts/naruto_fla/鸣人全动作_1.as` 207–223：F154授 J3、中立U、普通必杀、上J；F155只 stopMove，F163 idle。对应 FighterKeyCtrl.as 70–72、104–126；FighterMcCtrler.as 799–822、1199–1221、520–526。早按、有效期、结束后各测试；先远距空挥再派生（授权不依赖先命中）、正反镜像、一方被打断后不得残留 grant。中立U一护拒、鸣人准；下U一护准、鸣人不应凭此 grant 准。以每角色实际授予的动作标签和方向判定，不把“转了普通招1”误算成指定取消成功。鸣人 J2 原打框 k1atm 实扣20，不能误拿表中未挂载 k2=30；J3为40。
2. 空中 J→U 派生与特殊落地。普通一护原窗 F94–97、鸣人 F92–95。FighterMcCtrler.as 1559–1568：doingAction==null 且空攻击预算耗尽才拒绝 doAirSkill；仍在原帧授权的空动作中不应一律拒绝。鸣人 F109 指定落地→跳招3；touchFloor 1187–1191 对字面“落地”的1回调延迟 J 授权不应套用到“跳招3”。鸣人全动作 131–177；一护F103→F110独立斜弹，不要为对齐挪用角色脚本。验证合法窗、窗前/窗后、零预算但现行派生授权、无授权且预算为零、空中受创清理；特殊落地应保持本角色原事件和动作路径。此处只列源证，不下缺陷结论，不拓展到投技或投射体 P0-02b/c。

## 开工、测试、验收顺序

- 先读最新 master、P0-01b/01c 的最终差异与测试，重新运行附带探针。先固定可观察接触 seam 的红例，优先实施独立 J2/J1 同帧片；现有 J1/J1 旧专项已验，不重做。
- 真正式入口：首页→练习/Mode40，正常键盘使 P1 先挥空 J1 再在合法授权内进入 J2，错峰 P2 J1。捕获真实暖 F148/F132 对齐情况，近距双中、中距单中、远距双空与相反朝向；观察 HP、命中标记、动画冻结及恢复，未对齐不得当作判定失败。触控、同时出手、被打断、取消、重复接触分别检验。按现有签名媒体验证实际帧音，不取或伪造未授权原BGM。
- 现有六个相关 Node 文件 42/42 通过，独立探针 4 红4绿。3 张登记 PNG 实际 blob SHA 与 manifest、库存一致（具体日志在 ZIP）。正常入口、真实音画、完整 P0 验收均未做。FIGHT-3同帧J1/J1，FIGHT-4鸣人F505/一护受身，FIGHT-5露琪亚义骸远距方向J/U回退及F29–37必杀取消已有专项，不重复计进度。
- 复验命令、源级探针、几何实数、原始JSONL、现有测试日志和资产哈希在配套 ZIP: P0-02a-B-预审复现.zip，SHA256 4a87aaa6d0f994af67101b15b1f04e58f802d18f1f424e6f0cdf3e2b02c00970。最终每完整片独立提交、规范/规格双轴 review，再由协调方整合发布。


### 仓内独立复验方式（不纳入默认测试套件）
在仓库根目录执行：
```sh
node play/html5/tests/p0-02a-probes/trade-probe.mjs . > /tmp/p0-02a-trade.jsonl
python3 play/html5/tests/p0-02a-probes/check.py /tmp/p0-02a-trade.jsonl
```
未修复基线预期比较命令退出 1，显示 4 red / 4 green；修复后应为 0 red / 8 green。原始记录为 `play/html5/tests/p0-02a-probes/trade-baseline.jsonl`。另附 ZIP 保存完整相关 Node 回归日志、源图签名及可独立核验摘要；不将 ZIP、游戏资产或原始 SWF 写入 Git。

## 正式首页真实红例（后续追加）
固定master 84c4912。用户授权assets-original.zip原件按库存匹配，默认无参数首页→练习→一护/鸣人、Kon/Garra、现世→Mode40。真实键序：从偶世界拍起，两侧向中间26回调，释放4回调（距81）；一护J1先空挥，F133后鸣人向左7回调，一护仍在授权窗；双方J同时按下1回调再释放。正式捕获F148/F132，X467.1/501.1，距离34，HP1000/1000，contacts=[]，预期980/950，断言退出1。

复验（当前预期红，非已修复）：
```sh
BVN_PREVIEW_URL=http://127.0.0.1:18721/ CHROMIUM_PATH=/path/to/chromium node play/html5/tests/p0-02a-probes/mixed-j-trade.browser.mjs
```
不纳入默认Node回归、不改战斗源码，01b、01c整票尚有前置，待解锁后按相同键序红→绿。
