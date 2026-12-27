# R-ichigo-A：黑崎·一护：空中动作与落地续接

**要做什么：** 在真实对局里把黑崎·一护这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-ichigo](039-r-ichigo.md)

**状态：** 进行中（2026-12-25；普通现世原K/二跳/横移/下穿/空L、空J/U/F94派生/真实空空/正背守势及低耐破防/低血0/落地F76/F69预算/同按优先已实证；森林、木叶、流魂街、剑场原签名地图空攻击已实证；鬼步主SWF原音缺件，其他地图/模式仍未整体验收）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原版空中条目

出处：`decompiled/fighters/ichigo/scripts/ichigo_fla/MainTimeline.as` frame2（原 #642、速度6、jumpPower15）、`FighterMain.as` 默认 jumpTimes2；`FighterMcCtrler.as` renderAirAction/doAirMove/doAirJump/renderJumpAnimate/doJumpDown；`一护全动作_1.as` F79/F87/F94/F98/F103/F110/F119 及 `reverse/05-fighter-actions.md` ichigo frame2。

| 动作 | 当前证据 |
| --- | --- |
| K 起跳/空中再次 K/回站 | F54/F59/F64/F74–79，原生二跳预算2；正常 Mode40 已通过 |
| A/D 空中横移 | 原 doAirMove 每次速度6，60/30系数 .5，横移不重写朝向；真实键盘两向已通过 |
| S+K 平台下穿 | 原 F69 与落地；现世正常 Mode40 的平台/主地面不同门槛已通过 |
| L 空中瞬步 | 原doDashAir/30体力/清二跳预算；正常P1真实触屏及反向键盘、原P2回归已验 |
| 空中 J（跳砍，tk=30） | 已验证普通现世空挥/对地/空空/反向背守/正守破防/HP0原活体；森林、木叶、流魂街、剑场另有真实路径 |
| 空中 U（跳招，tz=80） | 原F103/F110，普通现世地/空80、地板空弹、F94实际派生、正背守/破防/HP0原活体；另原森林/木叶/流魂街/剑场真路径 |
| W+L / S+L 鬼上/鬼下（引擎公共动作） | 原FighterMcCtrler.renderAirAction末尾原ghostJump／ghostJumpDown；主SWF独立内嵌snd_ghost_jump缺失，非普通空L或effect.swf另一snd_ghost_step，未准入完整原音画 |
| 空中 I（若原形态标签存在）与空中动作之间/落地取消 | 原#642完整标签无空中必杀；直接空中I真实反例。原F76落地J等五条真实续接、F69预算及同按优先已验；地面必杀与其原派生按042另验 |

## 本轮正常训练真实证据

- 原 #642 已签跳跃图集加共享 effect.swf #181起跳/#172二跳/#196落地、原声 #7/#17；共用的是公共效果资源而非露琪亚或鸣人角色图。正常 P1 复用已认证的空跳原音画门，P2 独立席位证据不改。非训练及缺空跳令牌的内核仍仅允许原一次跳（无新增素材）。
- 冷首页进入现世正常 Mode40 原一护：真实键盘 K 单跳最低 y453.75，左右各至少实际15px、朝向保持，回地 y570；实播 [7,17]。真实连续触屏 K 到 F59 二跳，jumpTimes0，最低 y338.4（高度231.6），保持 K 直到落地仍不出现三跳或自动新跳，实播 [7,7,17]。首跳后按 J 阻止第二 K，保持原单跳高度，无空 J 替代假动作；[7,17]。
- 真二跳与空中左移到原现世左屋顶 y493.20000000000005，站姿落地；真键盘 S+K 在原 F69 下穿，真实四个嵌套子帧，预算归0，只播 #17 落地并在 y570 回站。主地面 S+K 反例不起跳亦无声。实画 #642 各帧、公共 #172 additive 绘制及实际音频启动，不以按钮回显冒充。
- 复验：`BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_TRAINING_AIR_K=1 node play/html5/tests/stock-training-fight.browser.mjs`；31 个相关单测通过。尚不声明空中 J/U/瞬步、受击身体标记与落地取消的完整战斗行为，故保留整票未验收。


## 正常训练原空 J 跳砍

