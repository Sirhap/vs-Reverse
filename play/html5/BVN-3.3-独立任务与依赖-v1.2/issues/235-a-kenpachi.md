# A-kenpachi：更木·剑八：选择、召唤与结束

**要做什么：** 让更木·剑八通过正常援助选单在真实对局里按原版规则可用。

**阻塞任务：** [CAT-A](032-cat-a.md)

**状态：** 待做（清单草案；不把旧切片当整票完成）

## 验收

- [ ] 真实选择→加载→召唤→命中/失手或效果→结束；核对实际音画、位置和资源。
- [ ] 验证未准备/次数消耗、场景切换及残留清理，缺件不放行。

### 原专项进度（非整票）

上传包精确 `assets/fighter/fz/kenpachi.swf` SHA256
`485964d481a66b353fee4fe1dcec3aa0db766c6f0efc12e7e4e729a53fab99c0`，
原 104 帧、37 个图形注册点与 F22/F62/F68 PCM 原声，F16 bisha(false)→F55恢复，
F65 move(10,0)/damping(1,0)，F71–77 atm1 原 Type5/power100/hitx15/hurtType1/isBreakDef，
F81 endAct、F103 回收。普通命中是真实击飞；正防不是抓取，固定消耗90防御槽，
槽足1000→995，槽低于90为普通破防1000→985（非击飞）。
实际本地城市世界以键盘调用、走位失手与防御、暂停和低槽重入验证；严格签名缺件拒载。
按原 EffectCtrl comic_type=0，召唤/回收均使用死神传送 #336 与 snd_dash #20；
独立测试 `tests/original-stock-kenpachi-assist.browser.mjs`。

正常选单整票、正式街机关卡、死亡/空中和不同本体交互仍未验收。
