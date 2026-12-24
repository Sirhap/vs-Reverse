# A-suigetsu：鬼灯·水月：选择、召唤与结束

**要做什么：** 让鬼灯·水月通过正常援助选单在真实对局里按原版规则可用。

**阻塞任务：** [CAT-A](032-cat-a.md)

**状态：** 已验证（默认 Mode40 练习，一护/鸣人、现世；未开通第四关 P2 宿主）

## 验收

- [x] 真实选择→加载→召唤→命中/失手或效果→结束；核对实际音画、位置和资源。
- [x] 验证未准备/次数消耗、场景切换及残留清理，缺件不放行。


## 原版素材及实际对局证据

- 用户上传原 ZIP 成员 assets/fighter/fz/suigetsu.swf（19185 bytes，SHA-256 394b86d054880895b092c1bc78d626924726c7447ae430b47832b17077c322dd）及 assist.xml、大小原头像。根 76 原帧，19 原形状，通过 FFDec 原图/原坐标及原直接位图 alpha 核查；F53–60 原 PlaceObject 颜色变换保留，非合成替代。原 #15 PCM4130/11025Hz，两个原 Marker atm1 F44–46 与 atm2 F54–56；签名共享 type6 #507 原命中画/音。
- 无参数真实首页→原练习→一护/鸣人→第29格水月/我爱罗→现世，6/6资源，P1 原键 O 满槽召唤身后30px（x344.1）。F13–28停场演出，F35 真实目标 X637.1 +80 =717.1 且 facing 反向−1。源码 slowDown(0.5) 使 GameCtrl 20fps（每3个原60Hz回调推进原根帧）、速度 1/3，持续30 wall而后回到30fps。F44、53 原速度10/damping1 及两次PCM4130。
- 第一真实碰撞 F45，atm1 type1、20点，HP1000→980、速度−3/0、freeze3；第二真实 F54，atm2 type6、50点，HP980→930、速度−5/−11、freeze24。两击均为源 hurtType0，第二原 hity−5 经 grounded doHurt 减6，不套天天的 hurtType1飞。鸣人 F1033 起原受击姿态，实际空中 y506.75、持续hurt状态、着地/解除，HP自动恢复。F64 endAct，F75源根回收。
- 原 Canvas 图集绘制218次；原出入场8992、演出13248、双原音4130、type1命中7423、type6命中音9024真实播放，原受击声10944依 FighterVoiceCtrler 在非busy时按原50%抽样，截图实际查看。低槽再按拒绝，满槽再召、活动中暂停并确认回标题，旧世界 tick 和声音/图片3.5秒均不再变化。相关自动单元33/33。另真键 D 在 F35慢速28个可观察原 wall 每墙2px（6×1/3），双剑未变。
- 独立阻断角色图、原音、头像、type6命中音四次，均明确停于两主角2/6加载之后的水月任务，无放行。
- 本训练范围不外推水月任意阵容、普通守势正面格挡、同帧竞争或第四关真实AI/胜负。原正面格挡未实现时记录 unsupported-contact，未伪造为命中。

复核：本地预览服务与 BVN_PREVIEW_URL，node play/html5/tests/stock-default-suigetsu-training.browser.mjs；缺件分别用 SUIGETSU 变量（BVN_SUIGETSU_MISSING=actor|voice|face|hit）。物理设备未验。
