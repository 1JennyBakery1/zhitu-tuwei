# 知途突围 · 开发与素材说明

[仓库首页](../README.md)　·　[教师手册](guide.md)　·　[关卡长度与目标](guide.md#关卡长度与目标)　·　[发布规范](../RELEASING.md)

文中的源码路径均从项目根目录算起。浏览器直接打开 `index.html` 即可调试。下面的命令也在根目录执行。

## 测试与构建

以下命令已在 Node.js 24 上验证。项目无需运行 `npm install`。

```sh
npm test
node tools/measure-levels.cjs
npm run build
```

可选的浏览器回归测试 `node tools/check-classroom.cjs` 需要本机 Chrome 和可由 Node.js 加载的 `playwright`。它会用独立的离线浏览器环境测试源码版和刚构建的单文件版，覆盖题库导入、多行编辑、设置保存、成绩合并及 CSV 导出。

修改源码后，请重新构建并断网打开生成的 HTML，检查两种玩法和题库导入。提交改动时请附上测试结果，涉及计分或答题规则的改动请在 `tests/` 中补充对应的测试。

维护者准备新版本时，请参阅[发布规范](../RELEASING.md)和[首发说明](releases/v1.0.0.md)。

## 项目文件与素材

- `src/courses.js` 与 `src/game-logic.js` 提供各关的前 4 题，`src/extra-questions.js` 每关再补 12 题。`src/stages.js` 负责选题、阶段目标、时长预估与双人分配。
- `src/flight.js` 管理飞行、编队、奖励和母舰战，`src/flight-renderer.js` 绘制透视航道和炮弹特效。敌机和战斗逻辑改编自工作区《逐日飞队》的 `draw.js` 和 `flight.js`。
- `src/aircraft.js` 绘制四款战机、尾焰和转动风扇，`src/flight-audio.js` 和 `src/run-audio.js` 通过 `src/audio.js` 在本地合成并缓存音效。
- `src/game-logic.js` 管理纯比赛状态、门禁、碰撞、冲刺、计分与轨迹。`src/banks.js` 解析和校验题库。
- `src/pilot.js` 绘制角色跑步、左右换道、冲刺、受击、气流和拾取反馈。`assets` 下四张 SVG 是本项目绘制的角色正面立绘。
- `src/iso-renderer.js` 绘制海岛、三车道和知识门，`src/obstacles.js` 绘制并缓存八种跑酷障碍。晴风帆湾在《逐日飞队》的竖版海景上重绘了风车、帆船和热气球，星环轨道由程序绘制。`assets/bay0.webp` 至 `bay2.webp` 和 `assets/orbit0.webp` 至 `orbit2.webp` 分别对应两张地图的三套配色，构建时直接内嵌。每张图的中央 1600 × 900 区域用于横屏，上下各 320 像素用于窄屏，两侧各 32 像素用于视差平移。跑酷项目用于参考三车道玩法，未打包其中的人物、模型或标志。
- `src/game.js` 处理界面、输入和本机存档，音效通过 Web Audio 本地合成。`vendor` 内的 SheetJS CE 0.20.3 用来导入 XLSX，保留 Apache 2.0 许可证。

## 跑酷计分规则

以下为当前版本的计算方式。

- 答对得分为 `round((100 + min(此前连对数, 2) × 25) × (0.6 + 0.4 × 剩余秒数 / 单题限时))`。不限时按完整基础分计。
- 目标用时为 `60 + max(0, 计入题数 − 2) × 18` 秒。少于 3 道计入题或错题重练，改按本局跑道原速用时加每题 9 秒计算。每比目标用时提前满 0.1 秒奖励 1 分。提前结算或没有计入题目时无时间奖励。
- 总分为答题分、碎片分和时间奖励之和。评价分为 S、A、B、C 四档，S 要求整局无跳题且全部答对。默认倍率与 3 秒快答特效为本版调整的参数。

[实机画面](../README.md#一套题库两种玩法)　·　[海岛跑酷](guide.md#海岛跑酷)　·　[飞行突围](guide.md#飞行突围)
