# R-konan-A：小南：空中动作与落地续接

**要做什么：** 在真实对局里把小南这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-konan](179-r-konan.md)

**状态：** 认领中（P1；普通 #561 空中动作与落地续接）

**认领方：** Dot-Direct（独立 Dot 云端执行方，2027-01-02 18:46 UTC+08:00；180地面票已完成释放，当前仅本票）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 认领范围

- 原依赖179实际已验证，原180普通地面已发布并释放（caa741b）。先复审授权#561原空中 F90/F122及公共起跳/空瞬/二段/落地续接的原动作定义、签名素材、真默认入口及已存在边界；按相互独立的小片连续验收，不冒充缺主鬼步音、不计182特殊必杀与投技，不修改其他认领方的票。

## 原空中源清单与边界（普通#561）

原已授权 `assets/fighter/konan.swf` SHA256 `93c7551e3250e96333417a4916ab6c5fcbe635cc75af118e19ce429c7c7dc468` #561根标签、`decompiled/fighters/konan/scripts/konan_fla/卡卡西_1.as` 源回调及 MainTimeline HitVO；同179/180原形态 speed10/jumpPower16、FighterMain默认 jumpTimes2/airHitTimes1。

| 原入口 | 原标签/授予 | 此票 |
| --- | --- | --- |
| 地面K、空气第二K、落地 | F53/58/63/68/73–77/F78；首真实launch耗1，F63中途delay5重授K，第二launch再耗1，空余清0；原初普通空击预算1，触地恢复2/1 | A1双方向地/空K、第三拒、原音画；既有180 F355授K及台面S+K |
| 空J | F90跳砍 setAirMove(true)，F91/92 tk1 Type2/20、F97–99 tk Type1/40/hitx4/hity8，F102授SkillAIR及空必杀，F108 endAct/F110 idle；原无StartSound | A2已验原空J双marker、横移、原声画/真近远与归还，F102 U后继已由A3验 |
| 空U | F122跳招；F124原#89，F126 move(-1,-2) damping(.05,.05)，F127原#96；F126–137四方向动态marker tz/tz2/tz3/tz4（Type6/80、hurtType1）、F151 idle | A3已验独立原图/原音、左右方向真实近远/键触；F102–107授原J→U同一doingAction，早晚拒，原真实落地 |
| 空L | F26瞬步（原共用dash动作），doDashAir耗30体、余跳清0；F27原#46；F30 dash(3)，F36 brake，F40 idle | A4已验原普通空L签名/30体、保留空攻、原无敌跨身及左右真实键触、主地/屋顶、真实过载拒 |
| 普通落地续J | FighterMcCtrler.touchFloor授setAttack延时1，原F73–77落地，F78 idle，合法下一地面J F161；空J/U动作中未授此窗口；F110/151结束后原fall/真实touchFloor同样可接已授权窗口 | A5a已验F75–77、早拒、方向组合键拒及原落地后独立续J |
| 普通空中被打/恢复 | FighterMcCtrler.doHurt 原Type1/40、hurtType0、300ms+3帧、gap4、原F946–953；物理仍空则hurtResume→idle→fall F68，已物理触地则直接站立重置，不造F73落地 | A5b已验单K/二K、空J/U非互击窗、已触地F96、原音画与真F75再J；空L原无有效受击body，不造命中 |
| 公共鬼步/空鬼步 | 原公共60气80体、.4秒及方向原effect；独立原 #21 snd_ghost_step 已授权，原主 snd_ghost_jump 仍缺 | 不以普通瞬步或#21冒充主音；如仍缺原主音真实完整验收受阻，保留具体缺件 |
| 原F750空中必杀 | 原 BishaAIR 原标签及 F102/独立授予、原实际气门槛 | 182 X 独立票，本票仅登记真实授权，不冒称执行 |

### 分片 A1：原普通K、二段跳及预算