- 原 #642 F87 跳砍并 setAirMove(true)，F89 #73 原 44100Hz InPoint5286（复用原已验签完整8064样本，仅播剩余2778）；F91/92唯一 tkatm，矩阵48976,0,0,80168,1,-319，原Type1/power30/hitx2/hity6/hurt350/hurtType0；F94 授跳招，F98 idle。原 doAirAttack 先addDamping(0,3)随后 doAction.setVelocity(0,0) 实际同时归零阻尼，减空打预算、清跳次数，F98未落地则重新进入原fall，不能凭空回站。仅消费签名普通现世一护空J→原鸣人活体主地面；不宣称F94跳招已消费。
- 冷首页实际键盘逆向远处自然起跳→空J，无命中；随后真实双人靠近、键盘一护K、实际触屏 J，F91真一次30，HP1000→970，原向量(2,6)，普通受击/落地回站、HP1000恢复。实际原空J F91单元及正反向45次draw；实际原PCM顺序 air73、air73、27。训练保持气300/体力100。
- 原独立签名源浏览真双向14次绘制，F91/92正负朝向各1940像素，F89精确PCM及缺图拒绝；2个新增边界单测覆盖原两帧、镜向、无交叠、冷缓存、低血及清旧矢量/预算。真实玩法复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_J=1 node play/html5/tests/stock-training-fight.browser.mjs；原跳跃K证据缺空J包时保留原未准入反例。
- 空中J的反向真击、目标空空、双人同步、守备、钢体、F94跳招、正常其他地图及空中瞬步仍待验，整票不闭合。


## 正常训练原空 U 跳招及 F94 真实接续

- 原 #642 F103 跳招，+Qi5、move(0,-5)、damping(0,.5)，清空打/跳预算；F104/F106两原声音 #84/#87 此处没有地面技能InPoint，故各使用完整原15868/12691@22050。F110 #107 真脱离，原矩阵45114,46531,-46531,45114,633,673，独立源斜下 AABB 与原45度旋转。原形状93/109/111的3裁切Path2D、F110–114标记、F119 idle。弹体x/y起5、add1（原Bullet构造乘2，世界.5故每步+1）至15，时限3600，唯一击中；先判原主地板y>playerBottom，调用hit进入停止的hit标签并原Y抖1/200ms，不能人为补上伤害。
- 无参原选人现世 Mode40，一护/鸣人，真实键盘逆向远跳按U，原F2弹位置(304.95,516.35)，速度(-6,+6)，真实地板命中且无对手伤害。真走近、自然起跳到y501.25，真实触屏U F103/F110→斜弹F2，原Type5/power80、hitx5/hity5，真实HP1000→920、普通活体飞倒起、HP1000完成恢复。135次真实原画及原正反向旋转弹，实际音84/87/84/87/1/6/16/22。
- 另真的原空J F91先打30至970，在F94真实键盘U触发F103，原#107真实发出，本次落地空弹（仅J命中），不虚标F94接续的U击中。源图缺件独立签名拒绝；3个源裁切及原完整PCM实测，2新增轨迹/动作单测与5个既有空J/W+U回归通过。
- 浏览复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_U_FOLLOW=1 node play/html5/tests/stock-training-fight.browser.mjs。仍只签名普通现世训练的上述正负例；原F94接续真U伤害、空空、守备、其他地图、并行攻击与空中瞬步尚未验，整票保留未完成。


## 原空 J 双人真实空空接触

- 原鸣人 #737 F54–78 的已缓存 BDMN 按原 F1 同矩阵解析；空 J 对运动中的活体空中鸣人只在 F91/F92 真矩形正交叠准入。原tk是Type1/hity+6/hurtType0；按 FighterMcCtrler.doHurt，目标已空中且 hity>0 不减3、不假改负向击飞，进入普通 state21、原被打 F1033、6纵向冲量，Math.round(350/1000*30)+3=14原受击保持、4 gap、.1/.5阻尼及真实重力；到地/恢复走原普通受击物理，而非ground-u飞死。
- 原冷首页正常选人现世，真实双方走近，同时键盘K与Numpad2让二人自然升空，P1真J F91命中；一护y509.65、鸣人y473.25，实际重叠高度3.531415908597353、HP1000→970、原(2,6)，原state21并继续真实向下落、被打帧F1034–1040、回站HP1000恢复。实际用原空J F91画与原 #73/#27。旧同场对地正例及反向空挥未回归。
- 原空J目标空空单测覆盖F54暖图、F53拒绝、冷缓存、hitGap、纵向空交集、签名不可伪造，相关复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_J_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs。仅计签名现世正常训练的该双人跃起路径；空U空空、守势、打断同步、其他地图与原空瞬步仍待验。


