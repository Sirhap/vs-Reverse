# R-karin-X：漩涡·香磷：特殊机制与必杀

**要做什么：** 在真实对局里把漩涡·香磷这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-karin](111-r-karin.md)

**状态：** 已验证（2026-12-30；无参Mode40香磷P2对普通一护P1，原两投、三必杀与治疗、原取消权限、地瞬、守防破防、受击替身及合法O援助；113空中普通技/鬼步、普通模式KO、任意阵容及TEAM继续独立追踪）

## 验收

- [x] 先列该形态的原版条目，再逐招验证该形态实际拥有的必杀、投技、取消、变身或反制；验证资源门槛及起停状态；含实际音画及一个关键反例。
- [x] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 源条目与验收范围

用户提供的 `assets/fighter/karin.swf` SHA-256 `42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088`，原 F2/root `mc` 为 #425。原 XML `comic_type=1`、startFrame1。39个原FrameLabel 独立查验；本票原特殊标签：F530摔1、F550摔2、F578必杀、F668上必杀/F729上必杀2、F804超必杀/F884超必杀2、F22瞬步、F965防御/F972防御恢复，加原控制器共通替身与援助规则。无独立变身/反制形态或空中必杀标签；原控制器 `setWankai` 仅检查万解/万解W/万解S，F108虽调用 `setBishaAIR()`，默认「空中必杀」也必须先 `checkFrame` 成功，本形态不具备该标签。原跳砍F90、跳招F124和公共空中/鬼步属于113独立范围，不把无专属标签误作通用机制不适用。

以下实机范围为无参原首页→现世练习（Mode40）香磷P2/普通一护P1；独立签名组件、真实方向/可信触摸、加载门槛与Title退出，非任意阵容、普通模式KO、TEAM或整游戏完成。

| 原条目 | 实机及原机制证据 |
|---|---|
| F530–544摔1 | 原严格近距横J，F531 sh1真实0伤Type11及抓取停顿，F536 sh12独立50伤Type3，HP1000→950，源双PCM/抓取与重击画、加10气。 |
| F550–569摔2 | 原横U可信触摸，F551 sh2真实0伤Type11，F557 sh22独立150伤Type6，HP1000→850，真飞倒/原落地与PCM，加20气。远横J/U真普通砍/招空挥而非伪抓；缺件拒绝。 |
| F578地I | 100气，F580–622原独占切入世界冻结；F627原#230依实际目标X/Y+原−8.7锚点一次出生、不假跟踪；原碰撞#230/F3–5、bs 230伤 Type5真HP1000→770及飞倒，真实站地、移动/离层目标、屋顶及远端代表；原13248/31805/15866 PCM及实际画，F635 endAct/F653原idle。 |
| F668上WI/F729治疗 | 100气，F670–717原48唯一动画冻帧，F721 sbs 100伤 Type5真实HP1000→900；F736原HPMax×3%×10请求30。首次实际HP960→990，其余9次训练独立补血后封顶1000，非伪每轮扣血再恢复。F744原setAllAct；早J/S拒；F744实际J、触摸I、守防F965、底面S+K守而不落、右屋顶492.2真F64落回570；F761原归地，远W+I无sbs假碰撞。原切入/33979/17897/21376十次及原屏幕、#adfafd治疗闪光。 |
| F804超SI/F884第二段 | 300气，F806–863原58唯冻结、单关注3.5；F866原#309对目标X/施术者Y发射，真实cbs1 50伤确认且当前受击id匹配才F873跳F884。F897原#377检查，实际cbs2 50伤与末cbs 350伤，HP1000→950→900→550，两个实际子体、原#841和29952/38017/15866/16871/17897/32576 PCM。真实左屋顶493.2使第一段空而F873不跟进，无第二段/对应音；反向第一击存在但#377真F4 stop跨图仍沿速度±25，未伪第二接触。原攻击被其他真实受击替换时当前确认失效。 |
| 原F22地瞬 | 真20精力，F25 dash(3) raw30，原风尘#386/#18 17952PCM；F25–31三必杀、F22–23启动与F32制动清授权负例，F36归站。角色签名回执必须真实frame/phase一致。原实机三次F25→F578/F668/F804扣100/100/300，走动SI拒。修复普通idle精力重置反例：原F652能量60→伪100，修后F652 60→F1 62（原公共+2），守破起身36→38。 |
| 原F965防御/F972恢复 | 原前防F131 k1 40→2 chip、精力100→92、Type2源#571 /13824PCM；受击僵直拒S+J，F968恢复授权S+J F287/S+U F444/S+I F804；背打单次40真HP1000→960，守防释放。右屋顶S+K真实F64落回570。真实连续13次F131能量100→4→0破防，额外4伤HP1000→994、原#679与30回调冻结、原恢复，冷PCM缺件只在Karin加载作业失败。 |
| 共通O | comic_type1原renderHurtBreak（非必杀/破防伤、连续≤210、气≥100与精力≥50）走replaceSkill，不是Bleach爆气。真P1 F131伤后正向键盘/反向可信触摸O原raw250×.5=±125，Qi300→200、能量100→0、FZ不扣，61冻墙、30timer并非无敌（真实剩5/6回调再受J HP920），原#470/#467、8992PCM。真实低9.6气/20精力拒、PCM冷拒。原renderAssist只允许状态0/20：站/走/守O真实FZ100→0并Garra F7 50伤，Qi不扣；持O于F165时不提前召，至合法idle F1才召。原佐助晓袍替身与一角Bleach爆气/Guard O联合回归未坏。 |

