# P0-08a 待接续：真实木叶村 CPU 鸣人 J2

这是未完成的独立交接分支，不能合并 master、不能据此关闭票。
真实无参 Mode20 Lv1、OPTION 50%/30s、原随机鸣人/Sai 对一护/Kon。tick588 真实 J1 阈 .5/10 roll .0258614899；tick596 F132 k1 命中20，P1 480 / Qi1.6、P2 Qi3.4；tick608 P2 F137、P1 F782 state21，真实连段抽样 1/10 roll .004818739232766434，停 `naruto-j2`。完整闯关及J2未验证；真实报告 SHA256 d3b1a28427160a10b9823dc84ee9812c87770c43a030d8bab6146e3f61e146c9，截图311fc02833ec01e365ef55bff975dfdb73318b71b78177577993a56f19f8fb48。
原 FighterAILogic.as 344–381：targetCanBeHit 原 isAllowBeHit，continuation [1,2,3,6,9,10]。原签 #737 chain manifest c23f1090c0957726e5752406ec0f21e375cb13340d58d286a0e23be809ae1e21：F134–139 授权砍2、F145 入场、F148 vecX4*facing、F149 原#58 PCM8064@44100 mono、F151–152 k1 20/type2/x2/y0/300ms，F154 后续授权、F155制动、F163 idle。可复用原 stepNarutoJChain，当前 P2 signed Mode20 host 尚无 J2动作、接触、渲染/音频，需按实际 source 录入；严禁补造缺件、替换角色或把J1别帧冒充J2，不扩展未签致死/更深连段。
本分支只保存测试草稿，无运行代码改动。源测试 node --test tests/stock-arcade-naruto-j2.test.mjs 0/2 RED（未来 API 待审核，未实现）；真实浏览器完整 fixture 默认需实际自然对手/入口到两胜；可选 BVN_ARCADE_COMPLETE_FOCUS=naruto-j2 focused 未跑，只验证字段与原证，语法通过。
后续 08a 先重读最新 master 与依赖，核现有实现，选择正确最小补丁与真实原音画验证；绝非06b/08a整票验收。