## 空 J 正面原守势

- 原 HitVO.checkDirect 默认true；鸣人原 defenseType=1，Type1防御效果 #571/snd_def #14，不替换成原U重防 #663。FighterMcCtrler.doDefenseHit 对tk30原5%损血1.5、原cost=6、hitGap4/hold5、水平2/阻尼1。源低于6体力为破防（额外3损血，总4.5、42 hold及#679）；恰6仍防。原后侧和未激活防御应普通hurt，不套原防御结果；墙边守势继续拒绝未验证反冲。
- 无参原选人现世真实键盘鸣人↓进入防御，一护真K起跳后按J，F91原重叠真守势 HP1000→998.5、耐力100→94，保留原defense，实际画布 #571 contact atlas 19次、真实PCM顺序原空J #73及 #14（无额外#27）。正常回站且训练HP1000恢复；同场旧地面真命中、反向空挥仍绿。
- 新增单测覆盖6/5.99原体力界、破防4.5/42 hold/#679、后侧与未激活普通30、墙边拒绝。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_J_GUARD=1 node play/html5/tests/stock-training-fight.browser.mjs；破防和背侧仅单测，未当成真实浏览验收；空U正守势、低血/钢体/其他地图仍待验。


## 空 U 空中目标及原重守势

- 在上述已签原现世 Mode40 独立空U上只补真实验收（不复制碰撞或素材）：实际键盘P1自然跳至y<505，再令真实P2 Numpad2起跳，P1原U发#107。F110/F2真命中目标仍在y506.25的原暖空中鸣人，HP1000→920、原Type5/(5,5)、state22、原飞/倒/起及HP1000恢复；此原hity+5对空目标不改为负向。
- 真走位同地面对鸣人，P2实际↓进入防御，P1自然K→U，原斜下第2帧真接触守备；80的5%损HP4及16体力，HP996/耐84、8gap/10hold。真正的原重防 #663 画布23次、实播 #26，不借空J轻防#571或普通 #6。旧同场原主地面正例与逆向地板空弹均绿。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_U_EXTRA=1 node play/html5/tests/stock-training-fight.browser.mjs。未扩张原地面/空中其他形态或地图及同时接触；空中瞬步、真正空U破防、反向真命中、其他地图、空中必杀及其互派生仍待验。


## 正常 P1 原 L 空中瞬步（保留独立 P2 原空冲）

- 原 #642 F34 瞬步、F35 dash(2.5)，速度6→raw15，原黑色Shadow offset(-200,-200,-200)与公共原空冲 #365/#18；F46 dashStop(.5)，F49 idle。原 doDashAir 需剩余一次跳次数与hasEnergy(30,true)，支付30、doAction 清速度、actionState15、禁止受击/关闭重力、清跳预算。原帧34–48 BDMN维持和F1同矩阵，非替代用他角瞬步。复用已经签名且两角色齐全的 stock-ground-dash 图集及公共 dash FX，不重复导出。仅默认原现世正常P1追加L空冲，P2仍保留Numpad3及原各自独立输入/残影时钟。
- 无参实际原选人现世，真实键盘L地面反例，无瞬步/不耗体力；真实K按下并自然跳至y<545，可信触屏L使F34→35、体力100→70，原world +7.5、全程悬停y535，F46制动，F49回原F69落、跳预算0；源黑残影73次实际alpha Canvas、原actor图103次、公共#365原画44次、原#18实际声音，落地y570。期间P2真实键盘继续走，未锁住另一席。真实连续两跳耗尽预算后L不入瞬步，正常落地。
- 真器件恢复体力100，实际反向走再K→键盘L，原朝向-1/每world -7.5、再次扣30、实际原落地且实播第二次#18。旧原P2 Numpad3正常空冲独立复验仍通过（原F44制动、红影、world -10、真触屏和P1可独立走）。实拦原ichigo.png令签名资源拒绝，原选择器/战斗未开启。17相关单测，含双席可信输入/合成事件拒绝/释放及各自残影时钟。浏览入口 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_TRAINING_AIR_DASH=1，旧P2入口 BVN_NARUTO_TRAINING_AIR_DASH=1，缺图 BVN_ICHIGO_DASH_BAD=1。
- 另外核对原#642完整实际Flash帧标签：有跳砍F87、跳招F103、必杀F486、上必杀F617、超必杀F671，但无独立标签“空中必杀”。FighterMcCtrler.setAirAllAct 调setBishaAIR，后者先 checkFrame(“空中必杀”），在此形态原源码不存在，不复制其他形态的空中I。原地面必杀、其他特殊取消和变身仍按042核对。041继续待验证其他地图、空J/U低血/完整反向接触、特殊同步、落地取消等；未虚标整票完成。


