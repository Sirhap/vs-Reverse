# R-toushirou-A：日番谷·东狮郎：空中动作与落地续接

**要做什么：** 在真实对局里把日番谷·东狮郎这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-toushirou](119-r-toushirou.md)

**状态：** 进行中（原#612空J/U与#101独立原源已验；动作时钟、无参对局及空中公共机制未闭）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原#612普通空J/U源片

用户原ZIP assets/fighter/toushirou.swf SHA256 2557a4cb38338a8a20cac2e432a407c2b3811ea88f825c4a13dff5f8702858e9，常态槽20 F2/#612，非万解#894。原跳砍 F87–98、跳招 F103–142，共52原演员帧；原bdmn恒(26463,0,0,72356,−315,−416)。F91/92与跳招前段F109/110各原随身tkatm，均tk 40 Type1、hitx5/hity0、400ms、hurtType0。原F89 raw±12/.15×8即1.2，F94授权空U，F98 idle；原跳招F103 move(0,−1)、F104 +5气、F109 move(−1,−1)，F116蓝闪4312815，F127 damping(.1,.1)，F142 idle。AirHitTimes默认1、jumpTimes2，doAirAttack减1且清jumpTimes，doAirSkill清两者；F94是在动作内授权，不能当作动作后再发空招。真实物理及授予/落地另片，不计源验为对局。

原F116 tzatm、F118 tz1atm、F120 tz2atm均同原独立#101，三原不同旋转矩阵及速度(13,7)/(10,10)/(7,13)，hold2(120世界回调)、hits1。原Type8各100、hitx5/hity5、hurtType1，前两hurtTime500、末0。源体层不绘制已fire的命名弹模板，单独原#101 22帧、F4 loop_start/F10 loop/F11 hit，F21/22原空；原main矩形固定，真实Bullet.setHitVO缓存原身体前变换相对矩阵，三旋转不同且镜向原反号。原52演员、原12弹形状同atlas 162×4094，无臆造其它弹。

原F89 #48 InPoint44=5286：复用已签原J1 8064@44100 mono，精确原2778样本，不重复素材/补音。F104 #59原完整20160@22050 stereo（旧J3截去1150的19010逐样本一致），F106 #62原完整16256@11025 mono（旧S+U16231前缀逐样本一致）；仅原上传SWF解码。原媒体manifest SHA256 7327d30ec16c361f1ba28e0a9ff302d91d1264db5bc2c923ecdc3f00487fbae9。source-air 真Chrome104演员双向、120原弹子画/12原空子画、四原本体攻框/三原不同缓存弹矩形、原三PCM实际解码播放及旧两截段/原J1样本严格相等、复制异形拒/退役拒、5件冷缺。旧source-up-u/source-chain一并真实通过3/3。原公共鬼跳/鬼落PCM仍不在上传ZIP，121不凭原素材源片闭票。

### 原空动作与三弹独立物理时钟

真实Chrome air-clock 四组合两朝向×动画相位，用原站→K→真实原native jump推进至空中入口。原跳砍/跳招各耗原airHitTimes与jumpTimes（1→0和0）、J优先、原F89 raw ±12/damping1.2，空中仍原重力；F94动作内授U可相邻F103，早/无签名/耗尽均拒，J F98→原F68 fall后不能伪再发。原renderFloorAction在攻击态也poll已授空U，组件验证F94已真实动作但物理触地时仍原授予，不借新空中容量。F103 raw0,−1、F104+5一次、F109 raw(∓1,−1)、F127双.1，F142→原68 fall，四本体tk窗40与左右实际原矩形、原三声F89/104/106各一次。尚未接正式训练。

原GameMainLogicCtrler活vector及Bullet原时序：F116/118/120三不同#101只生一次，原位置加FighterMC origin(−10,−469 twips)，同世界callback append后即原render并animation，F1→2、TTL120→119且首位移(±6.5,3.5)/(±5,5)/(±3.5,6.5)；原F10跳F4循环。真实缓存marker临界相交/远空挥/非动画与受击间隙拒，三不同Type8各100，一命中即hit F11/原owner+10气回执，禁止复制/重放或hit动画再击；非接触地板原hit无owner气，原render先触底F11，若同回调动画推进F12；原无timeout标签，120回调移除，原hit后F21移除。原GameState splice令紧随弹跳过一回调，不额外推进；暂停不动。组件实际通过，真实HP、命中、原效果/角色落地与独立空中机制后片。