- 依据 FighterMain.as 原 jumpTimes2/airHitTimes1；FighterMcCtrler.doJump/ doAirJump、renderJumpAnimate、touchFloor：地面F53延迟2，再F58 rawY−16/余1，F63 threshold .35 且原回调5授普通第二K；classical规则不提前使用 quickJump；第二次原F58余0，第三K拒，触地F73余2/空击1，F78 idle。复用真实公共#561 motion签名、原 jump/air/land媒体和stepJumpPreview；只有Mode40 P2已签角色、真实空态/移动jumpState启用公共airJump，地面S+K仍由180真实守/台面控制，不打开未验空J/U/L/X。无新资源。
- RED在b8ef530签名和公开无查询Mode40真实二次K采到F63不出现air-launch，不能实作第二跳。签名10路（两向延时K、持K、F58早K、actionEnabled锁、异形态）真实通过；两合法路线余2→1→0→2，第三K拒，原airHit1贯穿并仅落地恢复，非封顶气13、体50正常原恢复不扣，无模拟实际页面资源。原普通K/旧首J与原F355授K、已验台面S+K签名仍通过。
- 实际首页无查询Mode40 P2原#561，键盘右向、可信触控左向均原F53/58/63→第二F58→F73/74–77/F78回站，地余2→1→0→2，minY306.9，第三真实K各17采样无第三次，原画137/136、原地跳19/19、原空跳19/18、落地10/10，逐PCM [7,7,17] 精确（原空跳#air原图加色，复用原#7；原#17落地一次）；实际气300体100，普通地面J1 20、原一护反击40、真实title=true，无位置/HP写入。真实命令 `BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_JUMP=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs`；签名 `node play/html5/tests/stock-konan-air-jump.browser.mjs`，真实音画及方向独立观察。
- 日志SHA：真实RED c07a008ff7ce91b4b533fd6fde6773c139ce2ef17e564472ea0d920705bf600b，签名RED 5cad9a29b59de4ff4f17524847586a2dea7e7b8e28799b3099616d2dafc8aad1，真实完整默认 3a3ed0fc78306c7d89092cfafbe5ba397cc995bd815bf13990b911c13316fec3，签名 f5b6039be5fc98383bc09d346880e8221f95786eaa624d77facecf85118d3c09，关联Node67/67 c8190631ccf602e7843c050cf99ec4d1e5a431a99e1ef074e6af311c12b7acb6；旧180下穿、上J授K签名同期通过 SHA 59fb68a6…、c61aeff1…。整票继续认领中，F90/F122及空瞬/落地续接尚未验，不勾整票。

- 串行合8dd94ca（剑心J3原跳/退落、独立小樱0e469d0），仅三文档相邻新增冲突按当前源各保留；最新Node70/70 2c78e7fbc280a029b5542f95edc50add9f45e55d246a3c5b59f2cae6f07f3aa8、小南二段签名 f5b6039be5fc98383bc09d346880e8221f95786eaa624d77facecf85118d3c09、剑心原J3跳签名 8362417c629c46f87d53f104ce8e526da0811f5536242b55f50b852ed9c0e56f 均EXIT0；库存4484项、3248原资产逐条原样，release 0d779f0c76a3732ddbd01b9850c17a789077d151501f7ad6056513427ba6b1d3 --check。已验两条真实默认小南不机械重复。

### 分片 A2：原F90跳砍，两独立真实攻击窗口