## 森林原空 J/U 正纵冲穿平台、东缘飞倒及真实下层恢复

- 只增加经过原签名的森林资源门（isVerifiedOriginalMode40SenlinPack，且原角色/图音完整），不扩大地面J3/方向技能/空瞬步地图门。原 GameLogic.isInAir 先判断主地面，平台则要求 vecY<5*SPEED_PLUS=2.5；原tk正6及tz正5在上层平台不会钳回原地面。此前空J地面普通hurt未消费正纵向物理，此处恢复带真实platformContact的普通state21物理，不把原穿台行为误画成站原台。空U原Fly受击凭证绑定本次实际stage，拒绝不同地图或非同一目标，不能继续默认用现世y570。
- 原冷首页真选森林，原上台315.05初生，真实双方走近、K→触屏J F91真30/HP970；原目标正6穿出上台，普通被打下落并于原下层440.1回站、HP1000恢复。P2真连续双K回原上层，原K→触屏U F2真80/HP920，F1046已在y334.55，正5真实穿台，F1051/F1070实落440.1并恢复，再真双跳上台。
- 双人真实沿原上台往东，在原xTo=1415.1143035888672附近再次K→U真80，目标F1046实际跨到(1415.6,360.05)，F1051真实落(1468.1,440.1)，继续原飞倒/起、最后主地556恢复，施术者仍上台。之后真实反向空U脱离、地板命中不伤不同层对手。实际原画340次（空J/U/独立旋转#107/命中），原音顺序73,27；84,87,1,6,16,22两次；末次只有84,87。未直接设置任何坐标/HP。
- 相邻边界单测覆盖原platformContact的普通正纵冲/签名拒绝、原stage绑定和不支持地图拒绝；复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FOREST_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs。仅增加原森林上述正常路径；其他地图、守势低血、复合动作及原空中冲刺其他地图仍待验证。


## 木叶村原西屋顶空J/U及落地续接

- 额外仅加入已验签木叶村原地图资源（isVerifiedOriginalMode40MuyecunPack），仍需同一真实一护/鸣人原角色与普通跳跃/空J/U包。西屋顶原x27.3–154.393505859375/y458.95，主地570；继续按源GameLogic.isInAir的正纵向5/6穿平台门和本地图签名Fly凭证，不复制森林或现世地高。
- 原冷首页实际木叶村选人、原村庄BGM。初生主地双方真走近，P1真实K→触屏J F91普通30、HP970，恢复1000。双方再实际走西，各以原键盘双K登屋顶，在真屋顶靠近后同原空J真30，正6穿屋顶，普通state21落主地570回站HP1000；P1仍在屋顶。P2真实双K返回西屋顶，向东走近屋顶边缘、反身，P1实际重新走位，真K→触屏U F2真80 HP920、(5,5)，目标实际越边(155.1,488.5)，F1051于(215.1,570)主地落、弹、倒起、HP1000恢复。实原画167次、原音73/27两次及84/87/1/6/16/22。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_KONOHA_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs；只新增原签名主地空J/西屋顶两原动作和真实穿边/落地，不等同木叶所有屋顶、其他地图、同步攻击或空瞬步其他地图。


## 流魂街原中央叠层与真实空J/U

- 只额外准入已签原流魂街地图与原角色/图音完整组合，不拓地面J3/方向技或空瞬步地图。中央上台x592.55–726.2147033691406/y398.6、下台x537.4–764.0811370849609/y471.05及原底570；空U凭证仍按本次真实流魂街stage绑定，正纵向5/6穿台按原阈值，绝不用现世坐标。
- 无参数冷入正常选人流魂街，真实原村庄BGM。主地实际键盘走近/起跳+触屏J F91真30到970，活体恢复；双方真实走中央、分别原跳至471.05再398.6。上台另一次原空J真30，正6穿台经普通受击到真实下台471.05、HP1000，P2真实K重新上台。
- 真实双方重新走位（含原朝向/严格台缘），P1原K→触屏U F2真80到HP920；原正5下穿台，F1046在y418.1，后真实跨上台东缘且F1051落下台(755.725,471.05)，再越下台原边、原倒起并最终主地570恢复，一护仍上台398.6。另真反向上层空U自然脱场，跨层对手无伤；实画237次原角色与斜弹/影响，实际音73/27两次、84/87/1/6/16/22、末次空弹84/87。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_VILLAGE_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs；只新增中央叠台与主地原上述路径，其他地图、其他台/守势、空瞬步地图不虚标完成。

