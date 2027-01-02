# R-neji-A：日向·宁次：空中动作与落地续接

**要做什么：** 在真实对局里把日向·宁次这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-neji](147-r-neji.md)

**状态：** 未完成（原声缺件待补；已验几何）

**认领方：** 无（原Dot原生已释放；2027-01-02，依赖147已验；仅待授权原`main.swf`/2213 `snd_ghost_jump`及真机原音回归后再认领）。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [x] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

### 2027-01-02：分片一，普通宁次原落地接J（#539）
- 147仅验证真实入场，不计本片。保留原先未完成交接zip SHA256 `d6b332a3e4e10bf4101e15a9fd34680abe992d14635cd38875ab9cbc534dfc52` 内净WIP patch SHA256 `228beb4082421a51084b5c4a7ec9d2bb5f54a5a816540edebd83c49e92944a5c`，此次基于最新dc74532对应runtime选择净生产/测试差异，重建离线索引、不覆盖他人内容。原 neji.swf 外F2/#539 SHA256 `50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9`；原签 stock-neji-motion `ea34890f1e513b47032dff2b14de55e0966e1b07949253bdffbcd2304b11758b`、stock-neji-j1 `ddb758e441e2b9ed1f145075520ba65aeeab14cd4326b286fa3bfde2d4a4e401`、stock-neji-reactions `e8ff2b799f5ff7735d181040b3004921db68702e97c92b76b0eb4f7e4ef1fe54` 均核实。原FighterMcCtrler.touchFloor 延一动画回调授 setAttack，FighterKeyCtrl.attack 禁W/S/K、方向横J合法。原F65/66拒、F67–69许可、F70站立；原J1 F122, F123 movePercent1/damp.2, F124/125原矩阵 k1 raw20 Type2 ±2,0/hurt300，F124同帧#60 3304@22050/#61 8064@44100，F128下一招、F133 endAct、F137回站。真实本人 move 私有弱集凭据及位置/帧/朝向匹配才进入原J1，保留其固有时钟；Mode40 P2 only。
- 最新重跑RED0/2 SHA256 `39eb636df51481fcef495419c6e91bc5f9ceef728cf986f8d6481a5b3d1981de`，GREEN 29/29 含原本J1/公共跳、方向及跨形态伪证等反例 SHA256 `e341c63004ebcbf1a6724e57760b14712c548ad79ce02d5b1d8596a75e23d032`。库存4437项/3214签资产全部逐行不变，release `7e0b779986b0c5d0f81cd8eaf0052608c8d8196c4db3f3b6687f1abf68becd52`，没有增加原资源。
- 首次实际默认Mode40 6原加载/Ichigo+Kon、宁次+我爱罗、现世真实菜单与操作，早按和上+J拒、远J空挥原双声一次，近左键盘F67→F122/F124真一击20，近右触控F69→F122/F124真一击20，两向1000→980，各原交叠19.942186737×18.758419140，真实原actor画和F124双声同采样开始时刻21376/24352。双方都从真授权直接进入；无错误和外网。实际 EXIT0 日志 SHA256 `dd52b75849f05d6c3f5ff0795f74267e7fd77391ed11fbc6063525fc0ff64776`。这一轮是浏览器结束非真实回title；已补测试用原退出确认（不修改生产路径）。
- 最终同一生产路径真实浏览器双声、两向命中、空挥/早按及方向否决再次通过，原宁次头像/画布、真实暂停→返回标题弹窗确认、退出后战斗不再计时均通过，完整 EXIT0 SHA256 `afd6aaf05f65fed11c28b9d34c39b4fe21fd6c1ed3c7f1be54cc109541e7b218`。复验 `BVN_NEJI_LANDING_J=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/{stock-neji-landing-j,stock-neji-first-j,jump-preview-state,stock-jump}.test.mjs`。未验本角色原二跳、空瞬、空J/U与F85派生等，按签原证下一片；此处不勾整149。
- 独立原证/代码审查通过31/31，指出motion计数不能替代J1具体图集，音长不能当精确PCM；故补实际测试独立按原登记#60/#61的WAV在同一Chromium解码，逐Float32 PCM字节校验和匹配实际播放缓冲。直接从WAV整型量化比较曾不符（Chromium解码浮点转换），本次不改生产/素材，以独立同引擎解码比较；真实两个缓冲均精确匹配（3304@22050 mono `eb8fc1b` /8064@44100 mono `8eb0ca65`），真实同帧播放。真实J1 52×224原图远、左、右均实际绘制，两个否决0图/0声；完整真实标题返回且原头像通过，最终实际EXIT0 SHA256 `b09fc3759ae6f834882b67389cd7da1d3627e2d42b478d6145ce723f71b6fa65`。不将初轮motion计数误当原J图。

- 并发最新peer 37bb38c（Konan训练下U）保留全部其代码和原签4件，原Neji专用production/test不变、共享lane保留两方hunks。最新Node31/31 SHA256 `e01d61e0dd528503c05f4e4aa8cb23ac3adcaa89fdfdb50207b58506501a0973`，库存4442项/3218原资产逐行与父一致，release `c8f3326ecd56d32008e7c35e9d987f0689bb86b9b63ecf6363ac1bcd45bf207e`；实际实机为此前等效dc74532，不冒称最新Konan peer另跑实机。

