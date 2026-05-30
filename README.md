# 我的私域博客（MVP）

基于 `Next.js + Markdown + Cloudflare Pages + Cloudflare R2` 的个人博客骨架，已可本地运行并具备上线到 `*.pages.dev` 的条件。

## 已实现能力

- 四个板块：`过往随笔`、`照片存储`、`日记存储`、`技能文章`
- 每个板块带封面图，支持列表页与详情页
- Markdown 内容管理（目录：`/content/*`）
- 日记按分类控制：`public` 可见，`private` 在 MVP 阶段不公开
- 支持 `assetUrl` 引用 R2 附件
- 照片板块支持 `photos[]` 图集字段
- 网页上传工具：`/tools/upload`\n- 在线写作助手：`/tools/compose`
- 预留二期鉴权挂载点：`/src/proxy.ts`
- CI 自动校验：push/PR 自动跑 lint + build

## Frontmatter 规范

```yaml
title: "标题"
date: "2026-05-30"
summary: "摘要"
coverImage: "https://..."
category: "public" # public | private
tags: ["标签1", "标签2"]
status: "published" # draft | published
assetUrl: "https://pub-xxx.r2.dev/path/file.pdf" # 可选
photoDate: "2026-05-20" # 可选
photos: ["https://...", "https://..."] # 仅照片板块可选
```

## 本地开发

```bash
npm install
npm run dev
```

## 写作与内容发布

### 1) 一键新建文章

```bash
npm run new:post -- --section essays --title "我的新随笔"
```

可选参数：

- `--slug your-slug`
- `--category public|private`
- `--status draft|published`

### 2) 手动模板

模板路径：`content/_templates/post-template.md`

## R2 存储（放图片/附件）

### 环境变量

复制 `.env.example` 为 `.env.local`，填写：

- `R2_PUBLIC_URL`（例如 `https://pub-your-bucket-id.r2.dev`）
- `R2_BUCKET_NAME`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`

### 命令行上传

```bash
npm run r2:upload -- --file ./local/path/demo.pdf --key assets/demo.pdf
```

上传后会输出公网 URL，把它填进文章 frontmatter 的 `assetUrl` 即可。

### 网页上传（可选，不用命令行）\n\n访问 `/tools/upload`，选择文件后即可上传到 R2 并获取链接。\n\n- 默认上传目录：`assets`\n- 单文件限制：`25MB`（网页上传）\n- 超大文件建议继续使用命令行 `npm run r2:upload`\n\n### 在线写作助手\n\n访问 `/tools/compose`，填写标题、摘要、标签和正文后可：\n\n- 一键复制 Markdown\n- 一键下载 `.md` 文件\n\n然后把文件放到 `content/<section>/<slug>.md`，提交后即可发布。

## 部署到 Cloudflare Pages（随机子域名）

详细步骤见：`DEPLOY-CLOUDFLARE-PAGES.md`

首发完成后会得到：

- `https://<project-name>.pages.dev`

## 自动化与质检

```bash
npm run predeploy:check
npm run lint
npm run build
```

GitHub Actions 文件：`.github/workflows/ci.yml`\n\nCloudflare API 辅助命令：`cf:pages:create` / `cf:pages:sync-env` / `cf:pages:check`\n\n一键发布前校验：`npm run verify:release`（会依次执行 env 检查、lint、build）\n\n端到端冒烟测试：`npm run test:smoke`（验证首页/板块/工具页与日记私密 404 规则）\n\n总验收命令：`npm run acceptance:check`（目标审计 + 发布前校验 + 冒烟测试，并生成 `reports/acceptance-report.md`）

## 调研参考\n\n- 见 `REFERENCE-BLOG-STARTERS.md`（整理了市面主流博客项目与本仓库选型理由）\n\n## 下一阶段（可选）

- 给 `diary/private` 接入鉴权（Cloudflare Access / NextAuth）
- 接入在线 CMS（Decap/Keystatic/Payload）实现网页后台写作
- 增加站内搜索、RSS、评论系统





\n\n## 线上验收\n\n部署拿到 https://<project>.pages.dev 后执行：\n\n`ash\nnpm run check:live -- https://<project>.pages.dev\n`\n\n会自动检查首页、4 个板块、工具页，以及私密日记 404 规则。\n
\n\n## 发布助手\n\n先执行：`npm run env:init` 自动生成 `.env.local`（若不存在）。\n\n\n上线前可先执行：\n\n`ash\nnpm run release:ready\n`\n\n它会检查关键文件、.env.local 变量和下一步发布命令。\n

\n\n## 部署向导\n\n如果你不想手动编辑 .env.local，可运行：\n\n`ash\nnpm run deploy:wizard\n`\n\n它会交互式收集 Cloudflare/R2 参数并写入 .env.local。\n

## workers.dev 出现 Hello World 的处理

如果你看到 `https://<name>.workers.dev` 是 `Hello World`，说明部署的是 Worker 默认模板，而不是本博客应用。

你可以先用重定向 Worker 把旧域名指到博客：

1. 在 `wrangler.redirect.toml` 里把 `BLOG_URL` 改成你的真实博客地址（例如 `https://xxx.pages.dev`）
2. 执行：

```bash
npm run worker:deploy:redirect
```

这样访问 `workers.dev` 会自动跳转到你的博客页面。

## Worker 双模式入口（可选）

`workers.dev` 入口支持两种模式：

- 未配置 `BLOG_URL`：显示定制引导页（不再是 Hello World）
- 已配置 `BLOG_URL`：自动 302 跳转到你的正式博客

可在 `wrangler.redirect.toml` 配置：

- `BLOG_URL`: `https://xxx.pages.dev`
- `BLOG_NAME`: 入口页显示标题
\n\n### 一条命令设置 BLOG_URL\n\n`ash\nnpm run worker:set-blog -- https://<your-project>.pages.dev\nnpm run worker:deploy:redirect\n`\n
\n\n### 任意目录一键部署 Worker 重定向（Windows）\n\n如果你经常不在项目目录，可以直接运行：\n\n`powershell\npowershell -ExecutionPolicy Bypass -File D:\Desk\selfbook\scripts\deploy-worker-redirect.ps1 -BlogUrl https://<your-project>.pages.dev\n`\n\n脚本会自动切到项目目录并执行设置 + 部署。\n
\n\n> 说明：项目将 Next 构建输出目录设置为 .next-build，用于规避部分 Windows 环境中 .next 被系统锁文件占用导致的 EPERM。\n
\n\n> 构建说明：当前环境使用 
ext build --webpack，用于规避 Turbopack 在部分 Windows 设备上的文件锁 EPERM 问题。\n
\n\n## 一键上线（Windows）\n\n`powershell\npowershell -ExecutionPolicy Bypass -File D:\Desk\selfbook\scripts\go-live.ps1 -BlogUrl https://<your-project>.pages.dev\n`\n\n这个脚本会自动执行：env:init -> cceptance:check -> worker:set-blog -> worker:deploy:redirect -> check:live。\n
\n\n## Cloudflare 构建命令\n\n在 Cloudflare Pages 里把 Build command 改成：\n\n`ash\nnpm run build:cf\n`\n\n这个命令会在构建后自动清理 .next-build/cache，避免 25 MiB 单文件限制导致部署失败。\n

