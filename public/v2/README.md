# Universal Collector 2.0 · 可玩节奏实验 Demo

## 试玩入口
同源部署 `public` 目录后打开 `/v2/`；下载仓库可在根目录运行：

```bash
python3 -m http.server 8000 --directory public
```

打开 `http://localhost:8000/v2/`。浏览器必须支持 JavaScript，建议 PC Chrome/Edge；移动端可以使用触控按键，实际延迟仍需实机验证。

## 已可操作
- **糖纸**：听风音提示，下一拍点击或按 Space。
- **猫**：听喵声后按住操作键，在两拍后松开。
- **鸭子**：听叫声后一拍半点击。
- **街角综合合奏**：前三关达到 B 以上解锁，交替使用三种操作。
- **星光小店**：选择 6 格货位中的星星糖/纸星星配比及轻快或留白的音乐氛围，观看不同客情的确定性结算。
- **收藏画册**：每关通过后永久收藏，保留评级；可反复重试。
- **独立存档**：`universal-collector-2.0-demo`，不读取 V17/V18 存档。

## 版本说明
目录中 `index.html` 为可玩原型，`core.js` 是可单独测试的纯规则，`app.js` 负责 WebAudio、输入、渲染和存档，`style.css` 负责画册风格舞台。所有 6 张原有美术图片均已作为版本内的 Git blob 引用复制至 `assets/`。

**表现级别：** 灰盒手感测试。糖纸、猫、鸭子的动态角色仍为 CSS 和系统图形占位，声音由 WebAudio 合成；不是最终美术、历史主题配乐或商业发行版。正式画面和录音需进一步制作与许可核验。

## 策划、归档与测试
- [2.0 总策划](../../docs/2.0/GDD.md)
- [三关与合奏设计](../../docs/2.0/LEVEL_DESIGN.md)
- [美术复用与制作清单](../../docs/2.0/ASSET_REUSE.md)
- [体验测试与验收](../../docs/2.0/QA_AND_TEST.md)
- [旧版 1.x 策划归档](../../archive/1.x/README.md)

运行规则测试：`node tests/v2-core-smoke.mjs`（从仓库根目录启动）。