- 发布前再合入peer dcca534（Kenshin训练上J），原Neji独立签与变更不动，共享lane仅三方无冲突合并。最新相关31/31 SHA256 `b5b66f4cee931d562c6269bd1b23c265ee22a8619d03e1352b0353466da4a0f1`，全部原资产行和父相同，库存release `b64bd3a2ea5adfead5b016ce4045c0c361d737e6180fc4f304a6c153b10bc91c`，仍只将dc74532等效真实运行作为实机证据。

### 2027-01-02：分片二，普通 #539 原生二段跳及第三次拒
- 原普通宁次模型jumpPower15、原签stock-neji-motion F45/50/55/60和身体区，原公共FighterMcCtrler.jump原起落及F55五回调再授，jumpTimes初始2、首跳扣1、二跳扣0，不可第三跳；真实动作F65–69落地再授权。复用已签原公共jump FX，地面发/落图和空发lighter；只普通#539真实Mode40 P2 roleAirJump、错误角色身份、Mode22、禁控不放；旧Gaara/Kenshin及公共物理不改。原#539媒体与跳路线已签，无新资产。
- 真实原签hook RED 旧仅launch一次（测试期望二跳）SHA256 `60777709cb2df0f81191c40cbe373b8ac42f1aa961f17188d16830aac9f336e1`，修后双向原T4 F50/-15/余1/y570、T34真实F55授权、T36 F50空跳/-15/余0/y454.65、实际持有第三K拒、T122原F1地570；提前短K、经典J veto、假符号、Mode22/禁控拒；与邻及Gaara共用测试32/32 SHA256 `f03327eb5aedad7bd3b2d04fae427962f554eefe3206f8a23dc632c72a658455`。库存与父签资产全相同，release `df2bc84474b2af4be1223337c94263cbe0926912da327bf748dab9662ac02e32`。
- 本轮真实默认Mode40 6原加载菜单/一护魂 vs 宁次我爱罗/现世，三条真实输入。early T24 F50，T25实际释放、26再按，未新授只有一次跳，T82落、90 F1。held-key T94 F50第一跳、126第二F50 y454.65，真实第三次K仍持且余0，T204落，F67–69真实接J，F124原双PCM3304@22050及8064@44100，远空挥无碰撞；held-touch 真实CDP触摸T240/272各launch且正确余1/0，T350落、358原F1。每轮原地面/落地画、原签actor；两跳实际原空Jump图lighter，early没有；原PCM #7 8064@11025每次launch一次，#17 3990@22050每次落地一次，实际匹配原解码缓冲，原头像及真实退出title。完整EXIT0报告SHA256 `3a86ea195959aa6d9ce097988cb987f7b4e953e1a05888015ed31d79391695a1`。复验 `BVN_NEJI_SECOND_JUMP=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/stock-gaara-second-jump.test.mjs`。整149仍认领；下一原F26–40空瞬，再核F80/85/95/98等原招签资源。
### 2027-01-02：分片三，普通 #539 原生空瞬 L（F26–40）
- 原 Neji-Timeline F29 `dash(5);setBisha();setBishaUP();setBishaSUPER();effect.dash()`、F33 `dashStop()`、F40 `idle()`；原签 candidate-dash/neji manifest SHA256 `1445dd4a4d0fefbcf4336fb7231d43c429579ecc04d100d626e586964128ab51`，dash.png `2d581ba9ec8896aa06b5acf171df05f4ff468f2450c4832dd9505c0cc41016c6`；F26入、F29起动速度8×5、F33制动/去穿越许可、原矩阵F27–34无body物理区、F35恢复。使用现有原共用空瞬画与#365/#18同一声，不新增资产；按实际签名私有运动许可、普通Neji#539 Mode40 P2入口；耗余跳和体力30、低体力可过载到0而已过载拒绝。F29三种必杀许可标签并不等于已实现其施放，另验。
- 真实源钩 RED0/3（原无空L）SHA256 `65e76245a295b80c6c0f1674efec84f5f99c093e1649f661896bab9f60699913`；GREEN邻接38/38 SHA256 `1049d6f248a4ea17944ebaf60d550f7d6617e701102d00abc0faf3656da9afe8`，覆盖双向F29 raw±40、F33 damper20、F40自然恢复、零余跳/地L/伪凭据/Mode22/错误形态/禁控/低体力与过载拒绝；原近站J1后体力不重置。
- 真实默认Mode40左键盘 raw=-40/F29、F33 damper20，x629.1→469.1→439.1；右触控raw+40，x511.1→671.1→701.1镜像；y555.25保持到F40后自然落570，均F29三授权标签、F33解除穿越/F40恢复重力，体力100→70、101.7→71.7，分别精确扣30。公共体力函数原本在当前值小于上限时每拍直接加0.8/1.1/2（过载0.6），下一拍才停，故第二轮101.7为现有单拍溢出，非本次技能的额外增益；该公共实现未更改（本次未独立复取其原AS3）。原PCM 17952@22050 mono 与签原数组逐采样匹配，各播放一次，原43×248 actor和69×1028 FX实际绘制。原普通J1后自然70→87.7且每拍≤2，没有重置到100；双K耗尽后真实L无新动作/音画/命中；地面L同样无消耗。右触控开始和双K负例事件数组含前一轮F40终止凭据，明确非本轮新空瞬；按本轮active/采样断言无误。
- 实机完整EXIT0、原头像及退回标题，日志 SHA256 `afb7737f9fca05e0b9bebb30a077cea9f25bcc04f38077820d2e69e3f682a4e9`。复验 `BVN_NEJI_AIR_DASH=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/stock-neji-air-dash.test.mjs`。本片不证明F35–39实际敌方命中，也不假称F29实际派生必杀；原空J/U等是下一独立片。
- 最终与并发Konan peer、独立Arcade小樱真墙招2代码精确合并，Neji签/明显作用路径不变。最新相关35/35 SHA256 `98e95c7642a92aa81928896c890a664d1dfb4bf4c8ed11acd4ee9810c436b37b`、库存release `be455e42a86f1550c8a485180a747f37b40ab0eb53257f075c3d4026cb4988cb`，既有所有资产行保持。实际真机依据5c3421c等效运行，不声称这些独立peer另跑实际。149仍认领，下一原F78空J资源已从用户原包核证，不勾整票。
- 再合入最新peer fca864e（Kenshin训练原U）保留其所有资产及共同模块原修改，共享lane/preview无冲突三方保留；最新Node35/35 SHA256 `6d9c7478fecfc593f198ea1df20e7a328260688fd13515e0527d082904b0af1e`，库存release `627ef8a7cfe4956156278c682f3127c6ff4d0c662cbba5e0cf54e6b55eaebea2`，原资产父行一致，不冒称独立peer实机。
### 2027-01-02：分片四，普通 #539 原生空砍 J（F78–88，F89 idle）
- 普通#539 `跳砍` 标签 F78（不是F80）；F80 `movePercent(1,0);dampingPercent(.1,0)` 为raw±8/damp.8，原tkatm F80–81 (raw30 Type2 hitx4/hity0/hurt300 Type0)；F85 `setSkillAIR()` 才授权空U，F89 `idle()` 回公共原落地。原签自用户授权SWF `50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9` 双次提取逐字相同，stock-neji-air manifest `618209a93f20094a5dbb01c4855b1e90c733520fb513acda204522f81aeab253` / actor `98c1f5079f40c0156c178cddb44598948bd40bad1ba81a7e42eaa7843fd80f60`，原114×1217/23源帧16形；F80 #60 3304@22050 mono、#61同原签地面完整8064截原outPoint44=5286@44100 mono，保持同帧顺序；四件新增签资源，未补造/替换。
- RED旧无空J/签载荷0/3 SHA256 `aa5ace69a8a7be60297847651ee581c68137e4cde023b5130398f1bf17f7e43b`；GREEN源双向T7 F78进入、T10 F80原命中1000→970/±4,0/freezing3/被打F777 State21、T20 F85授权，T28 F89回原落并实际最终F1地570；余跳/空击0，F80一次声、原位移阻尼，远空挥/假形态/伪凭据/Mode22/禁控拒；与既有Neji空瞬、二跳、落地J、Gaara和公共运动回归44/44 SHA256 `b56e2a43c39df9460baf21087116bd96de1d8b1e5807e5956de5eff55a3986ef`。
- 实际默认Mode40 6原加载/一护魂 vs 宁次我爱罗/现世真实菜单（三条原输入）。远190持J及方向，T56 可见F79、F80 raw-8且0空耗；3304和5286精确原PCM同拍tick57播放各一次，原#539图，0命中。近左键盘位置608.1/647.1，T150 F79、F80唯一一击30原交叠0.349221027×10.775220142，近右触控491.35/453.1，T426 F79、F80唯一一击30原交叠1.099221027×10.775220142，镜像伤速-4/+4,0；双方HP1000→970，Type2实际冻结两个后续世界回调、第三继续，真实原#662图、原hit #3 16128@22050 mono与原双PCM同拍151/427同步启动且各一次；原F85授权、F89/F60原落、F1 y570恢复，实际训练恢复HP1000且未替代角色。原签宁次空气图、头像、真实返回标题通过。实机日志显示的是首个可见F79（源级F78入口已单独证实），不将其描述为实机F78可见。
- 完整真实EXIT0 SHA256 `5d87b9bda46a08e0bc3e8b1300bca4d685ba8f279bbb6e1cb81b08a575c8365a`；复验 `BVN_NEJI_AIR_J=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/stock-neji-air-j.test.mjs`。本片仅验证普通#539对普通#642非墙非致死真实空J，其他形态/墙边/实机受反击/实际F85派生的空U仍不宣称通过；整149仍认领。
- 合并最新master6164f60（含独立小樱招2与原训练Kenshin/Konan peer后）全部原路径保留，Neji共享lane/preview无冲突三方保留；最新相关Node38/38 SHA256 `ecef6dbbae09679fc3f671b9e411e77f8ce0a9add222d7fc6b40dd3d951fc79b`，库存4459/3233父资产逐行完全相同加四原签资源和一runtime，release `c1f0b2d89e758d25b972cb66718e923a062ed868bec5caf55a9c35a68f0eb301`。真实为此前等效签入口，不冒称最新版peer另跑实际。
### 2027-01-02：分片五，普通 #539 原生空招 U 及 F85 空砍派生
- 原普通SWF F94 `跳招` 标签；F95加5气，F98 `movePercent(.5,-1); dampingPercent(.05,.1)`。FighterMcCtrler两函数横纵均用普通speed8，故raw±4,-8、damp.4,.8（不是jumpPower15）。F98–100原tzatm，raw110 Type3 hitx3/hity12/hurt0 Type1，F106 idle；F85真实J技能许可可串入，耗完余跳/空击不可重复/提前。真受害者需同签动作基源、实际J命中、原普通#642现时热body和交叠，不放宽贴墙/错误形态/假凭据。两轴原动作保留实际重力及下一真实落地。原F99 #80 7224@22050 mono，F100 #85 8261@22050 stereo（原StartSound双通道首点20369/20665），与已签stock-neji-air同源，不新增资产。
- RED旧无直接/派生U 0/2 SHA256 `c0b7f0d18c9eaa838c217b1cb1b7689003df5844a123704b204a3f4e20c9c3cb`；修正最终49/49 SHA256 `018c49998fcc272c8ed3773e4751d6293d85063455f0410d614e3339638f864d`。原双向直接tz 110→890、串J+U 1000→970→860，state22 F777→795/814/823/F1，冻结24，累计hurt110/140，精确双PCM包络；反例含过早/过晚、假热凭据、墙、禁控、另一形态、Mode22；原同签资源与父3233行完全相同，库存4460项 release `5e287e4244233119e8ddec630e00a403149f4e76a63595f9309ab33dc7be653a`。
- 首轮真机是修正前调试证据（不作为最终UI）；原EffectModel Type3和Type5 shake={pow:6,time:400}，普通doHitEffect不转换pow、仅防御入口有转换，doEffectVO仅读x/y；按原修正为命中初段没有y震动，不影响既有角色路径，实重落仍由FighterEffectCtrl重落地产生震动。最终实际默认Mode40 6原加载/一护魂 vs 宁次我爱罗/现世真实菜单，地面U拒，F81实按F82释放且F85通过未触发；远197真实U从可见F95入场、0接触仅原actor，声音各一次tick117/119。左键盘真实直接U基位608.1/644.1，T208可见F95，F98 一击110 Type3/HP1000→890，实际交叠10.214563942×44.714630127，伤速-3,+12；右触控F85派生基位489.6/467.1，T432可见F94，先实际F80 tk30后F98 tz110，HP1000→970→860，实际U交叠17.949836922×41.686523438，伤速+3,+12。两方向F98 raw±4,-8/damp.4,.8，冻结23后续世界回调，第24继续，原#642 state22/F777→795→814→823、F1及宁次真实落地。实际原重击#651、原#642飞倒图、原#280+#246重落画且烟尘lighten；原#9 8064@11025、飞受击11635@22050 和重落#19 33888@22050均真实精确PCM、各一次；U双声左tick238/240、右tick463/465真实双通道逐PCM，#3和J双声右tick418各一次。原Type3初段y-shake恒0、原重落地实有震动，真实头像及退出标题通过。
- 最终修正真实EXIT0 SHA256 `d4177ceedfd1eb95364f993f9730a4a324c6a0ef0f15ca8568a4e14602be5cf9`；复验 `BVN_NEJI_AIR_U=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/stock-neji-air-u.test.mjs`。整149暂认领；普通宁次在空中受击、空瞬F35–39制动受击、原F33过期许可清除及剩余空中原禁止项另验，不扩到其他形态/墙边/全战斗。

