# Universal Collector 2.0 · 美术资源复用审查与制作需求

**原则：旧版已有场景视觉价值保留，新玩法需要的角色动作以独立层制作；不强迫旧图像承担新情境的动画表现。**

本次使用 Git blob SHA 直接复制 6 个原有图像到 2.0 自己的资产路径，原文件及历史记录不变。新分支资源路径固定为 `public/v2/assets/`。

| 2.0 路径 | 历史来源 | 使用方式 | 适配判断 |
|---|---|---|---|
| `assets/street.webp` | `public/releases/v8/street.webp` | 音乐宇宙入口、糖纸与池塘舞台、综合演出的街景 | **可直接复用场景基底**；角色/糖纸动作需单独层 |
| `assets/shop.webp` | `public/releases/v8/shop.webp` | 星光小店标题图、熟悉的空间 | **可直接复用背景**；货架数据仍用程序绘制 |
| `assets/paris.webp` | `public/releases/v8/paris.webp` | 小猫场景氛围和后续琴房章节 | **过渡使用**；需检查与猫篮实际空间匹配 |
| `assets/mozart-room.png` | `public/releases/v12/art/mozart-room.png` | 首章 Remix/音乐室气氛参考 | **选择性复用**；旧画面若有强叙事前景应裁剪 |
| `assets/chapter-gallery.png` | `public/releases/v12/art/chapter-gallery.png` | 画册、正式演出收藏视觉备用 | **可用于收藏**，需核对版式和文字 |
| `assets/family-card-art.png` | `public/releases/v12/art/family-card-art.png` | 家庭人物收藏概念素材 | **可用于未来人物记忆**，当前试玩不强行使用 |

### 本 Demo 的独立前景表现
- 糖纸：CSS 简化几何折纸，包含浮动和短促抖动。
- 猫：CSS 背景图形与表情，包含蓄力和反弹。
- 池塘与鸭子：CSS 水波 + 系统 emoji 作为行为占位。
- 音符、节奏条、结算画面：DOM/CSS。
- 声音：WebAudio Oscillator 合成；不含商业录音。

**因此：现阶段可测试规则和情境清晰度，但不代表新美术动效已经完成。**

### 后续美术任务拆分与估时级别
| 工作包 | 内容 | 相对成本 |
|---|---|---|
| A 最小动作集 | 糖纸 4 态、猫 5 态、鸭子 4 态 | 中 |
| B 情绪强化 | 莉丝手势、角色笑点表情、失败/完美特写 | 中 |
| C 音景混合 | 三套同屏角色转场、与节拍同步的动作切换 | 中–高 |
| D 正式演出 | 梦境化舞台光效、节奏事件与音乐镜头编排 | 高 |
| E 跨宇宙模板 | 通用物体交互状态、事件 cue 动画层 | 高（后期） |

### 推荐分层（后续生产）
`SceneBackground → WorldObjects → InteractiveActor → HitFeedback → HUD → Caption`。

确保视觉重点始终是“哪个主体即将行动”。不要为了更漂亮的背景牺牲判定时机可读性。

### 权利与验收
当前资产来自同仓库历史提交，**复用仅基于项目已有素材，并不自动确认第三方版权或商用许可**；正式发行前需核查素材来源、是否原创或已获授权。GIF/动画/正式演奏录音不能由静态背景自动推断。每个场景按 16:9 主屏与窄屏缩放分别验证主体是否被遮挡。
