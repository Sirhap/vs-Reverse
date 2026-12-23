# FIGHT-5：取消窗口和投技首例

**要做什么：** 选择同一角色的一个派生和一个投技，把规则接到真实动作链。

**阻塞任务：** [FIGHT-3](009-fight-3.md)

**状态：** 已验证（2026-12-23；默认 Mode40 露琪亚义骸对鸣人，原取消与投技首例）

## 验收

- [x] 早按/有效帧/晚按三条结果区分开；取消不偷用下一招授权。
- [x] 投技捕获与后续独立伤害按源分离；距离不足触发原版回退。

- 原FighterMcCtrler.renderFloorAction：doCatch 未通过 allowCatch 即返回，不清授权；之后继续 attack/zhao1，FighterKeyCtrl.attack/zhao1 不排除左右。此前距离不足把左右+J/U误阻断，现只在真实未捕获训练分支落回原普通J/U（保留原朝向与旧位移，非凭空抓受击）。默认无参数浏览器：远距D+J→F149空挥无扣血；D+U→F337原招命中一次而非投技，恢复后靠近D+J→F481抓0伤/24停顿，F487独立扣50；真实恢复、退标题。
- F28→I/S+I原取消：单测原F28早按无授权，F29–37逐帧两类合法取消，F38–42迟按拒绝；实际首页两方向F29→I扣100、F31→S+I扣300及晚按拒绝，原招式授权与气量精确。原F480/F510投技独立音/抓/后续伤害和体力优先已有实战。758项全单测过。只验证本角色首例，不推广任意角色或所有取消窗口。
- 重跑：默认URL，BVN_RUKIA_THROW=1 BVN_THROW_FALLBACK=1 node play/html5/tests/stock-default-rukia-training.browser.mjs；另 BVN_RUKIA_DASH=1 验真实取消。
