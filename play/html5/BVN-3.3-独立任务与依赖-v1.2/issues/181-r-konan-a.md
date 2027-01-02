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
| 空J | F90跳砍 setAirMove(true)，F91/92 tk1 Type2/20、F97–99 tk Type1/40/hitx4/hity8，F102授SkillAIR及空必杀，F108 endAct/F110 idle；原无StartSound | A2已验原空J双marker、横移、原声画/真近远与归还，F102 U后继留A3 |
| 空U | F122跳招；F124原#89，F126 move(-1,-2) damping(.05,.05)，F127原#96；F126–137四方向动态marker tz/tz2/tz3/tz4（Type6/80、hurtType1）、F151 idle | A3待独立原图/原音及触发；F102授原J→U同一doingAction合法耗尽余量 |
| 空L | F26瞬步（原共用dash动作），doDashAir耗30体、余跳清0；F27原#46；F30 dash(3)，F36 brake，F40 idle | A4待独立空瞬签名/预算/原无敌跨身及真落地 |
| 普通落地续J | FighterMcCtrler.touchFloor授setAttack延时1，原F73–77落地，F78 idle，合法下一地面J F161；空J/U未授此窗口，不得伪串 | 后续独立片待 |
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