- 最新Arcade peer59c8fa1完整保留，本片Neji源码及真实入口与此前已验签路径等效。最终相关Node41/41 SHA256 `9bb43d254ef39e47306defdff44af203b39807e68c0dce8cd85ba3f5f001d38c`，库存4460/3233原父资产逐行相同、新增一runtime无新资源，release `4f99e3acee213d1cebc437daa411a41ee3a3ab0bad51a18330c9b1a449dca287`。本票仍开放，下一原普通跳/空J/U与空瞬F35–39受击、F33清过期地必杀授权/实际禁止及原余跳恢复；不冒称全角色或整149。
### 2027-01-02：分片六，普通 #539 原空中受击、空瞬制动与F33原授权清除

- 原 SWF普通#539 F962–969为`被打`，原#11身体矩阵在F35–40、F45–70、F962–969同签，F27–34无body；`FighterMcCtrler` 1728–1809普通一护 k1 raw40 Type1 真实空中普通受击水平±3/Y−3、State21、gap4/hold12、阻尼.1/.5，在实际未触地时保留余跳与余空击，不在空中重授。原F29 `setBisha/UP/SUPER` 仅暖地必杀许可；原 `renderAirAction` 976–1050的地必杀仅在attacking state[10,11,12,13]可消费，空气瞬步原state15，F33 `dashStop` 213–222 `clearAction()` (FighterAction 119–152 清三类许可)；F40 `idle` 清状态，原`fall`1146–1167仅审实际`空中必杀`标签（普通#539无此标签），不挪地面必杀。
- 源修正：默认 Mode40 创建角色未注入 actorSymbol；真实普通 F50 move 私有凭据+已签 #539 motion 可补记539，错误显式形态/复制凭据仍拒。先源八路线真碰撞无伤、RED0/2；补默认入口 RED2/4（F50原交集17.7812307477×5.5995414815却HP1000），修后相关 Node62/62。保持源F33–34空body无伤且F39可受击；双向8种低位与三种高位原源都验，禁止错显式身份、复制私有receipt、无热缓存、isAllowBeHit=false、墙边、致死、Mode22。原署名Neji reactions manifest `e8ff2b799f5ff7735d181040b3004921db68702e97c92b76b0eb4f7e4ef1fe54`、原68×906 actor SHA256 `d0c11a2fa073e633c1e017ef09c3abb811ce82b233206cceac713e394c93b30c`；所有音画实际使用仓库已登记 `#539` 与 `#642` 原签资源，无新增素材。