- 源 #561 F90调用setAirMove(true)：普通空J消去余跳0、空击1→0，源doAction清旧速度与阻尼；同回调原横移按真实方向步进speed10×.5，保留朝向；F102 setSkillAIR/setBishaAIR原授予、F108 endAct清（state40，横移停止），F110 idle原fall/正常落地还2/1。F102后继实际U留A3，不假开放原必杀、空L或空J重入。依据原FighterMcCtrler.doAirAttack/renderAirAction/endAct/idle；本片适用正式Mode40 P2普通#561，不计任意对手/模式，独立空中受击取消留后续原A片。原F90–109无StartSound，严禁加假挥声。
- 已授权原SWF SHA93c7551e…，固定FFDec26.6.0 SHA3f1b1993…导出原20帧10真叶片 {64,66,68,70,72,74,76,78,80,82}、各一原图层、原BDMN(28581,0,0,121791,-331,-1043)全段，原F90标签和双marker：F91/92 tk1atm (59742,0,0,21295,4,-720)，Type2/20/hitx2/hity0/hurtTime300/hurtType0；F97–99 tkatm (104272,0,0,176404,12,-1676)，Type1/40/hitx4/hity8/hurtTime500/hurtType0。原空J音表空。asset actor.png 512×396 14000字节 SHA5f07b422c799636edb2d2af4b2717e81dda5b6999f532f07ba936774c201dd8a；manifest 3465字节 SHA861b5abaafb619ee03dbd359b72b5daf9cf4540a3e8f3e4d87448678c61a96cb。第六次云机重置后依授权ZIP精确重导，原两SHA逐字相同，未从外站下载游戏素材。
- RED在d107962及恢复后a187141两次真实公开无查询Mode40，实际迟空J采样F63/J=true/y555、561→F73/74仍无F90，未冒充原动作。签名8路线与2项缺媒：两向真实近距原F91 tk1 1000→980、F97 tk 980→940；原Type2及Type1各3冻结，原第二rawY+8非飞倒；非封顶owner气0→10.2，目标气0→4.8（原实际命中增气），体未扣。远/早/F90横移各方向均无假接触；原F101/102/107/108授权 [假/真/真/假]、横移[真/真/真/假]、state[10/10/10/40]；真实签名入F90余跳/空击0，F104持K+J无第二动作，落地恢复2/1。伪复制move、错误形态和停用拒绝，原20源帧实际Canvas两向绘制全有像素；缺actor或manifest只拒空J，站J161/普通K53仍保留。
- 真实默认键盘近左向：F91实际tk1 20伤、F97 tk 40伤，HP1000→980→940，原#662闪23画/#519闪19画，空J原45画，逐样PCM[7,3,27,17]，#3/#27各1；无伪挥声/动作声。反向真正可信双触远距空挥，原40画、F90横移x482.1→597.1（115px），无接触声图，PCM仅[7,17]。原F102–107授后继、F108清、F110→F68→F73/74–77/F1真落地，余跳0→2、气300体100；真实K在F102仍拒跳，普通地面J1 20、P1反击40、真实title=true，无状态或位置写入。命令 BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_J=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs；签名 node play/html5/tests/stock-konan-air-j.browser.mjs。
- 日志SHA：恢复后真实RED 974fd084de0c5cd67f737d54910258c64826fc28473e6c9ffdc161b13300ebd9、真实完整默认 24dab6ef45ee478e41a412cbac55befcfefd05b87f7e6274624cf389fffc49c9、签名8路/缺媒2 1bdc84f062a7e35e4c3538560a88beb8fe5450f0d33b6504050bde245916251a、关联Node47/47 44a0009f85fcd563d125986c609de93b95c572aeb0b54489bdfc9263e794a83e；A1二段签名、G10台面下降签名同期EXIT0（f5b6039be5fc98383bc09d346880e8221f95786eaa624d77facecf85118d3c09、59fb68a6c8e2b190ff34c18abed3ae14f3f7e8b76b82bc5a377b704a69c78913）。A2完成独立片，整票继续认领中，未计原F122及F102实际U后继。

- 串行合最新5786201（独立Mode20小樱墙追击超时）只含其6项文件，已验A2运行/原资源/真实测试和文档在合并前后逐字相同，保留其完整代码和08a证据，相关Node6/6 SHA 19afa742cea421cc022bb00647a4a2cccfe14f7936ef48c54152c21cc15ba07d。库存4484→4487、旧3248原资产逐条原样＋本片两项原图/manifest，release b8313d54451594cb1f2032c8710ebaf046414bd323d989bc1a36c10df214116e --check；真小南不机械重复。

