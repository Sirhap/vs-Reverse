# R-neji-A：日向·宁次：空中动作与落地续接

**要做什么：** 在真实对局里把日向·宁次这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-neji](147-r-neji.md)

**状态：** 认领中（P1；普通 #539 的原空中动作与落地续接，先审原证和旧断点）

**认领方：** 原 Dot 原生（2027-01-02 17:05 UTC+08:00，依赖147已验；P0-08a独立执行方仍认领，08b/09a待依赖）。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

### 2027-01-02：分片一，普通宁次原落地接J（#539）
- 147仅验证真实入场，不计本片。保留原先未完成交接zip SHA256 `d6b332a3e4e10bf4101e15a9fd34680abe992d14635cd38875ab9cbc534dfc52` 内净WIP patch SHA256 `228beb4082421a51084b5c4a7ec9d2bb5f54a5a816540edebd83c49e92944a5c`，此次基于最新dc74532对应runtime选择净生产/测试差异，重建离线索引、不覆盖他人内容。原 neji.swf 外F2/#539 SHA256 `50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9`；原签 stock-neji-motion `ea34890f1e513b47032dff2b14de55e0966e1b07949253bdffbcd2304b11758b`、stock-neji-j1 `ddb758e441e2b9ed1f145075520ba65aeeab14cd4326b286fa3bfde2d4a4e401`、stock-neji-reactions `e8ff2b799f5ff7735d181040b3004921db68702e97c92b76b0eb4f7e4ef1fe54` 均核实。原FighterMcCtrler.touchFloor 延一动画回调授 setAttack，FighterKeyCtrl.attack 禁W/S/K、方向横J合法。原F65/66拒、F67–69许可、F70站立；原J1 F122, F123 movePercent1/damp.2, F124/125原矩阵 k1 raw20 Type2 ±2,0/hurt300，F124同帧#60 3304@22050/#61 8064@44100，F128下一招、F133 endAct、F137回站。真实本人 move 私有弱集凭据及位置/帧/朝向匹配才进入原J1，保留其固有时钟；Mode40 P2 only。
- 最新重跑RED0/2 SHA256 `39eb636df51481fcef495419c6e91bc5f9ceef728cf986f8d6481a5b3d1981de`，GREEN 29/29 含原本J1/公共跳、方向及跨形态伪证等反例 SHA256 `e341c63004ebcbf1a6724e57760b14712c548ad79ce02d5b1d8596a75e23d032`。库存4437项/3214签资产全部逐行不变，release `7e0b779986b0c5d0f81cd8eaf0052608c8d8196c4db3f3b6687f1abf68becd52`，没有增加原资源。
- 首次实际默认Mode40 6原加载/Ichigo+Kon、宁次+我爱罗、现世真实菜单与操作，早按和上+J拒、远J空挥原双声一次，近左键盘F67→F122/F124真一击20，近右触控F69→F122/F124真一击20，两向1000→980，各原交叠19.942186737×18.758419140，真实原actor画和F124双声同采样开始时刻21376/24352。双方都从真授权直接进入；无错误和外网。实际 EXIT0 日志 SHA256 `dd52b75849f05d6c3f5ff0795f74267e7fd77391ed11fbc6063525fc0ff64776`。这一轮是浏览器结束非真实回title；已补测试用原退出确认（不修改生产路径）。
- 最终同一生产路径真实浏览器双声、两向命中、空挥/早按及方向否决再次通过，原宁次头像/画布、真实暂停→返回标题弹窗确认、退出后战斗不再计时均通过，完整 EXIT0 SHA256 `afd6aaf05f65fed11c28b9d34c39b4fe21fd6c1ed3c7f1be54cc109541e7b218`。复验 `BVN_NEJI_LANDING_J=1 node play/html5/tests/stock-default-neji-training.browser.mjs`；`node --test play/html5/tests/{stock-neji-landing-j,stock-neji-first-j,jump-preview-state,stock-jump}.test.mjs`。未验本角色原二跳、空瞬、空J/U与F85派生等，按签原证下一片；此处不勾整149。
- 独立原证/代码审查通过31/31，指出motion计数不能替代J1具体图集，音长不能当精确PCM；故补实际测试独立按原登记#60/#61的WAV在同一Chromium解码，逐Float32 PCM字节校验和匹配实际播放缓冲。直接从WAV整型量化比较曾不符（Chromium解码浮点转换），本次不改生产/素材，以独立同引擎解码比较；真实两个缓冲均精确匹配（3304@22050 mono `eb8fc1b` /8064@44100 mono `8eb0ca65`），真实同帧播放。真实J1 52×224原图远、左、右均实际绘制，两个否决0图/0声；完整真实标题返回且原头像通过，最终实际EXIT0 SHA256 `b09fc3759ae6f834882b67389cd7da1d3627e2d42b478d6145ce723f71b6fa65`。不将初轮motion计数误当原J图。

- 并发最新peer 37bb38c（Konan训练下U）保留全部其代码和原签4件，原Neji专用production/test不变、共享lane保留两方hunks。最新Node31/31 SHA256 `e01d61e0dd528503c05f4e4aa8cb23ac3adcaa89fdfdb50207b58506501a0973`，库存4442项/3218原资产逐行与父一致，release `c8f3326ecd56d32008e7c35e9d987f0689bb86b9b63ecf6363ac1bcd45bf207e`；实际实机为此前等效dc74532，不冒称最新Konan peer另跑实机。

- 发布前再合入peer dcca534（Kenshin训练上J），原Neji独立签与变更不动，共享lane仅三方无冲突合并。最新相关31/31 SHA256 `b5b66f4cee931d562c6269bd1b23c265ee22a8619d03e1352b0353466da4a0f1`，全部原资产行和父相同，库存release `b64bd3a2ea5adfead5b016ce4045c0c361d737e6180fc4f304a6c153b10bc91c`，仍只将dc74532等效真实运行作为实机证据。
