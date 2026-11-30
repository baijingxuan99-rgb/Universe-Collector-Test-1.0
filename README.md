# 宇宙收藏家 / Universal Collector 2.0

**2.0 是新玩法方向的独立迭代分支。** 项目正式中文名仍为《宇宙收藏家》，迭代名称为 **Universal Collector 2.0**。

## 进入新版
- [2.0 情境节奏 Demo](./public/v2/index.html) — 糖纸／小猫／池塘三场节奏喜剧、街角合奏、轻量小店与永久收藏
- [2.0 策划总索引](./docs/2.0/README.md) — GDD、关卡表、美术复用、QA 与体验测试
- [历史 1.x 策划归档](./archive/1.x/README.md) — 十份设计快照，原文保留

## 旧版本照常保留
- [V17 可玩独立 HTML](./public/releases/v17/Cosmic_Collector_V17_PC_Offline.html)
- [旧版开发工作台](./public/workbench.html)
- [旧版两夜经营实验](./public/loop-lab/index.html)
- [旧版音乐小店实验](./public/sound-shop.html)
- [历史 V18 Draft PR](https://github.com/baijingxuan99-rgb/Universe-Collector-Test-1.0/pull/1)

## 本地启动
```bash
python3 -m http.server 8000 --directory public
# 然后访问 http://localhost:8000/v2/
```

纯规则回归：`node tests/v2-core-smoke.mjs`。

## 版本边界
**2.0 的玩法核心：** 生活情境节奏喜剧 → 声音记忆 → 综合 Remix 演出 → 自选轻量经营 → 永久收藏。  
**已实现：** 四段可判定的 WebAudio 节奏时间轴、不同输入规则、成绩/进度、简单小店与归档、美术背景复用。  
**尚未实现：** 角色动画原画、完整正式录音、真正的音符级自由组合、多宇宙主线、商业发布质量的跨设备音频延迟校准。

原有 `main` 和所有历史版本文件**不被此次 2.0 分支覆盖**。即使在 2.0 分支中，原有 `public/releases` 与 `public/project` 仍可访问。