- 首轮 `air-hurt-browser.log` EXIT1：T108 launch、T184 地面命中 y=0，不算空中；暴露默认角色缺符号的真实缺口。
- 第二轮 `air-hurt-browser2.log` EXIT1：站位605等待，P1=602.1、P2=645.1，真距离43，因夹具固定绝对位置未到招式阶段。
- 第三轮 `air-hurt-browser3.log` EXIT1：以下四个低位场景逐项断言完整通过；末尾旧高位站位仍未完成，不整体宣称通过。SHA-256 `d1bfba0bd8a39c2dccd9e895045ffeae29a095e0caf9db72e22c5a46ed60f271`。

| 真实低位入口 | 单次命中（tick/被击原帧） | signed 交集 W×H | 余跳/余空击 | F1恢复tick / 练习回复tick |
|---|---|---|---|---|
| jump | 106/F50 | 9.810470402×5.599541482 | 1/1 | 134 / 193 |
| air-j | 214/F79 | 14.060470402×12.649541482 | 0/0 | 242 / 301 |
| air-u | 322/F95 | 15.310470402×12.649541482 | 0/0 | 350 / 409 |
| dash | 516/F35 | 11.560470402×12.349541482 | 0/1 | 544 / 603 |

四低均为真实键盘输入、原 J1 F131 单次 `k1` raw40 Type1 HP1000→960、伤害速度(+3,-3)、F962–969 state21、原重力与冻结3（跳过两个外墙回调）、原身体扫描和F1 y570。每次只听见真实运行的 `#519` 7423@22050 mono，原画布出现 `#539-hurt`、`#519`；J/U两项同时出现 `#539-air`，而原F80/F99/F100未走到，不能声称这四低使用了那些声音。J/U由Neji F79/F95中断，空瞬F35中断。本轮F29–32 warm flags为3、F33–34 cold flags为0；满气I拒是源级hook而非实机输入（当前UI未绑定Numpad5）。

