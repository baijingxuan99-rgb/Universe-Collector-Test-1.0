# Universal Collector 2.0 · Netlify 站点发布

## 当前源与发布设置
- GitHub：`baijingxuan99-rgb/Universe-Collector-Test-1.0`
- Netlify 站点：`universecollector`（从 GitHub commit 上报的 Netlify Deploy Preview 状态识别）
- 配置：仓库根目录 `netlify.toml`；发布目录 `public`，无构建命令
- Netlify 自动部署来源为 GitHub 连接；2.0 先在 Draft PR #2 验证，而不是重建一个站点
- Netlify PR 预览入口：`https://deploy-preview-2--universecollector.netlify.app/v2/`

## 发布后的稳定路径
| 路径 | 用途 | 说明 |
| --- | --- | --- |
| `/` | 旧版开发工作台 | 由 Netlify 根路径 rewrite 至 `/workbench.html`；新增 2.0 推荐入口，定位锚点 `/#play` |
| `/v2/` | **2.0 正式试玩测试入口** | 独立 WebAudio 节奏 Demo，直接读取新静态资源 |
| `/play` | 2.0 入口捷径 | 302 重定向到 `/v2/` |
| `/workbench.html` | 版本归档工作台 | V17、V16 等历史版本仍可进入 |
| `/releases/v17/Cosmic_Collector_V17_PC_Offline.html` | 原版 V17 | 独立历史游戏文件 |
| `/sound-shop.html` | 历史节奏小店实验 | 保留旧实验 |

**注意：** 用户此前提供的 `https://cosmic-collector-workbench.popular-tremors-2r46.chatgpt.site/#play` 是一个 `chatgpt.site` 域名，不是本仓库 GitHub commit 返回的 Netlify 预览地址。仅更新 GitHub/Netlify 不会自动更改该独立域名下的内容，除非另有外部站点发布集成。因此不应把它误称为 Netlify 的生产域名或宣称此链接已同步。

## 发布验证
1. GitHub PR #2 的 Node 自动规则检查为绿色。
2. Netlify 对目标 commit 回报 Deploy Preview 成功，且预览页面 `/v2/` 对外可访问。
3. 生产部署完成后，确认 GitHub 状态指向 Netlify production deploy，然后在浏览器实际点击验证：`/`、`/#play`、`/v2/`、`/play`、`/releases/v17/...`。
4. 重点测试移动端按住与松开、声音开关、刷新存档隔离、猫和鸭子的时间判定、经营结果、访问历史工作台的返回流程。

站点仍为 **2.0 玩法测试灰盒版**，未完成正式演奏音源、角色动作资源与跨设备音频延迟校准。