## 剑场原主地、反向斜弹与右墙接触

- 仅增加原验签剑场舞台；原 GameLogic 主地 y554 的空J正6要经过原 stage clamp→移动→阻尼，短暂实际 y556.75 而下一世界回钳，不能把正纵冲永久丢弃。原 FighterMcCtrler.beHit：BaseGameSprite实体攻击、对方touchSide及中心距<100才付原副速度 -2*1.4*facing、阻尼.3*.5*6=.9；原斜弹 Bullet 非实体，不付施术者墙反冲。仅准入实际稳定站姿的原剑场墙标，其他瞬态墙标/守势仍拒。
- 无参冷首页原选剑场→六载入、原 wind BGM；真实靠近、K+触屏J真30至970，观察原普通被打实际 y556.75，活体回站恢复。真实 K+D 跨越、反向走位、K+触屏U真80至920，原(-5,+5)及原F1051落地，非改坐标。P2再真实K跨回另一侧，双方走至右墙x2037，P1 K+触屏J→真30，原副速度 -2.8/.9，施术者实际每world逆移1.4；回站恢复。再真走位K+触屏U→真80、原(5,5)、稳定墙接触无施术者反冲，F1051为(2039.5,554)，原倒地起回站HP1000。
- 实原图284次、反向原斜弹、音73,27；84,87,1,6,16,22；73,27；84,87,1,6,16,22。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_SWORD_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs；12项空J/U/W+U单测；不扩大墙守势及其他地图门。

## 原F76提前落地接普通J，而非等F79回站

- 原 FighterMcCtrler.touchFloor 若落地调用 doAction("落地",false,{call:setAttack,delay:1})，FighterMC以delay--<=0兑现；原#642 F74–78落地，实际F76仅普通攻击grant，非方向技、投、技能、跳、防御或瞬步。此前训练内核要求jumpState=null才可普通J，真实控制器单测F76按J为null；改为只在已签一护空战/同原鸣人且实际站地的原 landing grant 消费F127，保留原F75前拒绝及F79通常站姿分支。
- 冷首页真实现世Mode40，从K、原空J、原空U、原空瞬步L、真实西屋顶S+K下穿五条真运动路径分别按键/可信触屏，实际前一world原F76、直接原F127且没有中间F1；第一条原F131真40/HP960，五条各原普通J发声，原空J/U/dash/触地真实画754次，实际对应原PCM。W+J在F75–78真实未准入普通J（不是无等待的合成调用）；其他未授技能和锁/错误Mode同单测拒。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_LANDING_J=1 node play/html5/tests/stock-training-fight.browser.mjs；原未支持空战组合仍保留未接边界，不虚标整票。

## 原F69自由落下的动作授权与已消耗预算反例

- 原 FighterMcCtrler.fall() 清当前动作并setAirAllAct/setJump；并不补充 _action.airHitTimes/jumpTimes。doAirAttack／doAirSkill 本体消耗空打并清跳预算，doDashAir清跳预算不消耗本次空打；原S+K先清状态/跳预算并从台底下一world进入fall。依现有真实原动作实现补独立浏览验收，不改动作逻辑。
- 无参冷首页实际现世训练：原K→L→F69，jumpTimes0，此处真实再次K+L不准入；随后可信触屏J真实F87、airHitTimes0、恢复。真实原西屋顶双跳/S+K F69及实际下穿一world后，可信触屏U F103、airHitTimes0/实际#107、恢复。真实另两段K高空J完成F98进入F69仍spent，实际同时保持J/U/K/L 165ms，持续在空中但无第二F87/F103/二跳/瞬步。实际原画446次、音7/18/air73/17、7/7/17/84/87/17、7/7/air73/17；非注入位置/预算。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FALL_AIR=1 node play/html5/tests/stock-training-fight.browser.mjs。原自然台缘落下、单世界同按动作优先、其他场景仍可独立继续核实。