- 第三轮高位旧夹具未完成：P1走至x368.1、P2 x642.1、raw−6，650次2ms轮询预算不足，也不排除相机边界；未算该轮高位验收。只修夹具真实移动/平台入场、源F55下降相位，不改生产。第四轮高位独立真实 Mode40 EXIT0，合法P1 T166实际跳上原#26屋顶 x281.1/y493.2，P2随后主地面x317.1/y570；T198 K F50、T236 F55下降y464.55真实按J、T244真F55×F131交叠17.781230748×28.103302002，单次HP1000→960/raw40 Type1/(+3,-3)，F962–969、freeze3、原#519 PCM7423@22050 mono一次和原伤图；T272真实原F60 y552.3仍在空中（inAir=true/phase=fall），余1/1保持，T274真实底层F66/y570才变2/1，T282 F1站、T331真训练回血。最终真实头像绘制/原Actor及返回title，未有外网/脚本错误；高位独立完整EXIT0 SHA `3bf20e8021fa6ed4629e6f5fb9687ceb40faa9969b2880a7ea4989eef7d9b507`。
- 高位只实测普通K受击；高位空J/U的真实signed source-hook而非实机；F39和F33–34无body是源级真实碰撞，不假称此轮触发。非墙、非致死、原#642普通J1代表性受击，不声称其他攻击、墙、KO和全模式。满气I拒是源级hook而非真实绑定输入（当前UI未绑定Numpad5）。复验 `BVN_NEJI_AIR_HURT=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；可设 `BVN_NEJI_AIR_HURT_HIGH_ONLY=1` 独立真高位；`node --test play/html5/tests/stock-neji-air-hurt.test.mjs`。整149暂认领，剩最后合法输入矩阵/台面drop/空气瞬步后未耗空击及重新落地授权复核。

