# R-temari-G：手鞠：地面招式与地面派生

**要做什么：** 在真实对局里把手鞠这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-temari](139-r-temari.md)

**状态：** 部分（已验普通手鞠砍2/砍3原源；尚未接入实战链，不把入场计为招式验收）

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 正面/反向、方向键、接续和命中/空挥；核对伤害、气与体力；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

## #505 普通手鞠原地面条目及连砍源包

用户 ZIP 的 fighter/temari.swf（SHA-256 bdc18e6e522835aae97bd7e226caa76bf46d1dcac8b4460803e61fa976c9d5a5），fighter.xml 的原 temari 普通席 startFrame=1，对应外 F2/#505、1215 原帧。援助 fighter/fz/temari.swf 的 SHA 846c9f3441c5f4902b1fd90f0fa7ff5abe95a8bd6d5f9add58a5aa6d188dba59 非同一原件；#505 也不是重吾档案的授权。普通地招原标签 砍1 F178、砍2 F205、砍3 F238、砍技2 F279、砍技1 F328、招1 F389、招2 F428、招3 F494；摔1/2 和必杀分列 142。

F184 授砍2、F191 endAct、F199 回站。砍2 从 F205，F207 movePercent(1,0)/dampingPercent(.1,0)，F208 #59；F209/210 原 k2atm，Type2/50、hitx5/hity0、hurtTime500、hurtType0。F214 授超必杀、招2、砍3、招1、必杀、砍技1；F221 endAct、F229 回站。砍3 F238，F240 #113，F242 movePercent(1.5,0)/dampingPercent(.15,0)，F243 #59，F245–247 k3atm（Type3/80、hitx7/hity−8、hurtTime600、hurtType0），F252 授上必杀、招3、瞬步、跳；F259 endAct、F264 回站。此处只审计授予点，不宣称这些派生已实现。

原源包覆盖 F205–228、238–263；50 帧、13个原叶，统一 bdmn，五帧攻击框来自原 #4（#3 的形状 1319×810 twips）。双朝向 100 次真实 Chromium 绘制，每帧735–1112个非透明像素。#59 对两处原 cue 均复用 J1 已发布 WAV，44100Hz mono 8064 样本、逐样本一致；#113 原 seek1661，11025Hz mono 2548 样本。三 cue 离线音频实渲均非静音。缺 manifest、原图、任一所需声音都拒；同号重吾源与复制对象不能授权。源导出器改动后对应原 J1 的 manifest/图/音重新导出逐字节相同。

复验 make test-character CHARACTER=temari CASE=source-chain。此片不验实战连砍、命中、气或体力。
