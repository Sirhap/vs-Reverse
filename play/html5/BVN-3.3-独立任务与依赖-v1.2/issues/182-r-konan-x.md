# R-konan-X：小南：特殊机制与必杀

**要做什么：** 在真实对局里把小南这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-konan](179-r-konan.md)

**状态：** 认领中（P1；普通 #561 特殊机制、原投技、必杀与派生）

**认领方：** Dot-Direct（独立执行线；2027-01-02 20:40 UTC+08:00，181 已明确释放，官方 Codex Cloud GPT-6.3 Astra High 已发布 A/B，21:14 额度限制由普通 Dot 6.2 High 原生执行接续；当前仅本票）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 该形态实际拥有的必杀、投技、取消、变身或反制；验证资源门槛及起停状态；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 执行登记

- 原依赖 179 已验，普通地面 180 已完成，181 已按普通单招/鬼步可验部分发布并释放，原主音缺件及同拍 fresh 混键仍未完成，不跨入 181。先核原 #561 特殊投技、普通/上/超必杀及变身或反制是否存在；按源码标签和授权签名素材拆分，每独立功能真实验收并正常推送。先核真默认入口实际键触、资源和起停/攻击独立几何，不伪造原媒，不从外部下载原音乐，不计未验收内容。

## #561 原始清单与范围

- 认领 `a6175959d95bad72e70eb2a98e2bbf3b2a4da2ce`。授权 assets-original.zip（SHA-256 ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14）中 assets/config/fighter.xml 指向 konan.swf startFrame=1，文件 SHA-256 93c7551e3250e96333417a4916ab6c5fcbe635cc75af118e19ce429c7c7dc468。逐标签核对根 mc #561、konan_fla/卡卡西_1.as（小南原脚本类名）及 MainTimeline.as。
- F556 摔1（sh1→sh12）、575 摔2（sh2→sh22）。FighterKeyCtrl.catch1/2 读取水平+J/U，FighterMcCtrler.as 779–790、1511、2063 起先验目标状态非21、身体、朝向、纵差<1、横隙<2，再走状态11。F557/576 加气10。两条根帧无独立 StartSound，实际接触用 Type11 和 Type6。
- F599 必杀 bs、665 上必杀 sbsmc→sbs/sbs1、750 空中必杀（770 直连超必杀2）、787 超必杀、888 超必杀2、897 超必杀3（cbs1/cbs）。FighterMcCtrler.setBisha/UP/AIR 各100，SUPER 300。小南1/小南2 使用 bsface1/2。另核 F30 瞬步开三种地面必杀、F102 跳砍开空必杀、F199/F277 超、F239/F355 普通、F457 上必杀的实际取消条件。仅登记待验。
- 根标签全表及原脚本未见独立万解、变身或角色专属反制，Cbshit 在 F788 赋 false 不能当成反制。公共鬼步、fresh 混键等 #181 遗留不在本票处理。

## A 摔1、摔2及拒绝回退

- RED 无参默认首页实际选人，Mode40 现世一护/小南，同高570、横距16.75，左+J 只到 F11、12、1，零接触。沿用公共 createBufferedFloorThrows、六拍按键缓冲、实时身体矩形、真实普通受击与击飞。冷身体不准捕捉，不能用两人坐标代替。失败的远距水平+J 回普通首砍。摔1/2 均无出生点传送或强制命中。
- `python3 tools/export-stock-konan.py <assets> <ffdec.jar> <out> --throws-only` 复导比对一致。#561 的30帧、11原图单元，F557–558/562–563 与 F576–577/582–583 实测标记，清单 SHA-256 7707b8ae0b9748e5d1c1f2fb8f0c5ce042b5a9193afd2296860f0473249bc294。未新增音源。复用 #397/#25 与 #507/#29。
- `node --test tests/*throw*.test.mjs tests/stock-konan*.test.mjs` 38/38。设 `BVN_PREVIEW_URL=http://127.0.0.1:8182/html5/` 和 `CHROMIUM_PATH=/usr/bin/chromium`，`node tests/stock-konan-throws.browser.mjs` 签名双朝向各两招，0气→10、295→300，J/U同拍先摔1；拒绝背向、状态21、异高、超距、未就绪身体及复制/已释放资源。
- `BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_THROWS=1 node tests/stock-default-rooftop-rival-training.browser.mjs` 通过。键盘 F557→562 HP1000→950，远距水平+J 出原首砍无接触。双指可信触屏 F576→582 HP1000→850，原 hitx10/hity−10 按 FighterMcCtrler.as 1744–1760 实际向左−10/−16，落左屋顶 y493.2 后人工按键走下。每次投技两个真实交集，各冻结24拍，Canvas 实绘抓取和重击，AudioBuffer 各一次逐样本比对 #25/#29；随后普通 J、受击、恢复、回标题。未计入任何必杀，继续认领。