- 相关证据：原首次新受击源级RED SHA `86339f31e0dadef26dc9c7ea7c5a358f4c54c47bbe20d1ebb6e4e8ba18e1ef17`，默认入口 RED SHA `d3a3969c7eb40564e2e6bfb0f45f6a22b865f2325c2ab8cab7ccdfdf8d8e6541`，62/62 SHA `a9ccacc437203ba23acade7f58be2b7d40da19c50d05c42137a8ef9557f3ba49`。
- 最新peer屋面drop独立Arcade已保留；原四低/独立高位真实入口源与当前修改等效，最终相关Node50/50 SHA256 `ed5b51e3c69b5d8760a194c12b7aec82ffca465b96086168620f6dcf9ed354c6`，库存release `cc84b40fcd7b8f94bdf66c2a07e74139506ee6f47542ff1513e89c752e82294a`。不同原训练Konan/Kenshin peer保留全部；无新资产，不冒称Arcade新peer另跑真实。149仍认领，最后原方向和同键优先/空瞬后续空击与平台S+K drop再授等独立实际矩阵待验，原无空气必杀标签；不提前勾整票。

### 2027-01-02：分片七，普通 #539 原空气输入优先级、空瞬回落及屋顶落下续接（测试补齐）
- 依据原 `FighterMcCtrler.renderAirAction` 976–1050的轮询顺序，空气J先于U，U先于K，K/许可再到普通L；`FighterKeyCtrl.attackAIR/skillAIR` 164–172不排斥W/S方向，普通L 94–97排除S，空气必杀仅在原能解析相应label时开放。原 `doJumpDown`1424–1437排除主地面、余跳清0、vy5/dampingY1/y+1，真实fall重新允许唯一空击；触地才重授余跳2/空击1。普通根标签F1站/F10走/F26瞬/F45起/F50跳/F55跳中/F60落/F65落地/F78空J/F94空U已独立实测；原F85只授U，原普通#539无`空中必杀`及`跳招2`，不是缺代码代替原不适用。
- 只增加真实签名候选hook/浏览器验证，不改生产模块。源级3/3，普通默认角色无额外注入的方向/多键共11组原优先级（J+U、J/U+K/L及方向）、满气I未产生原空必杀、S+L不得误作普通L、低位S+K拒；高空L后0/1保留，J、U各自消费而不重入，真落后新跃可J/U；屋顶S+K从F60 drop的真实源轨迹可分别J/U，再真落2/1。首轮源夹具选择过低空L，动作结束已落而无法检测`仍在空中再按`，改用真实高位F50/F55跳再L，仅修测试不动机制。最终源日志 SHA256 `0eeb9cc8c02129d690445d865e3a734c825f9bb641a6426e0c29df0df996ebdf`。
- 实际默认Mode40 6原加载/一护魂 vs 宁次我爱罗/现世真实菜单后，键盘真实W+J+U只进F79 J（T44），S+J F79（T80），W+U+K只进F95 U（T116），S物理键+可见U真实CDP触摸F95（T156），各一次且无误入另一招/地J/L/12/13状态、0命中；主地面S+K T190→196无跳。实际高位F40回落T264保余0/1→T265 F78 J，T286仍空气action-end余0/0，再按J+K+L不重入，T290真落2/1、T298站，下一真实跳T360 F79；U对应T450保0/1→T451 F94 U，T474仍空余0/0，再按U+K+L拒，T496真落2/1、T504站、下一真实跳T564 F95。两轮皆真实先只支付普通L，再消费空击，非手工输入counter。
- 宁次实际行走、越过对手并真实跳上原#26左屋顶 T896 x217.1/y493.2；S+K T897 F60 drop y494.2、0/1（该源回调仍inAir=false，不误称已空中），真实落下后T899 F78 J y503.6，T921真底F65 y570才变2/1、T930 F1；走出屋顶至实地新跃T992 F95 U、T1026站。整轮0 contacts，原#539 motion实际绘制793次，输出见签原 J双声、U双声、跳/落及空瞬原声音长度，单招精确PCM及原画碰撞为前片独立已验；本片不重复宣称每一输入方向的PCM逐采样额外验证。真实宁次头像/返回title及退出停止计时、无脚本/外部请求错误。真实 EXIT0 SHA256 `cc7e8873678b27e6d3f21b74a6aaa03e8fee79d294565ea2e66c63fa2f11955b`。
- **整票暂不关闭。** 原普通#539无独立空中必杀，但公共上下鬼步并非不存在：原 `FighterKeyCtrl`199–206 W+L/S+L、`renderAirAction`1054–1060、`doGhostJump/Down/startGhostStep`2156–2196，气60/耐80、W+L在普通空气L前后顺序及原保留预算均有原证。截至本分片Neji尚未接入公共独占鬼步host（随后分片八已完成几何接入但原音缺件）；225普通剑心已明确将其纳入空中票，150特殊票无公共鬼步覆盖，不把S+L普通dash拒当鬼步已实现。本轮I未绑定，源级满气I拒不能包装成真机I。原 `EffectCtrl.ghostStep`953–962隐藏地图并调用独立 `snd_ghost_jump`，`decompiled/main/scripts/snd_ghost_jump.as` 指向原 `/_assets/2213_snd_ghost_jump.mp3`；原用户授权 ZIP 只有 `assets/effect.swf`，未含主包=`main.swf` 69,431,196字节/SHA256 `5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e`；仓内只有 `stock-ghost-step-fx` 原地面走影#313/~#21，并非鬼跳音。若原主包/确切授权音源不补，不闭全验收、不替换/重构原音。墙边、其他攻防类型、致死、全模式仍属其他战斗验收边界。
- 复验 `BVN_NEJI_AIR_SCOPE=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/stock-neji-air-scope.test.mjs`。

