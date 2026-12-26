# ROUNDKIT

[打开 CS2 小队战术手册](https://hubery258.github.io/cs-playbook/) · [试用 Mirage 三人爆 A 的 2 号位](https://hubery258.github.io/cs-playbook/#tactics/M01P3NO11/2)

首版收录 Mirage 与 Dust II 的示例内容。所有瞄点、投法和战术均为交互演示，尚未跑图验证。雷达图连线只用于标记起点与目标，不表示实际抛物线。

## 热身时

点地图卡片选择本局地图，再点一次解除。选择人数与阵营，默认全部。优先展示人数正好的战术，再展示需要更少人的配合。浏览器自动缓存两张图，状态显示「离线就绪」后可以断网重开。设置、收藏和最近查看只保留在此浏览器。

## 战术暂停时

在「战术快查」输入 11 或 311，或在搜索框输入 M01P3NO11。完整编号可以跨地图和人数搜索。队员点自己的角色，展开个人道具，左右滑动看瞄点、站位和效果。右上角复制链接可以保留当前角色。分工通过语音确认，各自设备独立选择。

## 内容维护

- `src/content/maps.json` 定义 M01、M02，报点依次存放中文、英文、雷达坐标百分比 x 与 y、场景图编号。
- `src/content/utilities.json` 每颗道具一个 ID。实测图片放在 public 下，在条目中配置 `images` 的 `aim`、`stand`、`effect` 三个相对路径，以及文字字段 `aim`、`stand`。验证后再把 `example` 改为 false。
- `src/content/tactics.json` 按角色引用道具 ID，人数和道具数量自动汇总。构建时检查重复编号、报点、角色人数、道具阵营和地图引用。
- `src/content/knowledge.md` 存放知识笔记。站点和仓库公开，复盘仅保留入口。
- 所有内容文件由维护者审阅后提交，视为可信静态内容。请勿提交私人数据和未经授权的素材。

## 构建

Node.js 24，执行 `npm ci`，用 `npm run dev` 开发，`npm run build` 输出纯静态 dist。用 `npm run preview -- --port 4317` 启动构建预览，另开终端运行 `npm test`。测试在 Windows 使用 Edge，其余系统使用 Playwright Chromium。离线功能仅在生产构建、HTTPS 或 localhost 下启用。

推送 main 后由 GitHub Actions 部署至 Pages，默认基路径 /cs-playbook/。无需后端或外部 API。

## 来源

非官方玩家项目。Counter-Strike 2、地图场景、雷达图及徽章归 Valve 所有，图片取自 [MurkyYT/cs2-map-icons](https://github.com/MurkyYT/cs2-map-icons) 的 images/thumbs、images/radars 和 images 目录，仅作地图识别和教学示例。图标来自 Lucide，字体为 Barlow、Barlow Condensed、JetBrains Mono，许可见 [第三方声明](./public/third-party.txt)。