- 最终再合910ca65（剑心224普通方向/投技门完成53b87b9与226独立认领），无冲突保留其新源/测试和原认领；Node49/49 SHA 77248a524afc0d5f0d1bf8aac6a5f64eea31ea99818b8a6e772abae17a632f0c、小南完整空J签名/两项缺媒 1bdc84f062a7e35e4c3538560a88beb8fe5450f0d33b6504050bde245916251a、剑心普通方向签名 b04ce1c4c705e54343f7a1216b38f821fdb0c940a7b36bad6555216380be08df 均EXIT0。库存4484→4487、旧3248原资产逐条原样＋本片两项原素材，release da6ff04ab95197e7039919905057fa15786b38d7e25b9f5a55c99aca12b861cc --check。真实已验小南两路无新行为变化，不机械重复。

### 分片 A3：原F122跳招四方向纸片、F102–107跳砍后继

- 源 #561 F122–150，无独立addAttacker：F124 StartSound #89（原J3同声，不重造/重复解码）；F126 move(-1,-2) damping(.05,.05) 单次，F127独立原 #96，F151 idle。`FighterMcCtrler.doAirSkill` 清余击/余跳为0，原已有 doingAction 的F102–107 grant即使物理y570仍合法；直接普通空态须有签名余击、J优先，伪复制/外形态/禁用拒。原无气体消耗或伪额外授予。F126–127 tz4(97132,0,0,125660,-639,-897)，F128–129 tz4(132700,0,0,186939,-921,-1329)，F130–137四独立动态marker按根深度28/30/32/34扫描 `tz/tz2/tz3/tz4`，全部Type6/80、hurtType1，hitx(-10,+10,-10,+10)、hity(-5,-5,+5,+5)、hurtTime0、不破防。FighterMC.findHitArea按显示顺序，GameMainLogicCtrler.getHitObj取第一独立实相交，非四次并发/包围框；F138–150无marker。
- 授权源ZIP SHAed421440…、SWF SHA93c7551e…、固定FFDec26.6.0原SHA3f1b1993… 导出29帧、11叶片 {86,88,91,93,95,98,100,102,104,106,108}最高5层（F126–136），同原BDMN完整。actor.png 512×160/7284B SHAda776968382e52ef70f71cd365e65cb22360752958cf4ea0b49f1c47ed124b22；manifest SHAe994dccf40da1f7b86065be87d50d12cb43ab6eda13f730692d0b4fca8c75d44；#96原MP3 SHAe8dffd4ac58990d8389e128b22fcaaea27caf699cdf861e86494edf839c04cb4，原seek1633、单声道22050Hz/29144样本，sound-96.wav 58332B SHA0a4d3f47d7c77d073e5ed8695d8621066ace4a4d71a6e96d1ed8d39b7fe64c1f；#89复用原J3签名22050Hz/7267样本，不新增重复文件。真实签名缺manifest/actor/96三项各仅关闭空U，已有空J/站J保留。
- RED在686fdea签名浏览器真F58/skill输入仍为move/F58，无原pack（SHAab6cf2e891079d0527b95a4ea1855770d74c593904325a98c63fde2a29e9725f）。第七次云重置后从已核耐久源/原资产恢复并重新跑签名12路线：两方向近距tz4 F126 80伤、rawX±10/Y+5，Type6 24冻；远两路0；F102物理触地、余击0合法跳砍→跳招两路140总伤、F107仍合法但签名该距离空挥（只J60）、F101及F108精确拒；四box逐一正负位移、重叠首tz、gap阻止、全部29帧两方向真实Canvas非空；非封顶owner气近0→13.6，F102合击0→23.8，落地余跳2/余击1，无额外扣气。原输入与伪造/停用/形态独立反例均通过。
- 正式默认无查询Mode40真P2 #561六路：左方向键盘直接U F126 tz4 1000→920、raw(-10,+5)、24冻，原纸片268画/#507加色33画/飞倒49画/原落地16画，逐样PCM[7,89,29,96,16,22,17]各一次；F102键盘/F107可信触控真实y570/零预算合法接续，先原tk1+tk，再F126或F128 tz4，1000→980→940→860，原纸片271/272画、#507各33、飞倒51/50、真实地面双音#16/#22各一次；原F101/F108实际U输入被拒且只有原J两伤（无#89/96或U纸片）；反向右朝远距可信触控真实空挥0伤，原纸片152画无接触、PCM[7,89,96,17]；所有合法原F126原始X反朝向/Y−2及=.05阻尼、F150→F68/73落地回站、原余跳0→2，真实气300体100，普通地面J1 20、P1反击40、真实title=true。前次真实重击把P1推向屋顶区域，后续通过真实双方键盘走回中间平地，未写位置或HP。命令 BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_U=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs；签名 node play/html5/tests/stock-konan-air-u.browser.mjs。真实日志SHA64619e332118a85190b050562edf4675aa87a1cbca75de12e49070080adf1779。
- 最终以154c749为父基线正常三方合并，保留独立9c6913c Mode20小樱上J墙追击及剑心226-X1新投技/原4资产与全部共同Type11/6逻辑，只加小南分支。当前签名12+3缺媒完整SHA65f4854d2357c232eadcf056282c3c02854181dded412edecedd6538d3641aa8逐字同前验；剑心摔1签名EXIT0 SHAae1e21994a2f15b493a4cf7e09ae7453e4ed685c4bf2b39de98048d4e0873a1d、关联Node50/50 SHA6e01e5f22cd480870c65f05c2f70c665ff77810a7a77fd0aca05988016d60b06。库存4492→4496、旧3254原资产逐条原样，仅新增本片3项原素材及一个运行模块，release 2fb51a5d4be3aba88c1bc1a87d7d380d4e9d5bbc88f69d28247cf6258962d611 --check；已验真六路源未变，不机械重复。继续A4空L、原空中受击取消、落地续J及原主鬼步缺件，不勾整票。

