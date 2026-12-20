# AI Explorer

中文交互式 AI 课程。每节课都可以逐步播放、直接选步骤、调整参数和查看计算结果。首页从水果分类开始，把「红色程度」从 0.85 降到 0，观察预测如何从苹果变成橙子。

## 运行

使用 Node.js 22.17 或更新的受支持版本，包管理器为 pnpm 10.34.3。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm check` 检查 Svelte 和 TypeScript。`pnpm build` 生成生产构建，`pnpm preview` 本地预览构建结果。

## 选型

[Protocol Explorer](https://protocol-explorer-alpha.vercel.app/) 返回的 HTML 只有空的 `#app` 和无脚本提示。切换 HTTP 与 HTTPS 时，页面地址和文档加载时间均保持不变，符合客户端渲染 SPA 的行为。对教学最有价值的交互是让图示、播放进度和当前步骤的解释同步变化。

AI Explorer 使用 SvelteKit 3、Svelte 5、TypeScript 和 Vite 8。构建时为每节课预渲染 HTML，首屏就带有文字和 SVG 图示。加载脚本后由 SvelteKit 接管站内导航，切课无需整页刷新。课程地址可直接分享，重新打开时恢复默认参数和播放位置。浏览器只在 `localStorage` 中保存主题。

SVG 适合首版的小规模网络、曲线和词向量图。图形与 HTML 控件共享计算结果，交互在浏览器内完成。首版无需模型密钥、数据库或第三方推理服务。

## 界面与播放

参考站的桌面版本将目录、示意图、详情和数据流放在同一屏。本站沿用这四个区域，数据流对应可点击的计算表。图示与公式共用步骤编号和帧进度，参数变动时整张表同步重算。神经网络图中实线表示正权重，虚线表示负权重，零权重省略。

打开课程后循环播放。空格暂停或继续，方向键切换步骤，`F` 切换专注视图。选中目录步骤或表格行会单独演示该步并停在末帧。开启系统的减少动态效果后，默认暂停并直接显示每步的结果。

## 课程与实验边界

| 课程 | 地址 | 可以验证的现象 |
| --- | --- | --- |
| 神经网络 | `/` | 改变水果特征，观察手工权重的前馈网络如何计算类别概率 |
| 梯度下降 | `/gradient-descent` | 在平方损失上做五次更新，观察学习率过大时的发散 |
| 分词 | `/tokenization` | 对同一句话切换两种示例词表，比较最长匹配产生的编号序列 |
| 词嵌入 | `/embedding` | 比较人工设定的二维向量，观察夹角和余弦相似度 |
| 注意力机制 | `/attention` | 从预设的缩放点积分数计算 Softmax 权重及加权和 |
| 检索增强生成 | `/rag` | 使用模拟相关度和固定答句，观察检索门槛如何影响资料的可用性 |

## 部署到 Vercel

在 Vercel 导入包含代码和 `pnpm-lock.yaml` 的 Git 仓库。项目根目录使用仓库根目录，框架选择 SvelteKit，构建命令使用 `pnpm build`，输出目录使用框架默认值。`vite.config.ts` 已配置官方 `@sveltejs/adapter-vercel`。本地构建后可以在 `.vercel/output/static/` 检查六个 HTML 页面。

也可以在有 Vercel 账号权限的终端从项目根目录运行 `pnpm dlx vercel` 创建预览部署。确认预览环境下直接打开和刷新 `/attention` 都正常后，再用 `pnpm dlx vercel --prod` 发布生产环境。

## 添加课程

1. 在 `src/lib/lessons.ts` 中定义唯一标识、路径、中文和英文名称、实验说明及控件。路由和预渲染入口会从课程表生成。
2. 在 `src/lib/simulations.ts` 中实现计算函数，返回图示数据、实验结果和步骤讲解，并注册到 `simulate`。
3. 在 `src/lib/Diagram.svelte` 中用 `step` 和 `fraction` 绘制动画。播放器、计算表和搜索可直接复用。
4. 执行 `pnpm check` 和 `pnpm build`，在浏览器中检查默认值、参数边界、逐步播放及窄屏显示。
