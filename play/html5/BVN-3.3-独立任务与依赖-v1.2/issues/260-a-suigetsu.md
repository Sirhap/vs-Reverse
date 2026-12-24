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


## 第四关 P2 宿主及原资源队列独立复核

- 以前三关真正签名的原 J 对应HP扣减、两胜回合、原 WinnerState生成普通第四关，Karin 原候选、P1一护/魂、P2水月、pubu，真实第4 LoadingState 完成 [ichigo,karin,kon,suigetsu,pubu,null] 6/6；战斗资源一次性门槛，P1第一包严格要求原地面/空中跳效，P2第四包要求真实 water-sword、两命中画音和 first-form Ichigo 双源受击声，以及原共享演出。
- 固定底层Y571位置的反向组件：Lv6守势 .0499 过/.05 拒、Lv1守势及站立均0未召，无额外AI RNG。真实 P1 F754 原守势背向水月受击、F46 type1 1000→980、F54 type6 980→930，第二伤速(+5,−11)／freeze24，y507.75 原空中hurtType0而非倒地替代。原 F35 20fps慢速与根 F75独立移除，Canvas实图193回调。可信点击后 WebAudio 原声音8992/13248/4130/7423/4130/11635/9024/8992，Ichigo F2原重击声候选 [snd_hurt2 #3 PCM15868,snd_hurt1 #2 PCM11635]，固定组件的原概率 gate=.2、choice=.7→原#2，未拿Naruto声代替。
- 独立原出生双窄台 P2 x637.1/y469.75、P1 x366.1/y478.75，水月召 x667.1，F35实际 x286.1/y469.75面右，随源缓存台失效 y471.2167→472.8167，最终自然落底571，未强制同一地面/未替换原坐标。
- 原P1 airJumpFx 缺件 0/6；P2水月角色、Ichigo重击声缺件均3/6；瀑布地图4/6；BGM5/6明确停止。Lv1/Lv6两个签名组件和五个独立坏件均通过，33/33相关回归。
- 以上是具真实原Winner链的固定坐标组件验收；普通第四关可操作比赛、完整CPU动作与结果仍需候选主机集成，未提前计 ARC2/CPU2。致死、竞争及未验正面格挡不假装原版结果；明确 unsupported-contact。

复核：BVN_WATERFALL_SUIGETSU_LEVEL=1|6 node play/html5/tests/stock-arcade-forest-round.browser.mjs；坏件设置 BVN_WATERFALL_SUIGETSU_BAD=jump|actor|voice|map|bgm。