## B 普通必杀与三条取消

- RED 同一无参默认入口，键盘 I 只见 F1、300 气不变。原始 F599 必杀，使用六拍输入记录和原气门；F601 小南1 切入冻结其他世界对象，F615 endBisha，F616–635 独立移动 bsatm，F627 endAct，F650 回待机。原朝向、冷身体、真实攻击矩形和 Type5 击飞复用公共管线。保留投技优先，方向请求释放不偷发普通必杀。
- `python3 tools/export-stock-konan.py <assets> <ffdec.jar> <out> --bisha-only` 从授权原档导出 51 帧、15 单元、#3 bsface1、#357 原声，复用已验 #197。清单 SHA-256 01a7c24869fae47a9cca720ae605bdb886919c76ea08608e766c24b26acdfdd8。
- 沿用 A 环境，`BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_BISHA=1 node tests/stock-default-rooftop-rival-training.browser.mjs`。键盘近距 I F616 命中一护，气300→200，血1000→700，实际速度−15/−14。远距可信双指水平+I 空挥仍扣100。砍3 F239、砍技2 F355、瞬步 F30 各从真实输入取消至必杀并收招。Canvas 实绘本体与切入，命中额外实绘冲击及击飞；实际播放 AudioBuffer 逐样本比对 #8/#197/#357，命中另有 #6。记录开局真实走跳后再跑长路线，防滚动窗口丢失开局证据。
- `node tests/stock-konan-bisha.browser.mjs` 签名 99 拒绝、100→0 近距命中、101→1 远距 F622 命中、300→200 超距空挥，持续按键无二发，切入世界停28拍。投技签名回归通过。`node --test tests/stock-konan*.test.mjs tests/stock-*bisha*.test.mjs` 68/68。A 已发布 bfd444ce1f72f50a42efe7cd2cd78e557aa629a2。其余方向、空中与超必仍待验。

- 2027-01-02 21:14 UTC+08:00：官方 Codex Cloud GPT-6.3 Astra High 182 已发布 A `bfd444c` 双投技及 B `c8f26a5` 普通必杀；原上必杀分片 C 官方报告签名 #397 子帧 3/7/11 各10、子帧22为150，99气拒、100气起招后按原规则回23.4气，真实移动目标/两取消仍未验收，随后实际额度限制终止。未发现已推送 C 或可接续的净补丁，不计为完成。保留原报告与已提交 A/B，同一 Dot-Direct 认领不释放，改正常 GPT-6.2 Astra High 原生执行接续 C，先从最新 master 核源与可恢复内容，必要时最小重现，真实默认键触及取消后才独立发布。226 仍由 Dot-03a 独立原生执行，不另认领。

## C 地面上必杀（F665，独立 sbsmc #397）

