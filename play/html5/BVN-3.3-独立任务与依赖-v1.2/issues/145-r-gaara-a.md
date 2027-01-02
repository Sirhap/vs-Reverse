# R-gaara-A：我爱罗：空中动作与落地续接

**要做什么：** 在真实对局里把我爱罗这一组原版行为做全，不用其他形态或角色动作替代。

**阻塞任务：** [R-gaara](143-r-gaara.md)

**状态：** 认领中（P1；普通K原实机已验证，优先接续原落地J，其他派生待验）

**认领方：** 原 Dot 原生（2027-01-02 15:24 UTC+08:00；官方 Codex Cloud 独立执行 P0-08a；本执行方仅认领本票）。

## 验收

- [ ] 先列该形态的原版条目，再逐招验证 起跳、空中可用与禁止的动作、落地恢复；核对帧与身体区域；含实际音画及一个关键反例。
- [ ] 过大则按单招再拆；原版没有的动作以出处标不适用，不能以缺代码代替不适用。

- 原 #500 默认 Mode40 P2 真实模拟触控 K，原起跳 F45/50、F55、F66–69 落地回站；原子片 #42（F50/55保留）及 #47（F60落姿）由独立签名源/35项相关单测验证，单跳高116.25、实际横移。未计空中攻击、二跳、空中瞬步或落地派生。

### 2027-01-02：分片一，普通我爱罗落地接 J（原签 #500）
- 143依赖已实际验收。原 `gaara.swf` 外F2/#500 SHA135efe01…133c1，原 `FighterMcCtrler.touchFloor` 1169–1197 一次30Hz回调延迟授攻击，`FighterKeyCtrl.attack` 禁W/S/K却允许水平J。原 F65落地、66仍冷、67–69可接砍1，70回站；只从原签 movement WeakSet 的真实 landing grant、精确 actor id/shape/frame/facing/x/y、grounded和当前cachedBodyFrame接入口。复用原 #500 `stock-gaara-first-j` F126子2砂层，F128–129 k1 raw30 Type2 hitx1 hity0 hurtTime300、F128 #58 8064@44100mono，F140结束表现并原F141 callback返站。只改与当前候选席P2 #500有关的两个入口，不修改Kenshin或其他角色、公共引擎。原普通站走J、原输入优先级及非真实落地授权保持。
- 原源测试 RED0/2（合法F67原续接null）；GREEN2/2：源实际轨迹两面F65/66拒、F67–69各自允许、F70站立；错形态/复制move/错位/错帧/禁用/空中/原禁W/S/K拒、原水平J合法。实际 browser 初次远距 F67→F126/F128有画音而无命中，夹具误要求同轮一定可见F65（原引擎60Hz/30Hz相位有时首可见F66），修正为F65或F66真实首个冷帧；源仍分别验两帧，不以观测差异改生产逻辑。
- 正式默认 Mode40，一护P1/普通我爱罗P2原选槽26、原辅助及场景，真实键盘和 CDP 模拟触控。实际复验 EXIT0 五路径：far T380 F67→T381 F126→T384 F128→F140/F1、0命中、#58原声1；early T473 F66真实短J 0招/0伤/0声；veto T545–549 F67–69真实W+J 0招/0伤/0声；向左 T650 F68→651 F126→654 F128，真源 k1 1000→970、交叠宽19.942186737、水平受击−1；向右模拟触控 T882 F69→883 F126→886 F128，1000→970、相同交叠宽、水平+1；两近距均实际画砂层原图集(90×663)镜像，原#58逐PCM样本一致 8064@44100mono一次、共享Type2 16128@22050mono一次，所有五次均原F1且双方真实站回、训练HP自动复原；随后真实普通J与一护真实回击、头像及实际返回标题成功，无未报告网络/脚本错误。日志 SHA256 `2a271cfe7f225f07d67daa903233a239bed2f0c927620437a79f80d79ee11130`。原Node相邻62/62（源代理日志 SHA256 `5ffefb0eda05a41e13944430b987691d0a19231e819a18ebceaa0dc2eebf9666`）；根实际针对5/5（日志 SHA256 `f16dd7684d950a1b7f08f44e596912b83e074a4c525745f7bae44fa469845fed`）、独立源码审查与新源测试2/2通过，无其他角色改动。源净patch SHA256 `04479c63c3a870391571940885240691de65587d1929b307bf1ab5b185b0219f`；复验 `BVN_ROOFTOP_FIGHTER=gaara BVN_GAARA_LANDING_J=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs`（已签本地真实CHROMIUM_PATH/BVN_PREVIEW_URL）。
- 原形态剩余边界：原普通K、二跳公共条件（一次剩余jumpTimes，第三次拒，真实二跳待验）；原 F25空瞬头/ F26 effect.dash/ F28 dash(3)/F35 stop/F40结束，McCtrler1390–1406需剩余跳数、耐30并清余跳数；原独立候选dash pack已签，真实空瞬待验。原 #500 空J F80、F82 move(0,-2)/damping(0,.2)并#58，depth25 #5 tkatm F84–85（矩阵[69228,0,0,91344,255,-625]）、F86 remove/F87只授U/F91回落，raw40 Type2 hity3 400ms；空U F96、move(0,-2)/damp.05、F97气+5、F98 #77、F99 #80、depth25 #5 tzatm F100–102（矩阵[76980,0,0,277156,59,-835]）、F103 remove/F105 endAct/F113回落，raw100 Type5 hity6 hurtType1。空气J/U完整原动作/碰撞/媒体尚待从用户授权原文件独立登记及实机，禁止用其他角色替代。原 Timeline_1.as #500无空中必杀或跳招2对应 label，原 checkFrame 拒绝，需正式负例。**整票仍认领中，两验收项不提前勾，后续先实际二跳/第三次拒。**
- 合并最新 master 5fbb2b58（他方08a小樱招2发布）时保留其全新签素材/源码与同票证据；最终离线清单4388项/3174原资产逐SHA/长度零差、与最新master所有资产行完全一致，release `330cb190c1d0720f87cc895298c3ee6cbcd07cadadfdecf620d27ad0debd0f83`。此前浏览器本片使用已签4969973对应runtime，合并后的Gaara生产/夹具字节不变，不冒称重跑其他角色/关卡。

