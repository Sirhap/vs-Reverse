# R-karin-A：漩涡·香磷：空中动作与落地续接

**要做什么：** 在真实对局里把漩涡·香磷这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-karin](111-r-karin.md)

**状态：** 进行中（原 #425 签名空J/U及F108实际派生、真二段跳、延迟落地J、屋顶下降与原空瞬已实机验证；整票受击/公共鬼步仍待逐项）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## 原版条目与已验范围

用户原包 assets/fighter/karin.swf SHA256 42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088，F2/#425；原另有F49起跳、F54跳、F59跳中、F64落、F69落地、F74 idle回调、F90跳砍、F124跳招。F108原 setSkillAIR() 及 setBishaAIR()；后者必须先 checkFrame("空中必杀")，原39个标签中无该标签，不能用地I或其它形态凑齐。FighterMcCtrler.setAirAllAct 仍有共通 setDash、AirMove及鬼步通道，不能因无专属标签否认这些公共动作。

源片从同一个用户原SWF重新导出，签名 stock-karin-air/manifest.json SHA256 1e1d65dba1d082f07678dbb1fdee2d4d01b6c4d8b3c02b7fcb59bad05a7cc01e，原51帧、真实四组攻击矩形、原#68投射物与8064/9744/8261 PCM。旧地面/Bisha源pin逐项保持；独立双向组件真画/真PCM、错误签名/超次/空必杀/暂停、空矩形拒绝均验证。

无参原首页真实训练Mode40 P2香磷对P1普通一护，现世，物理输入与原加载/画布/音声：

- 跳砍F90原 move(7,-1)、damping(.3,.05)；实机普通下降F59 Y552.75→F90，F92/96/100/104四次独立原tk 20 Type2，P1 HP1000→980→960→940→920，四次8064原招音、四次16128接触音、57原空演员画；较高下降Y510.75原实际空挥，不假伤。F114原idle先回落F64，哪怕物理已到底Y570也不伪F1，下一回调F69再F70–73，F74才归站。原 doAction 清旧跳权、原空攻击次数耗用。
- 跳招F124原 (0,-4)、F130原反向 (−10,-10) 两轴1衰减，F132原发 #68 fire(tzatm,{x:12,y:12,hold:3,hits:3})。原实际Y481.05进入空U，F132独立子体X493.35/Y393.5、raw(−12,12)、180回调/三次；真实目标碰撞120 Type6/hurtType1/hity5，HP1000→880，原气增12但300封顶；源 isTouchBottomFloor 真Y>570另消耗两次至0、F4原hit、移除，不伪三次伤害。受方真实F790飞/795落、后序恢复，原9744/8261招音及实际Type6与落地PCM、82身体/56子体画。原Bullet规则碰到贴侧目标以源速度对半，组件镜向独立核验；不是所有任意墙/双弹互动都已实机验。
- F108真J→U：先在高空真实按I并采样但拒绝、气不扣；提早U不切，实际tick114 F108授权→tick115 F124（无中间idle），后原F132子体120伤1000→880，原J四声、U两声、120身体/56子体画及完整归站。各成功场正常Pause→Title。真实远U空挥，原#68仅三次碰底收尾，hitsLeft 2→1→0，P1保持1000，无假接触音（只9744/8261原招音）；较高J空挥同样HP1000。冷缺原sound-58.wav一次实际拦截，P1已完成1、香磷P2签名加载失败、未入战。

复验：make PYTHON=python3 test-character CHARACTER=karin CASE=air-clock,air-live-j,air-live-u,air-live-cancel,air-live-j-whiff,air-live-u-whiff,missing-air。

## 已实现原二段跳、延迟落地J与站位落层

- 原香磷速度10、跳力15、跳权2，共用原FighterMcCtrler的跳权计数及延迟授权。真实普通F54 raw−15、剩1；F59 Y453.75实际二段授权→下一F54 y454.65 raw−15、剩0；二段顶部Y338.7，F59实际第三K采样拒，未重置跳权。落地才恢复2。
- 原touchFloor() 的“落地” callback delay1，不提前给砍1：实际普通二跳落F70 tick130，tick131物理J采样仍留原F70；tick132 F71授权→相邻tick133 F165原地J，原8064 PCM、142运动/28原J画，正常回题。空J完整后另场实际F64 Y553.8已耗掉跳权，K采样不重跳、试U无新空招；落F70早J拒，F71 tick102→F165 tick103。签名延迟回执独立组件双朝向真F71–73，早F70、复制回执、伪F69和W+J拒（普通跳同一动画回调首次显示F70）。
- 原普通站立S+K同回调先doDefense再jumpDown：真实底面Y570只F966守而不落；实际右屋顶Y492.2（非伪定位）从原站F1同回调F64 drop Y493.2/vecY5、跳权0，回Y570后F70早J真实拒、F71 tick136→F165 tick137直接J。修的是香磷原站立入口，公共守防与此前治疗F744授予保持，未虚扩其它角色。

新增复验 case: landing-double,landing-air-end,landing-roof。三场均无参原首页Mode40、真实选角/键盘、Canvas/原声音、恢复并退标题。

## 已实现原空中瞬步（独立于地瞬20精力）

原 FighterMcCtrler.doDashAir 需现存跳权并 useEnergy(30)，耗掉剩余跳权，原 #425 仍F22 瞬步、F25 dash(3)、F32 dashStop/move(0,0)、F36 idle/fall。FighterEffectCtrl.dash 判空态选 EffectModel dash_air 原 XG_rush_air/#365（stock-air-dash-fx manifest c815bb116a5655e17f5c54459d998d83275e65afc566d248c024cf1e766b9b7d），不是地#386；同原SFX18。空中F25的地必杀标签授权不越过原空中/动作状态门槛。

- 实际双向正常先一跳剩1，空L F22跳权→0、体力100→70、冷却24；F25 raw ±30、同高Y492、cross真、不可受击、无重力、冷却21；F32原速度0、cross关、可受击、冷却14，实移±210；F36原F64 fall、重力恢复、冷却10。原空#365各44实际Canvas、15原演员、地尘0、原17952 PCM各一次；同回调只计一次精力时钟。
- 实际F25空I时输入采样真，无地必杀、气300不扣；F36后真实重复L仍跳0且拒，不伪新瞬。原空瞬不花空攻击次数：随后原J真入，四次8064原声，完整落地归站。
- 低精力实际四地瞬20/次100→20，第一次空L依源hasEnergy(cost,true)允许一次透支20→0且过载，原F25–36轨迹完整。下一真起跳剩1、体力3仍过载，物理L被采样但拒，不伪扣精力或给新瞬。三场无参练习真实退出标题；原跳权WeakSet组件另拒复制和二跳用尽的回执；仅真实香磷P2加载作业拦原 stock-air-dash-fx/air.png 一次，P1完成1、P2签名拒绝，未入战，无替代尘。

新增复验：air-dash-left,air-dash-right,air-dash-low,missing-air-dash。

## 尚未闭票

本次只交实际原空J/U与派生消费，未声称整套空中机制或其它模式。下一片补原空中受击/飞倒恢复边界；共通鬼步上/下原声音 2213_snd_ghost_jump.mp3 尚缺用户原ZIP中的主SWF嵌入源，不能用合成或替代音虚验。原113仍保持独立待完成。