## 原单world同按优先权及无空中必杀实际反例

- 原 FighterMcCtrler.renderAirAction 先attackAIR再skillAIR，再jump/quickJump，末尾dash；doAction清后续动作grant。原FighterKeyCtrl.dash仅排除↓，不是优先于U。真实回归：同一可信双触屏U+L在原K升空时错误先F34/action15、耐力100→70；修复仅已签P1空U的瞬步调度优先，不改其他席位/未签动作。
- 无参真实Mode40，可信同一touchStart U+L→F103，J+L→F87，J+U→F87，U+K→F103；每次耐力100、无多余瞬步/二跳/空U派生。实际键盘I原空中没有独立原标签，保持原自然跳/落地、无虚构动作。原画346次，原音7/84/87/17、7/air73/17两次、7/84/87/17、末次无空I原7/17，无#18误播放。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_PRIORITY=1 node play/html5/tests/stock-training-fight.browser.mjs。

## 原空J/U真实低血至0与训练活体恢复

- 正常Mode40首次冷入后，只用真实键盘走位和原J1→J2十组（每组40+50）及原J1，原HP1000→100→60（原空U线路）；另真前移再J1到20（空J线路），不设置HP或坐标。真空U线路实际双方x587.1/652.85、K→F103→独立斜弹F2/power80，HP60→0；继续原活体飞F1046、落F1051、倒F1070、起F1079，回站HP1000。空J线路实际x644.1/674.3、原K→F87，F91/power30、HP20→0，仍真普通state21受击及HP1000回站；两次都无KO且正常训练操作保留。
- 原空U/空J各307/296次实际原J/空动作画，真原J声音及空U84/87、空J原73/27、公共起落音。只补真实验收，不扩展生命状态模拟；复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_LOW=U 或 J node play/html5/tests/stock-training-fight.browser.mjs。

## 原真实背侧守势按普通伤害及镜向

- 同原现世Mode40冷入，真实鸣人在左向守势保持↓，一护K+D跨人→地面真实反向贴近，目标仍左向守；一护再K+触屏J原F91背侧交叠，不套正面1.5损血/6耐力门，实际HP970、(-2,+6)、耐100不变。真实回站、鸣人右向守，一护另一方向K+A跨人→真朝右原K+触屏U，真实背侧原斜弹HP920、(+5,+5)、耐100不变，活体飞落F1051、倒起/训练恢复。
- 原角色/飞弹等真实绘制328次，左向空J、右向空U均原图；实际起落/空J73、受击27、空U84/87。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_REAR=1 node play/html5/tests/stock-training-fight.browser.mjs，仅验真实背侧普通伤害入口及反向J，不把仍未验的墙边守势当成功。

## 原空J/U真实前守低耐破防

- 两次无参数冷入实际原现世Mode40。P2保持真实↓，P1实际S+J原守势先付90耐力（100→10），真实尾帧与恢复量后，经原键盘走位、自然K及J/U反复接触；不改耐力。空J实际四次命中：耐22→16→10→4前三次5%损血1.5/4gap/5hold，第四次原4<6破防、损血4.5、耐0、4gap/42hold。真#571轻防及原#679破防画226次、实际原PCM四组air73/14和末次6。
- 空U另独立原场同S+J付90，随后两次原自然K→U：第一次耐22.8→6.8、损血4/8gap/10hold，真实恢复至10.8但仍<16，第二次破防损血12、耐0、10gap/42hold。真#663重防及原#679实际画197次、实际PCM84/87/26两组及末次6。两路原普通破防受击后活体回站/训练HP1000恢复。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_AIR_BREAK=J 或 U node play/html5/tests/stock-training-fight.browser.mjs；依现有源行为补实际耗耐链，非直接低值注入；墙守势仍另验。


## 空中动作源核补记：独立鬼步及非默认按键模式的边界

