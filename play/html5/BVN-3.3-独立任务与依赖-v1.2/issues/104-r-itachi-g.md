# R-itachi-G：宇智波·鼬：地面招式与地面派生

**要做什么：** 在真实对局里把宇智波·鼬这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-itachi](103-r-itachi.md)

**状态：** 部分：独立原地J1源时序、几何、声音已验；正式实战、J2后续和其余地面招式待做。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 正面/反向、方向键、接续和命中/空挥；核对伤害、气与体力；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。


独立测试 `stock-itachi-first-j.test.mjs` 与 `original-stock-itachi.browser.mjs` 核对 F136→139发动 7/阻尼4→140音→144接续门→148结束动作→152站立。J1 Type1 30、hitx1、hity0、hurt300；真碰撞边境 0.125/0.001px。F155仅J2接续入口，不能算第二击已恢复。

## 原 #566 J2/J3/J4独立签名源（未宣称实战）

用户 ZIP `fighter/itachi.swf` SHA `c172af9baefd97a3b98f8f84c0a786618cec0a369f6de79e89053f8a5264d49f` 外层F2/#566。原 `卡卡西_1`（对应#566）与raw FrameLabel/PlaceObject/StartSound逐帧对照：J2 F155–170（F157 movePercent1.5/damp.1，F159/160 k2atm，F161接续，F168 endAct→171 idle）；J3 F175–196（F178 movePercent1/damp.1，F181–183 k3atm，F185接续，F192 endAct→197 idle）；J4 F203–233（F211/212 k4atm、F217上必杀/招3与跳许可、F225 endAct→234 idle）。原k2/k3同marker (48412,0,0,62252,-157,-545)，k4 (52305,0,0,110960,526,-1013)，原body全69帧相同，禁止借用J1框。F206/F221原前景50% RGB+第二独立层，其余原层数保留。

独立原chain manifest `baa49d7b0159afa530c3df9c291dab3705a0768a74d273db51126c6dc1ec0771` 实Chrome 69帧、83实际层绘（76,568可见像素）、逐marker双向矩阵、5次原PCM（F157 #88 8064@44100；F180 #110 5472、F181/209 #113 4130、F206 #128 7200，均11025 mono）。五个独立冷阻断（atlas、四音）均拒绝签名pack；原J1不能冒用chain，销毁后不出图/框。`tests/original-stock-itachi-chain.browser.mjs` 真exit0；本片仅原源/渲染解码，不宣称J2–J4已进入默认实战或命中，下一片接原真实输入与动作引擎。

原连砍签名时钟独立真实组件：F144→155、F161→175、F185→203；先发生当世界tick旧向量位移，再按原 `doAction` 清速度，F139 raw±7/阻尼4、F157 ±15/1、F178 ±10/1；F225 actionState40→234/站立F1。F139/140 k1(30/Type1/1,0/300)、F159/160 k2(40/Type2/3,0/400)、F181–183 k3(80/Type3/3,0/400)、F211/212 k4(100/Type6/−1,−7/500)，均hurtType0不破防。组件两向起x300→305/295→354.5/245.5→382/218；六原音帧140/157/180/181/206/209；过早/方向错误/冻结不接续，错签J1 pack及伪造续招拒绝。旧无chain签名只保留不可继续的F155 handoff。`stock-itachi-chain-clock.browser.mjs` 真exit0、旧J1 Node2/2；仍未接真实默认实战，不能关闭104。
