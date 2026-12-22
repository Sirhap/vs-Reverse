# S-xianshi：现世：选图后完整实战

**要做什么：** 让现世在正常选图中进入真实对局。

**阻塞任务：** [CAT-M](033-cat-m.md)

**状态：** 已验证（2026-12-22；正常选图的现世，固定已接入角色及战斗入口）

## 验收

- [x] 核对原版出生、落地、平台、边界、镜头、前景遮挡和音乐；用两个可复现移动路线。
- [x] 验证支持输入、缺资源失败和结束返回；缩略图正确不是完成。

## 原版与实战证据

* 原地图 SHA-256 720f18dce91cf6aa588ec058abe68ef54367d04c39c10a88fc7d872e20c32b34；出生 (374.1,569.85)/(637.1,569.85)，落地570；实际西平台493.2，东平台492.2。两位释放方向键后停在x=10/990，镜头矩阵按实际位置改变。独立两条路线都从无参数首页选现世入场。
* 红例：原 host 传了 stage layers 但没传 actorAreas，两人移动、跳上平台又落地，全12个原前景 MovieClip 仍全部绘制为alpha=1。修复根据三个已接入角色的根帧 bdmn/朝向/源变换及持有矩形的 getArea 语义，逐个将相交 MovieClip 画成0.5，不透明的仍1；不是修改图片或全层滤镜。游戏源3739帧静态校验，未估计图像碰撞框。
* 绿例：两场站稳屋顶后逐一对比12个真实 drawImage 的alpha，均等于独立源碰撞判据；Mode22 真实出现 [1,.5,1,1,.5,.5,1,1,1,1,1,1]；未改攻击判定。Mode21 50次真实触控命中，系列结束回选人再开第2场、重新六项加载、双方胜场归零，P2之后实扣20。
* 缺front-panel.png：无参 Mode22 的现世 map job failed、未创建普通战斗。流魂街对照仍为独立 Shape、alpha=1，实战和退标题正常。没有新增图声。
* 命令：以无参数 BVN_PREVIEW_URL，BVN_DEFAULT_ENTRY=1 BVN_CITY_ROUTE=west (或east) node tests/stock-training-fight.browser.mjs；node tests/stock-default-city-optical.browser.mjs，BVN_MISSING_CITY=1 再跑；BVN_MODE21_HOME=1 node tests/stock-title-to-local-ko-reopen.browser.mjs。没有把所有子弹/援助的独立 getArea 或真设备屏幕列为验证。