- 续接官方早期报告，但未取得可复用的 C 净补丁；GPT-6.2 Astra High 原生重新从 `a239427` 复现及实现。基线签名 99/100 气均停 F1、气不消耗，RED `44635d2978508abd7c746ec7d5f7151152656ae8b91d340787870bf4f660ea95`。原 `konan_fla/卡卡西_1.as` F668 `bisha(false,"小南1")`、F681 `endBisha`、F682 #163、F684 #96 及 `addAttacker("sbsmc",{x:{followTarget:true,offset:0},y:{followTarget:true,offset:0},applyG:false})`；F729 endAct、F744 站。原根 F665–666/F682–743 热身体，其间冷身体。`FighterAttacker` 独立子体每物理拍真实目标 x/y，原母摆放 scaleY=82183/65536、direct 重置 x 镜像，子碰撞原局部标记不把根缩放误用于 hit rect。
- 授权源 konan.swf SHA 同票原记录。`python3 tools/export-stock-konan.py <assets> <ffdec.jar> <out> --up-bisha-only` 两次从相同原源导出同一 manifest SHA `be8eb8be95634093a8fc99c14b401d9552a3ddf4cd2a48f90162748b41e48373`，导出日志 `209d457479aae6e4ac8e9f0966ec4c5fada9a67980636c127cd7518cf819ddd9`。四原新资产：根512×102、独立子252×1408、清单、#283 真实全段21946样本/22050Hz（不同于既有下U截段）；#163 7472、#96 29144 复用已签原PCM，原脸#3和#8切入不重造，子四旋转纸片遵循全仿射、透明度及原生闪隐。子 #397 帧总43，原 F42 前移除；F3–11 `sbsatm` Type2/10/hitx0/hity0/hurtTime1000/hurtType0/F22–24 `sbs1atm` Type6/150/hitx0/hity0/hurtTime0/hurtType1，两独立原标记。#283 子 F20，主动作结束或被打不应抹去已生成的独立对象。无额外伪造音乐、假命中或坐标写入。
- `node tests/stock-konan-up-bisha.browser.mjs` 使用真实签名 loader 和引擎。99拒、100正反向近/远；真正移动目标逐物理拍同步，子F2–41、实际 F3/7/11 各10，F22 150，实际10×3+150=180，100→23.4，300→223.4；切入独占26回调、F729 state40、F744 站，复制 root/child receipt 拒。普通瞬步 F30–35、下U F457–465 许可起招，F26/F36、F442/F466 早/晚脉冲及地面S+I不误回中性，F457旧 #282 原70伤及子继续独立，最终HP750。分别缺根图、子图、#283 PCM 的真实 HTTP 请求被阻均只关闭上必杀，W+I释放不偷变普通必杀，再新按普通I仍扣100启动。最终签名日志 `760dedb018ff38fa984d4880abb1b511b84c809cbaecf424850f8881851fb530`。
- `BVN_PREVIEW_URL=http://127.0.0.1:8795/html5/ BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_UP_BISHA=1 node tests/stock-default-rooftop-rival-training.browser.mjs` 无 query 原首页进 Mode40，真实近站键、远站可信双指 W+I（约284距）后 P1 实际移动、F30 瞬步、F457 下U四路均通过，非坐标/气体注入。四路独占证据 25/24/24/25 快照同一世界tick；#397 子 F2–41 的 x/y 逐拍等于目标，远动实际3个不同 x；四路均真原3×10+150，前三HP820，F457 路原#282先70伤、空中 y471 再被子实击到750。原#8/163/96/283各实播一次，逐样本核原缓冲；Type2 #3三次和Type6 #29一次，canvas根/原子全仿射/脸/Type2/Type6#507/原飞倒全实画，#507 atlas283×2547。重伤 voice 仅该独立 `sbs1` 由原 fly owner 处理，不叠普通重伤随机声。末端普通J20、P1反打、远空挥和原标题回归；真实全链 EXIT0 日志 `ff9735931852c475620db565ee13109d5419803b1eb7ee9bbd3e55871bd261d0`。
- 原A投技签名 `9205408697f7b7a9681c9c1b5b6667776ba05f769645beda288e3c0335058190`、B普通必杀签名 `51bd89e4121661d64005ca11177ed16c001fe79c213919e63516117115a84899` EXIT0，相关Node 9/9（`030119e2b4669787707e9614565b23956bb1a1e01fc42eca3db36c0a8e9aaec3`）。合 `02d4fa9` 独立 Mode20 小樱原落地空J；C生产/签名/真实测试路径无重叠，库存原3288签名原资产逐条不变，仅新增四原素材及一个运行模块。整票仍 Dot-Direct 认领中。当前范围真实默认 Mode40 非致死原两独立攻击，未声称街机、致死、P1防御专项或所有同拍混键；空中必杀 F750、超必 F787/888/897及其真实授权续接待做，不勾整票。 合并后相关小南源清单、共用切入及街机小樱 `node --test tests/stock-konan-*.test.mjs tests/stock-bisha-cut-in.test.mjs tests/stock-arcade-sakura-fatal-result.test.mjs` 25/25，日志 `9c9453aab6edeff05966e1fa6a36e375381e03af56ec1334b0d99dcf8feeb08c`；库存3292/4541，release `c0b9620567f9f12fffa56b14c1c37fa622b0f0509e8edc4bc05e29bcd1874241` --check；C已验路径未改，不机械重验四长路。

