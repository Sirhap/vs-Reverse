# R-rukia_shijie：朽木·露琪亚 始解：正常选人并可实战

**要做什么：** 让朽木·露琪亚 始解从真实选单、加载进入一个可操控的原版对局。

**阻塞任务：** [CAT-F](031-cat-f.md)

**状态：** 已验证（2026-12-24；独立原始解外F3/#952，从正常 Mode40 练习P1原选人入场，只计入场）

## 验收

- [x] 核对合法席位、原版头像/形态、站立移动跳跃与普攻，并完成一次真实交互和退出。
- [x] 键盘及至少一种真实模拟触控核对；缺素材则不能放行。只计入场，不计招式齐全。

## 正式练习独立始解入场

- 原上传包 assets/config/fighter.xml 独立 ID `rukia_shijie`、comic_type0、file=rukia.swf/startFrame=2。原 FighterMain.initlize 的 `data.startFrame+1` 对应外F3、原内嵌#952（1174帧、速度9/跳15/重量2/防御0）；并非义骸外F2/#499，也不是把原训练中的义骸临时变身身份当已选始解。原 select.xml 第5格/slot4，原tile/panel分别 rukia_sj.png 和 rukia_sj_b.png。原 FighterCtrler.initMc 非万解分支直接idle，且 Mode40 TrainingCtrler 不执行开场；故直接入真实原F1，不制造F1077变身、旧F1097交接或F1035变身开场。
- 新签原102×64始解战斗头像 rukia_sj_m.png（2691字节，SHA f808f37738c14b4a6ca537f577afc9e9d4cab1e0ad17f2290d73dccb5a5d56fc）；原始PNG与解码RGBA、原fighter/select.xml和角色SWF SHA及外帧标志由原上传ZIP导出证验。原HUD Offscreen实际DrawImage采样五坐标源RGBA准确为 (102,93,128,255)/(22,18,22,255)/(249,220,204,255)/(112,104,138,255)/(161,150,172,255)，且排除旧义骸同位置像素。保留原mask层、独立头像ID；已签旧原bleach.mp3，源两角色在 fighter.xml 都明确rate70，独立BGM回执携正确所选角色ID。
- 实际无参正式首页练习Mode40→slot4原始解→鸣人、魂/我爱罗、现世→六原资源回执 `rukia_shijie,naruto,kon,garra,xianshi,BGM`；真开始就是#952外F3原F1与真实始解HUD、气300和无限计时。实际键盘和可信触控原步速9、原K F58跳与落地、真实远J1空挥→实走近距 F155源#519斩／#72/#27音→目标1000→970，F171真实站起；鸣人真实J反击原F950→980，再真实双方恢复。全部记录保留独立 fighterId=rukia_shijie，真J+K明确不产生任何变身请求、交接或旧#499。真菜单退出标题；不签尚未进入的流魂街、其他阵容或玩家本地双人。
- 复核 stock-default-rukia-training.browser.mjs 设 BVN_RUKIA_SHIKAI_DIRECT=1，另加 BVN_RUKIA_TOUCH=1为可信触控，损坏选择 BVN_RUKIA_SHIKAI_DIRECT_DAMAGED=portrait/role/art，原头像、独立身份签表、原J1人物图三种分别实际拒建战斗；249关联单测通过，旧正常选义骸→真J+K变身→原#952空挥/实击、原义骸头像及返回标题单独实机回归绿。旧义骸与直接始解各自独立角色加载身份，不许可将任何伪包/旧头像/复制签名当真实始解。此票只验实际入场、站走跳与首砍，地面/空中/特殊全招式另在056/057/058验。