### 分片 A4：原普通空L，F26–39空中瞬步与原余量恢复

- 依据 `FighterMcCtrler.renderAirAction/doDashAir/doAction/fall/idle/dash/dashStop`：空J/U/I及已授K先于普通L；doDashAir不读取左右重定向（保持进入朝向），原余跳>=1、hasEnergy(30,true)允许一次真实透支，消费30体且清跳余0、保留空攻余1；非doingAirAction的同一原#561 F26–39瞬步，F27唯一StartSound #46（原运动/地面G8签名复用），无原EffectCtrler.dash/鬼步主音，不加外部或伪尘影。F30 `dash(3)`, speed10×3 raw±30/阻尼0，跨身免伤；F36 `dashStop` raw30阻尼15、清授予并恢复可受击，但原F27–39无BDMN，不造碰撞。F40原idle→fall F68，恢复重力，合法剩余空攻1可接原F90/J或F122/U，触地F73恢复余跳2/空击1。原普通W/S+L鬼步另片，未冒充本L，不计三项必杀。复用原地面L公共时钟、签名素材、原声播放入口，不新增任何资产。
- RED在511bfa8签名Chromium原F58实际L仍move/F58、体100（SHA b59f2b58594fed4085b13bb1c1783f1a60b82eeda3d196fe3a181b38e52dd98e）。签名10路线两朝向普通、反向同时按、F40后J/U和左右台落，均原F26–39、F27 #46/30/36/40严格时钟，Y固定438.3、位移±202.5，原体100→70、30→0无overload、10→0一次overload，原低余额已过载拒；伪复制move、外形态/seat、停用与缺原包拒；J/U/K优先及W/S鬼步分界。原F26唯一body、F30–35原三必杀授权仅登记、F36清，真实台面y493.2/492.2和主地570均恢复2/1。签名前次证据d8395347…，第八次云重置从已核耐久源恢复。真实默认观察马上续J/U时旧F40 receipt曾留一字段，已狭窄清除该旧receipt并禁止终止回执被重新继续，最终签名和实际续J/U直接断言回执消失；最终签名SHA d2eb7ba2586f1997370d40d6ae8140321629613d17aa9951dedc63f9c682ae9c。
- 无查询默认真实Mode40 P2 #561四路线：真实左向键盘高位Y447、反方向输入仍原朝向，位移−202.5、真左屋顶493.2，原#46 17897@22050逐样播放一次，原纸片和原跳/落画；实际F40再按K/L拒；右向可信双触L+反向仍朝右/位移+202.5、主地570，F40后真实空J原绘画及预算0、无伪空J挥声；再原左向键盘空L→U、主地570，原#89/#96逐样各一次，原空U预算0；第二次真实K消尽余跳，实际F63按L拒、0空瞬步画/音。各实际空L花费30体，真实100→70、100→70、101.7→71.7（原FighterMain.renderEnergy在<max时累加、不钳末尾小数，未改为假100）；原一般L无尘影/鬼步主音，真地面J1 20、P1反击40、真实title=true。最终真实日志 SHA c766df2edec184c14ee0fa98ae9910da352e8aa2abdbac4c975ddadcd766dedd。
- 独立真低体默认：四次物理地面L花费100→80→60→40→20，自然K回26，真空L允许一次透支到0且overload=true，原17纸片画/PCM[7,46,17]；下一次自然K后体9.6仍过载，真实可信触控L在F63采样被拒，0空L画/声、只有原K/落地PCM[7,17]，原J1和P1反击/title true，未写入体力/坐标/HP。命令 BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_DASH=1 BVN_KONAN_AIR_DASH_LOW_ONLY=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs；实际常规同命令不带LOW_ONLY。低体真实日志SHA39e9da115f7a27e4458701ba293016c166eb475f87b698a0fdc302010c66c25a。
- 最终合最新dca14b9（第八次云重置已从6a67140基线恢复，现保留佐助上J Type9和J3背墙独立Mode20修复及全部原文件），A4已验源和真实测试合并前后同一，仅新增小南分支；最后关联Node61/61 SHAe3e1866f960b4af9e235f41f9dbc4a2a0ac4a17d0d14e0f308fd9e70715d2b23、地面G8签名6b0e9caf9590acb141fef1c90b4ca6f4281521f5a43f61109721deb5aae78435、空J签名1bdc84f062a7e35e4c3538560a88beb8fe5450f0d33b6504050bde245916251a、空U签名65f4854d2357c232eadcf056282c3c02854181dded412edecedd6538d3641aa8 均EXIT0，既有空J/U原日志逐字一致。库存4497项、原3257资产逐条原样，release dece9138e8cb10ee185350622ab7fb2d2779c2f1231a5393ece4d014cdfc4150 --check。本票仍认领中：下一片原空中受击取消与恢复、F73–77原落地续J及鬼步原主音缺件，不勾整票。

