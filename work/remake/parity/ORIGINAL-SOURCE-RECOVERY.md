# BVN 3.3 原始档案恢复（2026-12-22）

此前 HTML5 本地恢复只有旧试玩的 645 个已校验导出文件，未持有完整原包。现已恢复**与仓库固定摘要完全相同**的原始 `main.swf`，未运行 SWF，不改变版权和发布范围。

## 验证结果

- 来源：[BVNPlay 3.3 公开游戏目录](https://gamebox.bvnplay.online/games/bvn-3.3/) 中的 `main.swf?v=origclean`。其公开 `main.js` 与本仓库 `play/games/bvn-3.3/main.js` 逐字节相同。
- 原始文件 69,431,196 字节，FWS version 14；SHA-256 `5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e`。
- 在 offset 526,923 处的 ZIP 长 65,699,574 字节，SHA-256 `ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14`；407 条记录，398 个文件（角色/援助 SWF 76，地图 SWF 14）。CRC 全通过。Craft Anything 0.7.0 的只读 archive inventory 也确认该摘要和记录数。
- 另一公开候选 [GitHub game.swf](https://github.com/naptestdev/bleach-vs-naruto-3.3/blob/master/game.swf) 长度相同、内嵌 ZIP 完全一致，但**外层 SHA-256 为 `c10533a4491110816093c19861ee496e173eaf402818f4c58aaf5a94992b435d`**，不能代替原包。本次未使用这个变体导出或降低来源约束。

## 本机保存和复验

在本机 `~/Downloads/BVN3.3-reference/` 保存 `main.swf`、`assets-original.zip` 和安全解压的 `extracted/`，另准备已核验发行包的 FFDec 26.6.0。参考源和素材不提交 Git，不公开发布。

```sh
python3 play/html5/tools/verify-reference.py "$HOME/Downloads/BVN3.3-reference/main.swf"
```

恢复原始文件不等于所有 HTML5 实战素材已导出，也不等于 279 票完成。继续只按逐项原版像素、音频、动作帧和正常入口验收接入。原素材摘要不得改成未知版本的摘要。