- 根验收实际最新测试树：Node 3/3，日志 SHA256 `621d5c9f849278c07e6d4f2ac3042c9ac799d4993569f4a19ab88b7a264df518`。

### 2027-01-02：分片八，普通 #539 原公共上下鬼步（几何/原画实机通过，原音缺件）
- 原 `FighterKeyCtrl` 94–97/199–206 与 `FighterMcCtrler.renderAirAction` 987–1060：普通L先于W/S+L鬼步，S排除普通L；`doDashAir`1390–1406需余K≥1耐30，清余跳、暂停重力；`doGhostJump`2156–2166向目标、vy−12/damp.1、Neji原F50跳、原jumpTimes--不设下界，`doGhostJumpDown`2168–2176 vy+15、原F60落、不额外清余K；`startGhostStep`2178–2196气60耐80、原过载规则、不可受击与穿越；`renderGhostStep`2199–2223原13动画回调结束或下鬼步真实触底，`endGhostStep`2225–2231回idle，真实未触地继续fall且保留余空击，真落才重授。原`EffectCtrl.ghostStep`953–962隐藏地图并单施法者渲染、调用独立`snd_ghost_jump`，`FighterEffectCtrl`193–204原蓝影shadow(0,0,255)。复用已签 `stock-neji-motion` manifest `ea34890f1e513b47032dff2b14de55e0966e1b07949253bdffbcd2304b11758b` /57×1117 actor `57a5690aa61b3b30f71a9fd094304e01eab9a1e167b7355937da45e9915684b1`，F50/F60原四子帧、不借别形态；共用`stepStockGhost`、旧P2独占host及蓝影/黑底，无新角色引擎。Mode40现世P2普通已签#539的真实move/J/U/L私有时钟才能进，默认blank actorSymbol只在真实签move许可补记539；成功才退役旧move/J/U/L及每个旧独占时钟，失败仍走原普通L，原Kenshin/P1/Arcade边界不变。
- 源级RED旧无#539 host 0/3（真实默认F50 y528.75）SHA `76a33c5a299f166bea3cf56b7f2a997c55dea629faa128c45a1ae3c0c280d742`；GREEN真签候选hook 16组（双向×普通jump、空J、空U、空L×上下），第二跳耗空余仍可上鬼、低气/耐/过载/错误角色/Mode22/禁控/错误显式形态/复制及过期时钟拒，真初始支付失败不提前退役原普通L；独立原签影子loader/字节蓝偏移单测。相关67/67 SHA `8bae8527100fe4ff3c25438d5f2dc9b3861c4ce7de4a71eda35c71778c2497b4`；代理实际源+原签证据不等于浏览器。根相关17/17日志 SHA `dbcb32134252e3f0b4cbcac9d4f3537dbcc77b9f2b2ed828ec19729426926638`。净patch `47aa94e25391d159e957f90df1de50522142e60dae3b689e82331bb61d03cc8b`，源离线4470→4471仅新增一runtime、3241原资产逐行不变，无新素材；源release `f7e51bb108f499d56ecf8b10e4e4c31572801bde33f878652ce1e22849ee3b7e`。
- 正式默认Mode40 6原加载/一护魂 vs 宁次我爱罗/现世真实菜单后，八组原空中来源及第二跳耗尽后上鬼均真实按键（下鬼move与空U用S物理键+可见L的真实CDP触摸），每次立即下一外墙回调进入，气300→240；P1位置/动作/帧不推进、该世界tick在独占期间保持不变、0命中。以下T为外墙tick，F为原root，浮点耐按实际近似显示。

| 真实来源/方向 | 来源T/F → 入鬼T/F → 结束T/F | 本次普通L另扣/总耐（鬼步成本80含原过载） | 结束余K/空击 | 真实结束Y/回调数/原因 | 站回F1 T |
|---|---|---|---|---|---|
| 普通跳上鬼 | 60/F50→61/F50→86/F60 | 30 / 100.0→0.0 | -1/1 | 335.25/13/clock | 156 |
| 普通跳下鬼·触摸L | 300/F50→301/F60→312/F60 | 0 / 100.0→20.0 | 1/1 | 577.50/6/bottom | 322 |
| 空J上鬼 | 452/F79→453/F50→478/F60 | 0 / 100.0→20.0 | -1/0 | 336.15/13/clock | 548 |
| 空J下鬼 | 604/F79→605/F60→616/F60 | 0 / 100.0→20.0 | 0/0 | 577.50/6/bottom | 626 |
| 空U上鬼 | 756/F95→757/F50→782/F60 | 0 / 100.0→20.0 | -1/0 | 336.15/13/clock | 852 |
| 空U下鬼·触摸L | 908/F95→909/F60→920/F60 | 0 / 100.0→20.0 | 0/0 | 577.50/6/bottom | 930 |
| 空L上鬼 | 1068/F31→1069/F50→1094/F60 | 0 / 70.0→0.0 | -1/1 | 335.25/13/clock | 1164 |
| 空L下鬼 | 1318/F31→1319/F60→1332/F60 | 0 / 70.0→0.0 | 0/1 | 577.50/7/bottom | 1342 |
| 普通跳（二跳耗尽）上鬼 | 1572/F50→1573/F50→1598/F60 | 0 / 100.0→20.0 | -1/1 | 312.15/13/clock | 1672 |

