# ROUNDKIT

[打开 CS2 小队战术手册](https://hubery258.github.io/cs-playbook/) · [查看 Dust II 蓝箱过点烟](https://hubery258.github.io/cs-playbook/#utility/M02U001)

道具库收录 Mirage 匪家四颗中路进攻烟和 Dust II A 大过点烟。Mirage 素材来自小队录屏。沙二的画面与投法来自 [Tatukunn 的 A 大过点烟教学](https://www.bilibili.com/video/BV1KCYeeEExK/)，配有独立的矢量标注。示例战术保留分工和道具需求，尚未收录的教学不提供链接。

## 热身时

点地图卡片选择本局地图，再点一次解除。选择人数与阵营，默认全部。优先展示人数正好的战术，再展示需要更少人的配合。浏览器自动缓存两张图，状态显示「离线就绪」后可以断网重开。设置、收藏和最近查看只保留在此浏览器。

## 同站位道具

搜索「垃圾桶」，或在道具库的「点位」里选择垃圾桶。中路过点烟、拱门烟和 B 小烟可在详情中一键切换，默认展示新目标的出手瞄点。VIP 慢烟单独从匪家木门台阶起步。同一地图、阵营、投掷区域 `from` 和具体站位 `position` 的道具自动归为一组。

## 战术暂停时

在「战术快查」输入 11 或 311，或在搜索框输入 M01P3NO11。完整编号可以跨地图和人数搜索。队员点自己的角色，展开个人道具，左右滑动看瞄点、站位和效果。右上角复制链接可以保留当前角色。分工通过语音确认，各自设备独立选择。

## 内容维护

- `src/content/maps.json` 定义 M01、M02，报点依次存放中文、英文、雷达坐标百分比 x 与 y、场景图编号。
- `src/content/utilities.json` 每颗道具一个 ID。在 `images.stand`、`images.aim`、`images.effect` 中按顺序添加图片。每项包含 `src`、`overlay`（可留空）、`title`、`caption` 和原视频秒数 `t`。图片与透明 SVG 标注都用 public 下的相对路径，确保宽高比和坐标一致。`defaults` 分别指定各组首选帧的下标，从 0 开始。中心准星可用 `lens: true` 加放大镜。
- `src/content/tactics.json` 角色 gear 列表可用道具 ID，尚无教学时填带 name 和 type 的对象，人数和道具数量自动汇总。构建时检查重复编号、报点、角色人数、道具阵营和地图引用。
- `src/content/knowledge.md` 存放知识笔记。站点和仓库公开，复盘仅保留入口。
- 所有内容文件由维护者审阅后提交，视为可信静态内容。请勿提交私人数据和未经授权的素材。

## 构建

Node.js 24，执行 `npm ci`，用 `npm run dev` 开发，`npm run build` 输出纯静态 dist。用 `npm run preview -- --port 4317` 启动构建预览，另开终端运行 `npm test`。测试在 Windows 使用 Edge，其余系统使用 Playwright Chromium。离线功能仅在生产构建、HTTPS 或 localhost 下启用。

推送 main 后由 GitHub Actions 部署至 Pages，默认基路径 /cs-playbook/。无需后端或外部 API。

## 来源

非官方玩家项目。Counter-Strike 2、地图场景、雷达图及徽章归 Valve 所有，图片取自 [MurkyYT/cs2-map-icons](https://github.com/MurkyYT/cs2-map-icons) 的 images/thumbs、images/radars 和 images 目录，仅作地图识别和教学示例。图标来自 Lucide，字体为 Barlow、Barlow Condensed、JetBrains Mono，许可见 [第三方声明](./public/third-party.txt)。