### 分片 A5a：原真实落地F75–77续J，过期或未授窗口不得重放

- 依据 `FighterMcCtrler.touchFloor/doAction/renderFloorAction` 原F73落地setAttack延时1，原FighterMC `delay--<=0` 到F75开放唯一普通J，F73/74不授，F75–77授予，F78 idle恢复全站立能力；其间 `FighterKeyCtrl.attack()` 明确排除W/S/K，不排除水平、未被授予的U/L，因此J+U+L+水平仍唯原J，单U/L不偷开。使用公共原 `hasJumpLandingAttack` 签名、真实#561 pose/frame/y/facing、正常Mode40 P2和原J1包，消费一次，真实移动更新也退役旧receipt，过期F77不可重放；真正F78站立J仍合法独立站立，不误拒正常功能。原空J/U动作内不授地面J，但F110/151结束→原fall F68→实际touchFloor/F75，才合法接同一窗口。原J1 F161–177、F163–165原k1 Type2/20及#113原声音、原#662/#3命中音画全部复用，原触地2跳/1空击，无新增原素材。
- RED在5c43ecc签名浏览器真F75 grant=true且按J，仍为move/F75（SHA f10ba8c9fbe50bbe072d6aa8bb76da97be30be6a55bfb7a5c0e7ce5028a5316d）；签名26路线两朝：F75近真实J1 1000→980、Type2/3冻结、非封顶owner气0→3.4；F77远0；F73/74早拒、真实W/S/K+J和单U/L拒；J+U+L+相反水平仅原J；F1站立新J合法不带旧来源；原空J/U各实际动作完整结束触地后F75再J；伪复制move、外形态、禁用拒，退役有效及过期F77均不可重放，落地恢复2/1。第九次云重置后从已核耐久源恢复，签名最终SHA916b99ad3c0204ea109a795eeace13bda635c29c2a3eb7e04d54d3755a0d5d2f。
- 正式默认无查询Mode40真P2 #561实际13路线：左向F75键盘近原J1 1000→980，原J38画/原#662加色23画，原逐样PCM[7,17,3,113]；右向F77可信触控空挥原36画，PCM[7,17,113]；真实F73提前按J时本callback恰推进F74仍grant=false，F74同样真实按J拒、无J声画（修正初次用结果帧等待导致长持J越入合法窗口的测试误差，源始终没改）；实际W/S/K+J、单U及L各原F75按键采样并拒，全部0 J画/音、仅原[7,17]；可信多触J+U+L+水平真实仅原F75 J1，原38画/PCM[7,17,113]；F78原idle新J无旧receipt；原空J及空U分别F110/151结束→F68→原触地F75再真实J，原独立U #89/#96仍逐样存在，J本身#113一次。真实气300体100，无坐标/HP/资源写入，普通站立J1 20、P1反击40、真实title=true。默认命令 BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_LANDING_J=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs；签名 node play/html5/tests/stock-konan-landing-j.browser.mjs。真实完整SHA2e6a1e63be85d4a3c9e008f5b0701b213e30548c496e67d49138d0604b1f6468。
- 第九次恢复在06296c3（剑心226-X2新原摔2及素材）上精确apply无冲突，原实证签名/测试源未动；邻剑心摔2签名EXIT0 SHA39833cb866fde151a8186cd974db6b8de7c03b0e36c07878b410b1cd802cfcd0，关联Node39/39 SHA7d56660df159835a4630cd81053337d8276765f67bf9e2d48048e19746bc626e。最终快进66e8924独立佐助街机原地必杀启动及checker，保护其完整新运行模块、原任务和其Node8/8 SHAe957c713cbf017540357db10bea5e77ea63cd8ca4cf81e4a3922a9d455ab7d22；当前A5a实证源文件逐字相同，未重复13真路线。库存4502项、原3261资产逐条原样 release 41856576c4fcc61c66d55986c7baf71d9930f09cb0c6dbbccc828995a4850b6e --check。整票继续认领中，A5b普通空中受击取消与恢复之后单独验；原鬼步主音缺件仍不伪造，不勾整票。