- 所有上鬼原F50、13源回调按原clock转F60继续空气；下鬼原F60，真实bottom判定6/7源回调结束，末回调y577.5为真实原物理overshoot/phase=fall，而非已经重新取得地面权限，随后原合法落地并最终站F1/y570。普通K余空击1与空瞬余空击1保留，已经空J/U余空击0保留；原W+L首跳先普通耐30再鬼步80且允许未过载透支，100→0为过载，二跳耗0后原普通L拒、鬼步单扣80。已开始的空L真实F31耐70，鬼步不重复支付普通L。实际独占每段原一护世界位置/帧冻结；无新J/U/L或命中，实际返回合法原title且退出停止世界、原宁次头像/actor绘制2223次、无脚本/外部请求错误。真实9路径完整 EXIT0 SHA `a5f13b81b281214ce2709b4a6ecc9d1c842daddda773b18d00e4a5f54d4a7115`。
- 原画真实验证：九条活动独占样本实际黑底不透明黑像素425737–429903、蓝像素1524–1632；真实渲染原普通Neji 57×1117源actor及按原蓝偏移的同图残影，比较实际浏览器原PNG与影子Canvas中21364个不透明像素，蓝偏移正确21364、错0，原半透明像素非PNG逐字节声明；每个分支都有ghostShadow实际捕获/绘制。原普通瞬步F29的17952原声明只出现在预先真实L两条，实时鬼步窗口均无借用#21/普通L#18/被中断J/U声或任何替代声事件（`excludedCueSounds=[]`），独占receipt明确`sound:missing-source`。**不是原鬼步声音已验，静音不是原音。**
- 实际仅左向站位代表九条，不冒称镜像真机；双向/低气低耐/错误身份/错误或过期receipt/模式等为上述源级。先同时按J/U与W/S+L、双方向W+S+L等更复杂同帧复合冲突未验，当前共享驱动按既有优先级保留，不把普通输入类测试冒作所有鬼步组合。墙边、其他攻防类型、致死、全模式仍属其他战斗验收边界。原普通#539无独立`空中必杀`及`跳招2`，但W/S+L公共鬼步有原证，不可标不适用。
- **唯一明确原件阻塞：** 原 `decompiled/main/scripts/snd_ghost_jump.as` 为 `[Embed(source="/_assets/2213_snd_ghost_jump.mp3")]`；仓内只有Class，已授权两份相同`assets-original.zip` 65,699,574字节/SHA `ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14`、407项，含`assets/effect.swf`而无原主包/2213音；须补用户明确授权或仓内登记的`main.swf` 69,431,196字节/SHA256 `5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e`，亦可补来自该原主包且可独立核来源的对应2213原音（当前未知音文件独立SHA，不能虚构）。`stock-ghost-step-fx/ghost-step.wav` 原#21 SHA `f3d2101ecb5001ff8ae8da886a2502b88d546291c0063c045f8b8c46142d0df7`、原走尘图#313，均不是原鬼跳one-shot；禁替代、外取或重建。
- 当前复验 `BVN_NEJI_AIR_GHOST=1 node play/html5/tests/stock-default-neji-training.browser.mjs`（已有签node依赖/正常本机`CHROMIUM_PATH`及`BVN_PREVIEW_URL`）、`node --test play/html5/tests/stock-neji-air-ghost.test.mjs`。补件后先独立核原main签、2213/SymbolClass→原编码/声道/采样与哈希、仅登记实际得到的原音，不将主包/第三方缓存纳Git；在既有公共鬼步host补独立一次性播放并扩源级反例和本真实fixture，改其当前`missing-source`断言为原PCM真实逐样本、一次、同真实入鬼wall、暂停/失败无声、不借#21/#18，再跑上述命令及相邻原签检查。音未通过前，第一项包含实际音画的整体验收保持未勾；第二项已完成按单招拆片及原没有的label原证，不以缺件代替不适用。释放149供补原声后再认领，不继续扩大该票。

- 根最终合并最新Konan/Kenshin及P0小樱中断，相关Node17/17日志 SHA256 `dbcb32134252e3f0b4cbcac9d4f3537dbcc77b9f2b2ed828ec19729426926638`，离线库存 release `f5355f7a124f130dcf0f46630424b83ca1aefebae6bef24015c5a9b850860cdd` 双次核验，原签资源无变。真实原生路径此前已验同源，不宣称另已验peer。

- 再对齐最新 Konan 上J跳取消 peer `f3dbcc0f`，保留其新增签名和代码；新增共享 `groundJumpTimes` 参数仅 Konan 专用，普通宁次既验运行路径不变。最新相关 Node17/17日志 SHA256 `cdb2aca8a6f16a40c2db38377ff6ef274ce6631de84985574980f9069863c042`，库存 release `e33f33df3091fb1322739f564eff764ac538a337db7ec7679edcf9dc53c117f8` 双次核验、原签资源不变。
