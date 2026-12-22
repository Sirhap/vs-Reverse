# UI-5：3.3 发行版旧平台入口与生存可达性

审核日期：2026-12-22。依据本仓库既有 FFDec 归档源码（`decompiled/SUMMARY.md` 记录 V3.3 `main.swf`、264 个引擎脚本）；本轮未取得原始 SWF，不声称重新反编译或重验线上服务。

| 入口 | 归档原版证据 | 当前原生网页边界 |
| --- | --- | --- |
| 排行榜 | `decompiled/main/scripts/net/play5d/game/bvn/web/GameInterfaceManager.as:86–96` 插入 RANK；`Ctrler4399.as:46–54` 在存在 Hold 时调用 `showSort()`。 | 保留原菜单入口；本地无真实服务，不生成排行榜。 |
| 提交成绩 | `Ctrler4399.as:19–43` 在结束/通关事件创建 SubmitScoreBtn；56–69 行仅正分数且 Hold 存在时 `showRefer(score)`；`GameInterfaceManager.as:47–54` 另有同名宿主转发。 | 仅确认原版接口；不提交试验成绩，不伪造成功。 |
| 更多游戏 | `GameInterface.as:51–53` 定义 MORE GAMES；`MenuBtnGroup.as:365–369` → `MainGame.moreGames`；`GameInterfaceManager.as:37–45` 有 Hold 时调用 `showGameList()`，并分派 `5d_message` 的 `more_games`。 | 保留原菜单入口，无真实宿主，不模拟平台或跳转。 |
| 生存模式 | `GameMode.as:18,60–63` 定义 30，属于街机逻辑；`MenuBtnGroup.as:338–345` 有分派分支。`GameInterface.as:13–54` 默认菜单从未定义 SURVIVOR，发行版仅插入 RANK。 | 不新增生存入口。引擎或存档的分支不代表原菜单可达。 |

以上短文件名均相对于 `decompiled/main/scripts/net/play5d/game/bvn/`。`decompiled/main/scripts/bleachvsnaruto_2.as:27,54–56` 的 `serviceHold` 初值为 null，需宿主注入；仓库 `play/r8-hold-stub/hold-mock.js` 的本机 mock 不是在线 4399 实例。**没有可验证的真实服务接入**；不据此宣称线上平台永久关闭。若获得可用接口和授权，另开接入票。

## 本地浏览器回归

在运行预览服务、具备 Playwright 时执行：

```sh
BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/ node play/html5/tests/stock-default-platform-boundary.browser.mjs
```

真实默认首页经触控确认 UPDATE，进入菜单后用键盘 S/J 操作 RANK 和 MORE GAMES。所见七个一级菜单为小队、单人、设置、练习、排行榜、制作组、更多游戏；两个旧平台入口触发 `scope-boundary` 并留在菜单，无新页面、无外部请求、无角色选择界面。未访问旧服务、未验证真实原版运行时和提交成绩。
