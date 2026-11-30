# 《宇宙收藏家》1.x 历史设计归档

**归档目的：** 让 2.0 的玩法重构能与早期探索、经营和剧情方向并行对照。以下是**复制快照**，原有 `public/project/`、`public/releases/v8–v17/`、`public/loop-lab/` 和 `public/sound-shop.html` **均未移动或删除**。旧版主分支 `main` 保持不动。

| 文档 | 归档版本 | 核心议题 | 在 2.0 中的处理 |
|---|---|---|---|
| [00-early-design.md](./00-early-design.md) | 早期设定 | 宇宙、梦境、音乐与小店 | 世界观、收藏动机保留，日程循环重构 |
| [01-loop-review.md](./01-loop-review.md) | 旧循环复盘 | 白天探索×夜晚经营 | 轻经营作为独立可选策略，不强制逐晚营业 |
| [02-chapters.md](./02-chapters.md) | V8 章节 | 街角、巴黎琴房、土耳其进行曲 | 美术、角色、曲目可复用；谜题改为情境节奏体验 |
| [03-story.md](./03-story.md) | V8 文字剧本 | 莉丝与两封信、三日委托 | 人物保留，长委托改为短事件与视觉行为反馈 |
| [04-economy.md](./04-economy.md) | 旧经营基线 | 价格、现金、库存、货架 | 仅复用商品身份；找零、每日强制开店暂不继承 |
| [05-production.md](./05-production.md) | 生产规划 | 迭代方向、工作台 | 保留流程与数据习惯，新增 2.0 规则测试 |
| [06-quest-continuations.md](./06-quest-continuations.md) | V13 | 家庭画室、多步声音委托 | 咖啡勺、门声、鸟鸣可改编为情境节奏段落 |
| [07-v17-house-rehearsal.md](./07-v17-house-rehearsal.md) | V17 | 同日主线排练、四格时间轴 | 时间轴/试错反馈可复用；不恢复硬性跨日门槛 |
| [08-v18-game-design.md](./08-v18-game-design.md) | V18 设计 | 多品类经营、音高与人物收藏 | 拆出轻店策略与旋律来源；旧系统不直接搬运 |
| [09-v18-iteration-status.md](./09-v18-iteration-status.md) | V18 记录 | 迭代验证状态 | 仅用于历史追溯 |

## 原有可玩版本入口
- [旧版开发工作台](../../public/workbench.html)
- [旧版 V17 主体](../../public/releases/v17/Cosmic_Collector_V17_PC_Offline.html)
- [旧版经营声音实验](../../public/sound-shop.html)
- [V18 Draft PR](https://github.com/baijingxuan99-rgb/Universe-Collector-Test-1.0/pull/1)

## 2.0 决策分界

**保留**：角色与作品主题、场景美术、星光小店身份、收藏手记、生活声音成为乐曲的意义、可访问的历史文档。  
**重做**：主要操作类型、关卡节奏、演出结构、商店与关卡关系、人物故事展示手法。  
**暂缓**：大体量经济模拟、复杂好感度、多日必做委托、多宇宙量产、正式录音。

新版文件位于 [`docs/2.0/`](../../docs/2.0/) 和 [`public/v2/`](../../public/v2/)。本归档是历史材料，不是 2.0 的当期执行策划。