### 分片 A5b：原普通空伤及真实触地边界

- 原常规 #642 K1 Type1/40/hitx3/hity0/hurtTime300/hurtType0 与 #561 的真实body；FighterMcCtrler.doHurt 1728ff 普通物理空态 hity−3、相反面x±3、gap4、重力和(.1,.5)阻尼，F946–953原反应；原空J已实际触地仍处动作时F96只取hity0；原动作清除余旧move/J/U凭据，空伤复用既有宁次/我爱罗公共引擎。FighterMcCtrler.hurtResume 1888ff 按真实物理地/空分流：已触地直接站立归2/1且无假落地FX/音；仍空F68保留原已消费余量，只有实际touchFloor/F73归2/1、F75–77新授J。签名源F124原U的#89在同一受击回调仍保留一次的cue，F127未到不假播#96。普通#561空L F26免疫、F27–39无body，即使F36刹车allow亦不可造命中。范围明确为Mode40已签P2普通形态及#642 P1单次非互击/非墙/非KO普通反击，不等于其他独立空中必杀、墙连击或任意互击。
- RED：fe5c035签名原#642 F131与真实#561 F58重叠、却0承伤（日志5684eba6d9676302ff9048bd02795f8ec7153c4d1f7dffc167271b74452215a4）。实际16签名路线（6正/2负×双向）通过：普通K F58；空J F93；已着地空J F96；空U F124 同回调cue124；原屋顶边缘单跳及第二跳下降F63，接触真HP1000→960、hitstop3、±3/−3或0、受击+3.2气，旧授权退役，仿造move/动作、异形态、错误缓存、墙、低HP、禁击与非Mode40均拒。真落地和直接站立预算2/1，单K F68 y559余1/1、二K F68 y523.65余0/1。远空挥/普通空L无命中。原签名执行 `node play/html5/tests/stock-konan-air-hurt.browser.mjs`，真实日志069da040343f10deec9c2e74df884123fc699969ae29695558b3df9c26e3e2b5。
- 默认无查询正式Mode40真实 P2 五路全通过，低K F58、可信触空J F94、空U F125，原真承伤40并F946–953/gap4/hold12、真实画#561与#519及原PCM[7,27]、[7,27]、[7,89,27]，无原轻伤人声/虚假落地声。真屋顶单K F58→F68 y538.5保留1/1、第二K F63→F68 y523.65保留0/1（可信触控K+J+U+L四键采样仍受伤），实际接触地面后F75授可信触J、原PCM[7,27,17]、[7,7,27,17]。原#196落地图、正常新站J20、最终真实一护地面反击40、真实title=true，无注入状态。实际运行 `BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_HURT=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs`，完整证据74314a9eee17d600599b6e1e16e382ca89fe1844838c677d536804da85aee579。
- 关联Node36/36：原宁次空伤、Konan J、公共jump-preview-state、stock-jump、候选受击人声，日志83ce424ca6b41dc828af1ec5e34b5cefd5c10c7fe2845dc7d251ffbddaea671d。整票仍认领中；鬼步主snd_ghost_jump缺原绑定/PCM而不伪造，原空中必杀另182。原签名资产不新增。 串行合8707684（Mode20佐助超必Type9）及9e08cb2（独立KO增强背景、新两原资产），A5b产品和真实测试文件逐字相同；邻Node12/12 d0c5e6d0dc38f2079962a21174910d6832c36a3da7ac4ff8e10e01cfc4a72a40、9/9 3a090374fb4241dadc4e4b23809f0dea1bc7610cfd34a8dcd467c3080c379aea 通过。 再串行合918067f（剑心X3），仅三文档末条及共同preview的两角色见证字段冲突，双方保留，新四原素材和运行模块完整；小南签名16路逐字同069da040…，剑心X3签名0cdcc22385b1cc858b9e59ee82cbbb5fe8caa891f7382bf5f8458bbf283a71ca、最新Node36/36 f3d689ae1153c42842a9946d9b82ba77393b18e99dae3393cb1263520ff76cfd 均EXIT0。

- 最终再合 `ffdf56a`（原Dot独立Mode20鸣人普通受伤后招3），保留卡卡西#157独立认领及街机源码，本片A5b运行、测试逐字同已验冻结，相关鸣人街机Node 16/16，原3267资产逐条原样、库存4510不变，release `27bf7d8f364159ba9ab3d28d459ad7c202d313bb0105eef1d6c249f0f23689e7` --check通过。未重跑无变化的完整默认长程。