- 原默认按键模式为1（decompiled/main/scripts/bleachvsnaruto_2.as L69、ConfigVO.as L34）；GameCtrl.as L324/L336据此设置FighterKeyCtrl.classicMode，jumpQuick在classicMode明确false。故目前真实默认K/二跳验证不冒充非默认按键模式0的quickJump。
- 原FighterMcCtrler.renderAirAction末尾还读ghostJump和ghostJumpDown（FighterKeyCtrl.as L199–207：W+L/S+L）。源startGhostStep要气≥60/耐力80原门，扣气60/耐80、转目标、12动画计数，禁受击/可穿越，原蓝残影；doGhostJump原move(0,-12)与damping(0,.1)且减jumpTimes，doGhostJumpDown原move(0,+15)且真实触底提前结束。原时钟EffectCtrl.ghostStep暂停普通世界但justRender和justRenderAnimate本体、黑底/地图隐藏；末尾恢复。W+L先经历原普通dash优先，不能简单替换普通L。
- 独立原音来自主SWF内嵌snd_ghost_jump，decompiled/main/scripts/snd_ghost_jump.as明示资源/_assets/2213_snd_ghost_jump.mp3。当前用户ZIP407条仅含effect.swf和原step1–3等；仓库全部历史未见本原声文件，effect.swf的另一个snd_ghost_step明确是走路循环的VO声音，不能替换主SWF原声。不引入假声/外部取源。目前全局鬼步原音画/完整动作未恢复，041不勾整票；原主SWF或用户提供的确切原嵌入素材到位后再恢复并验收。

## 剑场原墙边守势及先于防御的owner反冲

- 原 FighterMcCtrler.beHit 先按touchSide/BaseGameSprite owner/中心距<100写原第二速度，之后才分流doDefenseHit/doHurt。此前墙边已签F1018原守势空J误拒：真实剑场x2005.1与原右墙2037、实际K+触屏J后目标HP1000/耐100保持不变。现在原空J真实守势保留正常1.5损血/6耐力并同先前原副速度-2.8、阻尼.9；斜弹原Bullet没有该owner反冲，仅准入签名剑场确切墙x2037或左墙、静止、原暖F1018激活守势，仍拒瞬态/异常缓存。
- 无参实际原剑场→六载入/原wind BGM，双方真实走至右墙，鸣人真实左守，P1自然K+触屏J源实际轻守：原1.5/6、施术者实际逆移1.4。保留真实守势，再原走位/自然K+触屏U，真实稳定墙重守4/16、无owner反冲；守势释放、活体训练HP1000恢复。121原画，轻防原#571/重防原#663，实际音air73/14/84/87/26，无替代材质。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_SWORD_GUARD=1 node play/html5/tests/stock-training-fight.browser.mjs；18/18相关单测，原墙错位、带速度、冷图拒绝。

## 原走廊地图独立空战门与原飞倒素材分离

- 原走廊签名map，主地554、原村庄BGM。与之前地面U门分离：仍需已签原角色/独立空动作及完整原Naruto受击/飞倒+原地板FX，不能因为拥有同一个投射物/飞倒素材而默认授地面U。首实际扩图复现斜弹命中后渲染报 Missing authenticated Mode40 frame: naruto,ground-u-fly,1033（旧飞倒绘制仅随ground U动作启用）；现在原空U共享已签飞倒/落地画音，不改ground U准入和空瞬步门。
- 无参真实原选走廊，原六加载/原村庄BGM。地面按U 400ms真实无动作/无弹，后真实键盘相向靠近、自然K及可信触屏J→原F91真30 HP970、普通正6受击实际支付后回站恢复。真实K+D跨越、反向原走位、K+触屏U→原F2真80 HP920、(-5,+5)，原F1051实际落(556.6,554)、F1070倒起和训练恢复。142原画含反向原斜弹，实际PCM73/27/84/87/1/6/16/22。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=zoulang node play/html5/tests/stock-training-fight.browser.mjs；16/16相关单测。仅加入签名走廊原空J/U；该图未核的地面U、其他特殊图/空瞬步照旧拒绝。

## 原尸魂界通道主地空J/U

- 只增加独立验签原尸魂界通道地图（主地570、原山洞BGM，22050Hz立体声354816样本），使用上述独立空动作/真实飞倒素材门，不扩该图地面U或其他派生。无参实际冷入选原图、六加载；真实地面U 400ms继续拒绝无弹。原相向走近→K+触屏J原F91真30至HP970，普通正6受击恢复；再原K+D跨过真反向、自然K+触屏U独立F2真80至HP920、(-5,+5)，原F1051实际落(436.6,570)、F1070倒地及活体起身恢复1000。
- 实原画142次，反向原弹真实矩阵，实际源声音73/27/84/87/1/6/16/22。复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=shihunjietongdao node play/html5/tests/stock-training-fight.browser.mjs；16/16相关Node，其他地图/空瞬步/原鬼步继续分别核验。

## 原静灵庭主地空J/U（非所有台层）