气量门槛不靠测试注入：三次实际一护F131打断香磷F578切入前身，真气扣减300→203.2→106.4→9.6；在原生练习补气前，I/WI/SI三种物理按键均真实拒绝、气9.6不扣。三原必杀、投技、防御/替身的缺件用例均从无参首页冷进选角，于香磷P2相应签名包拒绝加载，不把旧缓存标为成功。

## 取消矩阵

原 #425 `frame25/frame196/frame226/frame257/frame368/frame465/frame744` 的权限只持续到相应 `dashStop/endAct`；治疗F744的 `setAllAct` 由后续F753 `loop` 只跳帧，不清既有授权，保留到动作切换。`FighterMcCtrler.setMoveAction` 另授I/WI而无SI；`setDefenseAction` 仅额外授S+J、S+U、SI和落层。按原签名许可直接消费，不把普通idle后新招冒认为取消：

| 来源与原窗口 | 真实相邻许可及反例 |
|---|---|
| 行走F10–18 | F10→I F578、F11→WI F668，均扣100；原走动SI拒（`dash-bisha`）。 |
| J2 F196–200 | F196→SI F804扣300；I/WI同窗口真实按键拒，气不扣。 |
| J3 F226–233 | F226→I F578、WI F668、SI F804，分别扣100/100/300；原回调直接相邻，含双方朝向。 |
| J4 F257–262 | F257→I F578、SI F804，扣100/300；WI同窗口真实按键拒，不扣气。 |
| WJ F368–374、SU F465–470 | 各只授I，F368/F465均直接F578扣100；WI/SI未授权代表拒。 |
| 地瞬F25–31、守防F968 | 原三必杀及下砍/下招/超的真取消见上表；前/后时窗、受击僵直、行走SI为代表反例。 |
| 治疗首次F744后（后续循环保留） | 实际F744→WI F668（气200→100），原练习独立回满后F752→SI F804（300→0）；此前原F744→J/I、守防/屋顶落层已单独证明。原 `setAllAct` 另外给普通移动、跳、地瞬、投及其它一般地面招式，仍使用既有规则；不声称每个普通组合皆有独立实机场景。O不是 `setAllAct` 中的新授权。 |

真实取消矩阵使用原首页练习、两位已实际选中角色、Map现世、物理按键和严格相邻源帧/目的帧与气差断言，负例必须看到源窗口内实际输入采样，禁止伪输入或状态注入。全部组结束后正常Pause→YES→Title，未出现外域请求或页面异常。普通非必杀派生源F171/J1瞬、J2→WJ、J3→WJ21/SU/U/瞬、J4→U、WJ→WU/跳、SU→WU已有实际 `grants` 证明。

## 复验入口

`make PYTHON=python3 test-character CHARACTER=karin CASE=<case>`（本票对应 `throws,missing-throw,neutral-bisha,neutral-low-qi,missing-neutral-bisha,upper-bisha,upper-grant-j,missing-upper-bisha,super-bisha,super-whiff,super-reverse,missing-super-bisha,defense,defense-rear,defense-roof,defense-break,missing-defense,dash-bisha,dash-bisha-energy,replacement,replacement-reverse,replacement-qi,replacement-energy,replacement-assist,replacement-held,missing-replacement,upper-defense-release`；另 `bisha-grants-chain-a,bisha-grants-chain-b,bisha-grants-direction,bisha-grants-heal,bisha-grants-walk,grants`）。所有运行素材源于用户原包和既有签名资源。
