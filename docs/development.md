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

可选的浏览器回归测试 `node tools/check-classroom.cjs` 需要本机 Chrome 和可由 Node.js 加载的 `playwright`。它会用独立的离线浏览器环境测试源码版和刚构建的单文件版，覆盖题库导入、多行编辑、设置保存、成绩合并及 CSV 导出。`node tools/check-library.cjs` 验证题库分类、搜索与复制、旧版存档、课堂包和三种玩法的难度隔离。`node tools/check-dive.cjs` 使用相同环境，另测潜艇选择、分屏触控、独立答题、鲸群演出和影子记录隔离。`node tools/check-challenges.cjs` 断网测试多班名单、全班闯关、分组接力、单侧撤回、暂停、满分即胜、匿名讲评、重练、积分和课堂包往返。

修改源码后，请重新构建并断网打开生成的 HTML，检查三种玩法和题库导入。提交改动时请附上测试结果，涉及计分或答题规则的改动请在 `tests/` 中补充对应的测试。

维护者准备新版本时，请参阅[发布规范](../RELEASING.md)和[本版说明](releases/v1.3.0.md)。

`tools/route/` 下的 `visual.cjs`、`play.cjs`、`fresh.cjs` 和 `measure.cjs` 使用同一套浏览器依赖，依次检查场景画面、预选和确认、首次使用、六种窗口尺寸下的示例题排版。`long-options.cjs` 通过 CSV 导入长选项，检查中英文换行、分屏提交、课堂点名、滚动和触控。运行前请重新构建离线版。截图位于 `outputs/qa/`。

## 项目文件与素材

- `src/route-quiz.js` 和 `src/route-quiz.css` 负责跑道与航道选项、预选投影和题目适配。`src/glass.css` 提供面板和题卡样式。确认、点击和数字键共用 `answerNow`，由 `ClassPlay` 统一登记作答。线上更新过的脚本和样式在 `index.html` 带版本参数，单文件构建会去掉参数并内嵌内容。跑酷与飞行的影子键增加 `route1`、特性编号，飞行再区分场景。

- `src/courses.js` 与 `src/game-logic.js` 提供各示例题库的前 4 题，`src/extra-questions.js` 每套再补 12 题。`src/stages.js` 负责选题、阶段目标、时长预估与双人分配。
- `src/dive.js` 按每题 100 米安排金贝、水母和声呐目标，共用 `Run` 的答题、计时和题单规则。`src/dive-renderer.js` 复用 `Art` 绘制潜艇与海域，`src/dive-audio.js` 在本机合成声呐和鲸歌。三层海域、六艘潜艇与鲸群图像在构建时内嵌，首次打开下潜画面时加载。
- `src/flight.js` 管理飞行、编队、奖励和母舰战，`src/flight-renderer.js` 绘制透视航道和炮弹特效。敌机和战斗逻辑改编自工作区《逐日飞队》的 `draw.js` 和 `flight.js`。
- `src/aircraft.js` 绘制六款战机、尾焰和转动风扇，`src/flight-audio.js` 和 `src/run-audio.js` 通过 `src/audio.js` 在本地合成并缓存音效。
- `src/game-logic.js` 管理纯比赛状态、门禁、碰撞、冲刺、计分与轨迹。`src/banks.js` 解析和校验题库，合并课堂包中的分类。
- `src/library.js` 和 `src/library.css` 负责题库选择、分类管理和首次引导。`banks.v2` 里每套自建题库有可选的 `category`，`categories.v1` 按顺序保存名称和空分类。`prefs.v1` 保存游戏难度、配色与最近使用的题库编号。提速版在成绩键末尾追加 `|pace2`，按难度和跑速分开保存，避免旧时间轴上的影子与新障碍错位。
- `src/pilot.js` 绘制角色跑步、左右换道、冲刺、受击、气流和拾取反馈。`assets` 下有六张角色立绘。角色顺序与战机、潜艇、脚步声和主炮音效的编号一致，存档和影子回放使用同一编号。
- `src/iso-renderer.js` 绘制海岛、三车道和知识门，`src/bridge.js` 提供桥翼、门架和路面材质，`src/obstacles.js` 按 `Run.hazards` 中的标识绘制并缓存十六种跑酷障碍。晴风帆湾在《逐日飞队》的竖版海景上重绘了风车、帆船和热气球，星环轨道由程序绘制。`assets/bay0.webp` 至 `bay2.webp` 和 `assets/orbit0.webp` 至 `orbit2.webp` 分别对应两张地图的三套配色，构建时直接内嵌。每张图的中央 1600 × 900 区域用于横屏，上下各 320 像素用于窄屏，两侧各 32 像素用于视差平移。跑酷项目用于参考三车道玩法，未打包其中的人物、模型或标志。
- `src/classroom.js` 处理点名、接力轮换、闯关星、积分与匿名错题。`src/classroom-play.js` 管理当局思考、求助、交棒、提交和单侧撤回。`Run.checkpoint` 只复制单侧可变状态，轨迹和作答记录按长度回退。
- `src/classroom-tools.js`、`src/classroom-ui.js` 和 `src/classroom.css` 负责课堂面板与存档。`classes.v1` 分班保存资料，当前班级继续同步 `roster.v1` 与 `draw.v1`。课堂包增加可选 `classBook`，原有版本仍可导入。`history.v1` 中的 `mistakes` 保存匿名题目快照，独立于包含姓名的 `turns`。
- `src/game.js` 处理界面、输入和本机存档，音效通过 Web Audio 本地合成。`vendor` 内的 SheetJS CE 0.20.3 用来导入 XLSX，保留 Apache 2.0 许可证。

## 跑酷计分规则

以下为当前版本的计算方式。

- 答对得分为 `round((100 + min(此前连对数, 2) × 25) × (0.6 + 0.4 × 剩余秒数 / 单题限时))`。不限时按完整基础分计。
- 目标用时为 `60 + max(0, 计入题数 − 2) × 18` 秒。少于 3 道计入题或错题重练，改按本局跑道原速用时加每题 9 秒计算。每比目标用时提前满 0.1 秒奖励 1 分。提前结算或没有计入题目时无时间奖励。
- 总分为答题分、碎片分和时间奖励之和。评价分为 S、A、B、C 四档，S 要求整局无跳题且全部答对。跑速由 `Stages.runSpeed` 统一计算，3 秒快答只改变冲刺特效。

[实机画面](../README.md#一套题库三种玩法)　·　[海岛跑酷](guide.md#海岛跑酷)　·　[飞行突围](guide.md#飞行突围)　·　[深海下潜](guide.md#深海下潜)