- 仅增加原验签静灵庭地图的现有空动作门，主地570、原wind BGM字节签名与city区分，未扩大地面U。无参冷入六加载、真实地面U 400ms拒绝；实际走近→K+触屏J F91真30与正6向地面支付后恢复；实际K+D跨越、反向走位、自然K+触屏U F2真80/(-5,+5)，原F1051落(436.6,570)、倒起恢复。实际原画142次含反向斜弹、音73/27/84/87/1/6/16/22。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=jingyantin node play/html5/tests/stock-training-fight.browser.mjs；仍仅真实主地与自然K所及的上述路径，11个台层未逐一验收。

## 原温泉中央底层空J/U

- 只新增原签名温泉地图空动作门（原中央底层570，原water BGM为16000Hz立体声542592样本）。无参真实原选图六加载及原水声BGM；真实地面U 400ms继续拒绝、无弹。相向走近→自然K+触屏J F91真30/正6普通受击；真实跨越及反向走位→K+触屏U F2真80/(-5,+5)，原F1051落(436.6,570)、原倒起及HP1000恢复。实际原画142次、原PCM73/27/84/87/1/6/16/22。
- 复验 BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=wenquan node play/html5/tests/stock-training-fight.browser.mjs；16/16相关Node。只验中央底层，原十层台、高低边缘和其他动作仍分别核验。

## 原宇智波村空 J/U

- 无参数冷入 Mode40，从原版选图完成六项加载。中央主地面570；真实地面 U 拒绝；自然 K + 触屏 J 造成30普通受击；从另一侧自然 K + 触屏 U 造成80，倒地坐标[516.6, 570]，真实回站及训练HP1000恢复。实际原画142次，原 PCM 73/27/84/87/1/6/16/22。仅核验以上路径，不代替全图所有台层或其他招式。
- 复验：BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=yuzhibocun node play/html5/tests/stock-training-fight.browser.mjs。

## 原雾影村空 J/U

- 无参数冷入 Mode40，从原版选图完成六项加载。中央主地面569.5；真实地面 U 拒绝；自然 K + 触屏 J 造成30普通受击；从另一侧自然 K + 触屏 U 造成80，倒地坐标[796.6, 569.5]，真实回站及训练HP1000恢复。实际原画142次，原 PCM 73/27/84/87/1/6/16/22。仅核验以上路径，不代替全图所有台层或其他招式。
- 复验：BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=wuyingcun node play/html5/tests/stock-training-fight.browser.mjs。

## 原双殛空 J/U

- 无参数冷入 Mode40，从原版选图完成六项加载。中央主地面572；真实地面 U 拒绝；自然 K + 触屏 J 造成30普通受击；从另一侧自然 K + 触屏 U 造成80，倒地坐标[436.6, 572]，真实回站及训练HP1000恢复。实际原画149次，原 PCM 73/27/84/87/1/6/16/22。仅核验以上路径，不代替全图所有台层或其他招式。
- 复验：BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=shuangji node play/html5/tests/stock-training-fight.browser.mjs。

## 原瀑布空 J/U

- 无参数冷入 Mode40，从原版选图完成六项加载。双方原出生石台478.75/469.75，实际同步S+K下穿至主地571，再回站。真实地面 U 拒绝；自然 K + 触屏 J 造成30普通受击；从另一侧自然 K + 触屏 U 造成80，倒地坐标[429.85, 571]，真实回站及训练HP1000恢复。实际原画142次，原 PCM 73/27/84/87/1/6/16/22。仅核验以上路径，不代替全图所有台层或其他招式。
- 复验：BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=pubu node play/html5/tests/stock-training-fight.browser.mjs。

## 原楼顶空 J/U

- 无参数冷入 Mode40，从原版选图完成六项加载。两席从原出生平台115.5以真实S+K依次下穿203.55、287.5、384.5、489.5并在主地578站稳。真实地面 U 拒绝；自然 K + 触屏 J 造成30普通受击；从另一侧自然 K + 触屏 U 造成80，倒地坐标[436.6, 578]，真实回站及训练HP1000恢复。实际原画150次，原 PCM 73/27/84/87/1/6/16/22。仅核验以上路径，不代替全图所有台层或其他招式。
- 复验：BVN_DEFAULT_ENTRY=1 BVN_ICHIGO_FLAT_AIR=louding node play/html5/tests/stock-training-fight.browser.mjs。
