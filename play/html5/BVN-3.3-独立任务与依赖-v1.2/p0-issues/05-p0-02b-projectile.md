# P0-02b：投射体与持续/延迟、多段命中

**状态：** 已完成（已验收（按 2027-01-01 19:45 用户批准的代表范围；真实带弹换人转 P0-07a））

**认领方：** 已归档，无当前认领

**依赖：** P0-02a

**要交付：** 真实释放的飞行/持续/多段攻击独立运行，碰撞、方向、归属、消失与场景切换正确。

**原版/现有证据：** FIGHT-3；已签迪达拉、香磷、其他原多段/投射体证据。

## 验收

- [x] 普通远程与技能投射体至少各一实际样板；创建/位置/移动/碰撞/命中去重/回气/生命周期来自原脚本。
- [x] 命中、远距空挥、反向、多个并存及受击打断后已发投射体的原版行为，镜像及受击帧音画验证。
- [x] 暂停、结束、换人、资源缺签不会遗留投射体或跨回合伤害；已存在的专用模块复用而非创造每角色碰撞系统。

## 已验分片：香磷原投射体出生回调

原 `GameMainLogicCtrler` 循环每次读真实 Vector 长度，`FighterEventCtrl.fireBullet` 同步注册，Bullet 在同一回调推进、耗时钟、碰撞；此前 ground fire 只 push，新生漏一拍。复用既有 `advanceKarinProjectile`，旧弹和本拍新弹各推进一次，空中路径不改。原签 #169 F404/407/410 双向与 #68 F499；新增真实签名组件测试7红→7绿、相关 Node12/12，包括1px正交/相切/背向/旧弹不重复/回气5/出生越界清除。

正常无参 Mode40 实际五场：#169 左/右临界同拍 F404 1000→950，sourceQi +5（封顶300），两向背离空挥均0伤三弹回收，原画音与实际退场。#68 W+U F499 同出生回调 x374.65,y485.25,vx−10,vy−0.5,frame2,TTL119，Type6 1000→840，回气16封顶；冻结正常结束后真实Escape暂停600ms，活弹位置/TTL/frame/剩余命中不变；继续首world只推进一次（x369.65→364.65、TTL118→117），原画144次、原#207/#61原声各一次、自然回收、F1回站及退标题通过。复验 `node --test play/html5/tests/stock-karin-projectile-birth.test.mjs`；`stock-default-karin-projectile-birth.browser.mjs` 与 `stock-default-karin-upper-birth.browser.mjs` 按夹具指定左右/edge/miss与本地真实Chromium、原签素材运行。

## 已验分片：已发投射体独立生命周期

正常无参 Mode40：一护、香磷同地，P1真实走近、P2真实朝右短走后U，F404/tick102 #169 `karin-404-102` x690.85 TTL119 出生；tick104一护真实F131 J命中香磷F989，HP1000→960、karinClock清空，原ID仍flight x710.85 TTL117，仅F404未发407/410。实际Escape暂停600ms（world105），原ID x720.85、TTL116不变；真实恢复world106 x730.85 TTL115，33个有效flight世界逐拍+10/TTL−1，x1010.85/TTL87后越1020源边界自然清除，无虚假伤害，香磷恢复F1/HP1000；flight draw75、hurt68、原12691/8064/7423实际播放，无impact。另正式e710cba环境的 `exit-only` 真实world28/tick29 原F404活弹 x690.85 TTL119，暂停菜单确认退标题，正常重新选角入场generation1→2，world17至额外700ms/world58无旧shots/contacts、无旧出招音、双方HP1000、重新退标题，页面无异常/外部请求。恢复夹具在云盘重建后仅调整等价输入/selector与分段路由，首段已实测而非声称恢复后逐字版本复跑，第二段恢复后实机EXIT0。复验 `BVN_PREVIEW_URL=http://127.0.0.1:端口/ CHROMIUM_PATH=实际路径 BVN_A2_ROUTE=all|exit-only node play/html5/tests/stock-default-karin-projectile-lifecycle.browser.mjs`（各route独立运行，真实原签资源）。

## 代表覆盖与尚未验证

- 原普通远程/技能/并存/持续： [一护地面U与J1派生](../issues/040-r-ichigo-g.md)、[香磷原三弹与W+U](../issues/112-r-karin-g.md)、[雨龙普通J/技能U/S+U持续雨箭](../issues/096-r-uryuu-g.md) 真近/远、多标记、两朝向、音画、缺签拒绝。
- [香磷原空招及出生前受击拒绝](../issues/113-r-karin-a.md)、[普通鸣人原三次弹、气增、两局0血锁后回合重建](../issues/076-r-naruto-g.md)；本轮A/A2覆盖在途已发后被打、暂停/结束/重开。
- 真TEAM带活弹换人边界：原GameCtrl.nextFighter只移除旧Fighter，TeamVO exact object删除，Bullet绑定原owner/克隆HitVO；不能推定换人时清除合法脱体物。当前有限Mode12 `stock-team-battle-world.mjs` 在拥有结算边界的已知活雨龙箭/恋次S+U时拒绝换人，相关团队Node35/35绿，但该拒绝分支是源码核查，不是实际带弹换人已测。[既有真正无活弹换人及identity隔离](../issues/034-team-1.md) 不替代P0-07a未来带弹换人、旧owner回气与新角色接触实测。因 07a 依赖 04b/04a/02b，2027-01-01 19:45 用户明确批准按当前实现范围关闭 02b，将真实带弹换人实测、旧 owner 归属及新角色隔离明确转 [P0-07a](16-p0-07a-team-order-switch.md) 必验项。此处第三项仅代表当前可达暂停、结束、回合重建、缺签及静态拒绝未验证换人边界，真实带弹换人未验证仍保留，不伪造原语义。

## 执行规则

先读现有代码、签名原证与依赖结果，复现失败或明确现行基线；按真实外部行为逐片 TDD、必要音画及正常入口验证、规范/规格双轴审查。每个独立功能提交并核实远端；证据和剩余缺口记本票。不得将本票达标自动勾原279票。
