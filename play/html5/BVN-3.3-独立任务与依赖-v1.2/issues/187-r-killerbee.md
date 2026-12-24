# R-killerbee：奇拉比：正常选人并可实战

**要做什么：** 让奇拉比从真实选单、加载进入一个可操控的原版对局。

**阻塞任务：** [CAT-F](031-cat-f.md)

**状态：** 已验证（2026-12-24；正常练习 P2 奇拉比原 F2/#759）

## 验收

- [x] 核对合法席位、原版头像/形态、站立移动跳跃与普攻，并完成一次真实交互和退出。
- [x] 键盘及至少一种真实模拟触控核对；缺素材则不能放行。只计入场，不计招式齐全。

- 默认正常 Mode40 → 原奇拉比头像及六签名加载；键盘、触屏真走跳，原 F65 落地；F147 地面 J1 真命中 HP1000→980，原声；一护 F131 对手 HP1000→960，原受击 F1018–1025 回站；返回标题旧帧冻结。仅验入场，不计完整招式或第三关。

- 真实负例：BVN_ROOFTOP_FIGHTER=killerbee BVN_ROOFTOP_RIVAL_MISSING=voice 运行 stock-default-rooftop-rival-training.browser.mjs，阻断原 stock-killerbee-j1/sound-49.wav；加载1/6即拒绝，blocked=1, admitted=false，0外部请求、0页面错误。