## D 空中必杀 F750 至共用源尾段 F888/F897

- 以正式C `245095d` 为起点重现真实默认RED：无参原首页 Mode40，小南正常K F58 y562/300气后真按I，250ms 后仍原跳F58 y472/300，无F750；预期扣100失败，日志 `0a30722f20f0b495ffd47b055fc2ca3c7dc050b7685a32eb57372c75770759b4`。原 `FighterKeyCtrl.bishaAIR()` 读取I而非限制W/S方向，`FighterMcCtrler.doAirBisha`100气，独立空中需要 airHitTimes>0，同 doingAction 的 F102–107 空J已授予可从0续接；原仅清 airHitTimes、不清 jumpTimes，`doAction(true)` 清主速度、保物理副通道；技能先于必杀占同源授权。未把普通空U/F90/F108当合法派生。
- 原 F750 `shine(16409859)` = #fa6503、0.2，原同拍StartSound #197 与 #357；F752 bisha(false,“小南2”)，F767 endBisha，F768 #163，F770 `gotoAndPlay("超必杀2")` 直跳 F888，不走F775假站。根F750–774冷身体；F888重开真实 bdmn，`move(15,25)` 与 `setTouchFloor("超必杀3",true)`；F895 `FighterMcCtrler.stop()` 实为 `_mc.stopRenderMainAnimate()`，不清速度，F895根停而独立 #469 继续源动画直到真正floor回调；F897原 `doAction` 才清主速度并恢复2/1预算，F898 #476、F904 endAct、F914 idle。原F888–896 与F899–902均 `cbsatm` Type5/250 hitx10 hity10/hurtType1、非破防；D无cbs1（后续地超前缀另做），`FighterMain.hit` 以`isBisha()`识别cbs，原命中不回施法者气；原hithold/碰撞决定实际窗口，不强造两段都命中。
- `python3 tools/export-stock-konan-air-bisha.py <授权assets> <FFDec26.6.0原SHA> <out>`：原同一 konan.swf pin，51根帧29原叶片，原 #469 十帧 (450,452…468) full 45° affine，PlaceObject3 第二flag HasBlendMode4=screen（非滤镜）；原小南2 `bsface2` #2 169×120 alpha/原RGB验证，267×5310 atlas，原完整 #476 33264/22050Hz，原 #197 10939、#357 30288、#163 7472 逐原Decode MP3 seek及既有签名PCM hash别名，不重复原资源；四新原文件，manifest `06d0fa2c140d14cda838dfc02f3fbea8ff636d62d163c5c266d32d4c976e2688`，导出日志 `3a3ebbac361f174c2d728b2635ffe701c1b1215e23b2eab4adc533893b250a88`。完全复用既有原#8切入、#679 Type5和#6冲击、#642飞倒；只用用户授权原SWF。
- `node tests/stock-konan-air-bisha.browser.mjs` 使用真实签名 loader/引擎。99拒、100低跳左右 F888/F899 各250、远距空0，100→0；300双K高空左右 F894各250，真K先上左右屋顶 y493.2/492.2 再双K到 y230.1/229.1，F895根连停5拍 x±30/y+74、原vec±15/25与#469子tick7→9保持，原F897实际落地恢复2/1，双方F895各250。F904 state40，F914站；F896未运行；F102真空J0余量合法，近F888/远空，F90/F108、F102 99气、F102同拍U+I技能占前、空U中I均真实拒。分别缺根图、原脸#2、#476 PCM 的真实HTTP阻断只关闭D，空I不偷回地面普通I，新普通I仍扣100。复制receipt拒；原冷F751对手J实际启动，停世界后F888 cbs250/F131 k1 40同回调四路左右22/35距，真实小南HP960/F946/气203.2，原预算1/0，退原cast及恢复；F767再按来不及、仅cbs。第13次云机重置后从同SHA完整patch恢复，最新 `7bd627a` 真实最终签名重新全绿 `90062389a29a1e5cf50f5a5ef46d653e6d68ab588419d351d705ca71e914c9a2`、Node10/10 `f181d49e43c0ca7ccbb709d495d858f299a3b5b0aebd629462224abde52a6041`。重置前实际原C上必、B普通必及原空中受击签名回归均EXIT0，日志未耐久不替代最新必要回归。
- `BVN_ROOFTOP_FIGHTER=konan BVN_KONAN_AIR_BISHA=1 node tests/stock-default-rooftop-rival-training.browser.mjs` 同真实无参原首页训练 Mode40。近站左实际K后I，F888 250、原脸2 alpha/逐通道加色29/31实际帧、橙闪与screen全仿射、Type5与原飞倒，原#197/#357 同一游戏tick，#8/163/476各一次，#6一次；该路逐断言通过后下一独立反向前置失败（P1被真实飞到墙，非产品失败），保留原整日志 `bab925dae703b1c57e7886bfbb1a20313445527e0700bdeae34ed6bdf268fd7d`。重置后反向真实可信双指W+I，F899 250、原#476在实际#6前，逐样本原声和原画29/31，源日志 `a341e9595a6a6f0f7233f397fd2497215d2eff3a1a869165654553ebba5a94da`；真实目标被击至墙后由P1/P2原走和原K跨越重新接近，未写入坐标或气体。
- 余高屋顶及连J实路用 `BVN_KONAN_AIR_BISHA_ROUTES=high,linked` 独立真验 EXIT0。正常K先踏真原屋顶，再双K到 y230.1，F895原根停时真实x/y、vec15/25、#469子tick延续，实际250命中产生真实hitstop并维持停帧，恢复后真实F897落地；实际F102可信按J接I，y493.2屋顶且0空打余量，合法接750，真正空挥，无Type5/#6/飞倒，仍原画、原切入小南2、五原PCM。F904、F914恢复，末普通J20/P1反打和原标题回归；真实全链日志 `b07709b008a3abbc017b0d462fff5cf057112eb4d90307d886e4e527760658a5`。默认真实F751对手J预启动见同回调F888 cbs 250/F131 k1 40，P2原F946、HP960、实际票据 jumpTimes=1/airHitTimes=0、原#197/357/8/163和#6，无未到F898声音/错误画；旧测试误读jumps/airHits断言，实际证据日志 `75ec614e6e9ee11fda5488c298e8ffc84422a8dc7b9a5f5e5c50a463561bc0ed`，恢复并最后最小复验原字段，`BVN_KONAN_AIR_BISHA_COUNTER=1` 独立真默认 EXIT0，实际F946 hold12/gap4，原1/0、同拍250/40，施法中断无#476且实际原#6一次，末原J20/反打/原标题均通过，完整日志 `31b04f5b980612d05d98ae4667b2f7e4920af10ad3df56f3238ce318f58b4add`。
- 整票仍 Dot-Direct 认领中。本次仅真实默认 Mode40 非致死原D及同角色共享F888尾段，未声称街机、致死、P1防御全谱或其他混键。下一地面超必 F787/cbs1、300气及原F199/F277等合法取消待完成；不勾整票。 合并最新 `25c8206` 独立Mode20佐助W+U左追击（D生产、签名和真实测试路径无重叠），保最新原3299资产逐条不变+4，库存3303/4555，release `ff5f7e186273aaea4e1149e68de717a5b3ebdec574f8ddaf0d3f9cffe03e049b` --check；原C、B、原空中受击签名真实回归均EXIT0，日志逐字原已验 `760dedb0…`、`51bd89e4…`、`069da040…`；`node --test tests/stock-konan-*.test.mjs tests/stock-bisha-cut-in.test.mjs tests/stock-arcade-sakura-fatal-result.test.mjs` 31/31，日志 `0d3f2c3b0c0eea7639854595c96a98edbd6f4d20e9e9489ef9f8c453e337b20d`，不机械重跑已验五实路。 再串行合 `a53ba52` 独立Mode20鸣人原移动授招3，D生产/测试/原四素材逐字不变，街机新增签名命令 `node --test --test-name-pattern="signed COM1 Naruto warm F14 walk toward" tests/stock-arcade-naruto-difficulty.test.mjs` 1/1（日志 `ebd292362c3af5f232ff2eafd492c6c5119c62e59779e8f961776e9095148ffc`），最新库存原3299+4/4555、release `fb3ba5c55da27ce8ac30ac04f5d82a4bd13e07c13f3cd85220722ac91af6cae5` --check；五实路不重复。
