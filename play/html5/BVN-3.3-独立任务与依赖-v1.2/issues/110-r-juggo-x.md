# R-juggo-X：天秤·重吾：特殊机制与必杀

**要做什么：** 在真实对局里把天秤·重吾这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-juggo](107-r-juggo.md)

**状态：** 进行中（原摔1/摔2素材已核；对局消费另验）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 该形态实际拥有的必杀、投技、取消、变身或反制；验证资源门槛及起停状态；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。


### 原普通摔1/摔2素材签名

- 普通外 F2/#505（原 juggo.swf bdbffffe…fd327，XML startFrame=1），非其他形态、非方向砍技的抓取 checker。原摔1 F495–507，F496/497 sh1atm，F501/502 sh12atm；F496 addQi10，F500 movePercent(1,0)/dampingPercent(.2,0)，F508 idle。原摔2 F521–539，F522/523 sh2atm，F528/529 sh22atm，F522 addQi20，F540 idle。摔2 F528–535 的八帧附加图层保存原仿射，其他帧没有附图。
- 两种标记 #5/#140 都映射矩阵单位原 #4 [0,1319,0,810] twips，32帧身体均 [22003,0,0,90467,-226,-658]。sh1/sh2 均 Type11、power0、破防；sh12 50/Type3/5/0/hurtTime1000，sh22 160/Type3/15/0/hurtType1。不把有攻击框自动视为多次命中。
- 原 F500 同一帧两次 StartSound #66 与 #67，F526 #66、F528 #172；SOUNDINFO 均 00，原PCM三段 5787/4130/6345 样本 @11025 单声道，逐个比对签名已有角色音效，未新添音频。原F500同时播放的两轨由源浏览器实际混合逐样本核对。
- 源工件 assets/stock-juggo-throws/，加载接口 loadOriginalJuggoThrows()/isOriginalJuggoThrows(pack)，cueIds(frame) 给原声音符号数组，sound(symbol) 给原PCM。source-throws 64次真实双向Canvas、8个附图、8有框帧及5项冷缺拒绝全部通过。尚未在真实Mode40消费这些摔技，本片不勾验收。
