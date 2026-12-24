# A-yin：市丸·银：选择、召唤与结束

**要做什么：** 让市丸·银通过正常援助选单在真实对局里按原版规则可用。

**阻塞任务：** [CAT-A](032-cat-a.md)

**状态：** 待做（清单草案；不把旧切片当整票完成）

## 验收

- [ ] 真实选择→加载→召唤→命中/失手或效果→结束；核对实际音画、位置和资源。
- [ ] 验证未准备/次数消耗、场景切换及残留清理，缺件不放行。

### 上传原源与真实独立专项（非整票）

- assets/fighter/fz/yin.swf 48,051 bytes，SHA256 1d2ad2d25208966ebf63a42bc9dd10bfe5fde1d6ad682a2e22322a7596b06e5c。原70帧、15图形，真实子电影#9、#31，F43–54原PlaceObject3 blendMode8刀光、F46–48原判定。
- F13→40原奥义暂停，F43 0xffffff .3 add 与 0x1050c0 .16 darken（原ShineEffectView），F55 endAct，F69退场；召回原死神#336/声音20，F20/43原PCM 6988/16491。原Type5 power150/hitx10/hurtType1/isBreakDef=true。
- Chromium真实城市真人O，F46 HP1000→850、真实普通击飞完整反应回1；高槽ArrowDown真实1000→992.5、能量100→10、原重防；严格源几何组件90/89.999阈值分别7.5/22.5 chip，普通破防hold42（非击飞）；兼容剑八原专项逐字一致。真人走位实测全失手HP1000及F69清理。9个原图/音缺件拒载、伪造和重复收据拒。测试 tests/original-stock-yin-assist.browser.mjs。

正常选单、正式街机最终关、空中/死亡及不同本体仍未验。