### 2027-01-02：分片二，普通 #500 原生二段跳及第三次拒绝
- 原 `FighterMcCtrler` 1455–1482 分地面/空气 jump，原 public K shared grant 依据 #500 Timeline_1.as F45/F50/F55 原作用：F50 launch，F55 第五个原30Hz回调再授一次，原 jumpTimes初始2、首跳扣1、第二耗0；按原位移Y-15，回落后 F65–69 落地/原F70站立恢复2。`FighterEffectCtrl` 158–170→`EffectCtrl`794–806→`EffectModel`43–48：地面 `XG_jump` #181、空中 `XG_jump_air` #172 ADD共用原 `snd_jump` #7，落地 `XG_luodi` #196/原 #17。用户授权 `assets/effect.swf` SHA4aadb18a…2cc 确认 SymbolClass上述原签名资源；复用既有 shared真实pack，未新增素材或其他角色行为。
- 只将已签普通Gaara Mode40 P2 roleAirJump admission加入既有候选分支，错形态/Mode22/禁输入不开放；同角色预览强制已签 shared air Jump FX、按原座位和真实 move.evidence事件一次播放，原 J/触地许可原样持续。源用真正签角色入口、现原资源mock仅解码、双面真实运动时钟 RED0/2→GREEN2/2：首 T4 F50/-15/余1/y570、T24 F55，T34原五回调再授、T36第二F50/-15/余0/y454.65、T66第三K被源采样不启动，T122 原F1/y570。早K/同时J/错symbol/Mode22/禁用拒。相关64/64，独立 reviewer 复查源码及2/2。初次真实 early fixture 观测读取上次旧row，实际地跳和音画正确；只修夹具记录真实新释放和新按键行，不改生产。
- 真正默认 Mode40（原槽26/#500、一护P1、原辅助及场景），键盘/触控三路径实测 EXIT0；首次 b76c46f 版本及合并其他AI最新 e6c2341 后再验均通过。最终合并实测：early T336 F50首跳，T337实际释放→T338过早重新K，仅一次launch，T394落地、T402原F1；held-key T406首跳、T438第二F50 y454.65/vecY−15/余0（first F55后12 world含原五callback及第二launch），保持K超过再次可能时刻仍不启动第三跳，T516落地并实际接原 F67–69 J1 F126/F128 W/S无误，原F1回站；held-touch T552→584第二F50余0，第三拒，T662真实落地、T670 F1/y570。真实持两跳各原 #7 PCM8064@11025mono精确两次/#17 3990@22050mono一次，原#181/#172 ADD/#196图；held-key落地J原 #58 8064@44100mono一次，原砂层图；early只地跳/落地无空图声；全部无额外接触、血量不变，随后真实普通双方J命中及头像/标题真正退出。最终合并后日志 SHA256 `556e63d61caa84afb7d0cf986d8457055340e3d6f6f89db089eb6c73cababd34`，首次完整日志 SHA256 `e4e75bafbef7b17537e66f4ffa4a8c2e7bd22a318ca904f6e8061650dcf28fec`，真实音画及原输入边界不是只看组件。
- 后续并发最新 peer Kenshin air 和 Konan J2已正常发布，合并只精确应用Gaara hunks并保留同文件其余内容；最新源回归7/7 日志 SHA256 `8796e0514328c3683ad251a9f8bd3c39c73d9eb4a9fc4b24eb82f0b4582172de`、先前邻测64/64 SHA256 `65a3d9835ad1e72e7b6cd0f600a686f21da4ae162acbe8a6145119ee1239f619`。净源patch SHA256 `6c3286b8c61c6d48ccb2f08d79e1ce70df8089d8f99e62fe327cc3930cae0b00`。最终库存4398项/3182原资产行和最新master一致，release `c22638202a2aa47cba91b1d8ac339cbd7ff76470d8f5ab8f26de261f54657216`。复验 `BVN_ROOFTOP_FIGHTER=gaara BVN_GAARA_SECOND_JUMP=1 node play/html5/tests/stock-default-rooftop-rival-training.browser.mjs`；`node --test play/html5/tests/stock-gaara-second-jump.test.mjs`。仍未验我爱罗空瞬、空J、空U及旧原招式全部边界；本票继续认领，不勾整票。下一片优先已有签 `candidate-dash/gaara` 原空瞬 F25–39 / F26原#365/#18一次 / F28 vx24 / F35 brake / F40退回空落，需原余跳数、耐力30和过载边界，不增加地面瞬步或其他角色。
