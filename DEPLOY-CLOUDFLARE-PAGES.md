# Cloudflare Pages 部署清单（MVP）

## A. 推送代码

1. 在本地提交：
   - `git add .`
   - `git commit -m "feat: personal blog mvp"`
2. 创建 GitHub 仓库并推送。

## B. Cloudflare Pages 创建项目（推荐稳定方案）

1. 打开 Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages**。
2. 选择 **Connect to Git**，授权并选择你的仓库。
3. 构建配置：
   - Framework preset: `Next.js`
   - Build command: `npm run build`
   - Node version: `>=20`
4. 点击 Deploy。

> 说明：当前项目使用 Next.js 16，Cloudflare 的 `next-on-pages` 工具链尚未稳定支持该版本，推荐优先使用官方 Git 集成部署。

## C. 配置环境变量

在 Pages 项目 -> **Settings** -> **Environment variables** 中添加：

- `R2_PUBLIC_URL`
- `R2_BUCKET_NAME`
- `R2_ACCOUNT_ID`
- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`

## D. 首次可访问验证

部署完成后获取默认域名：

- `https://<project-name>.pages.dev`

检查：

1. 首页可打开
2. 4 个板块可进入
3. 日记仅显示 `public` 分类
4. 任一带 `assetUrl` 的文章可打开附件链接
5. `/tools/upload` 可正常上传文件

## E. 后续发布流程

1. 本地写作：`npm run new:post -- --section skills --title "xxx"`
2. 本地质检：`npm run lint && npm run build`
3. 提交并 push 到 GitHub
4. Cloudflare Pages 自动触发部署

## F. 可选：用 API 辅助创建与配置 Pages

先在本地配置 `.env.local`：

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_PAGES_PROJECT`
- `CLOUDFLARE_PRODUCTION_BRANCH`（可选，默认 `main`）
- 以及 R2 相关 5 个变量

然后执行：

- `npm run cf:pages:create`（创建项目，若已存在会直接提示）
- `npm run cf:pages:sync-env`（把 R2 变量同步到 preview + production）
- `npm run cf:pages:check`（查看项目状态）

> 注意：Git 仓库连接授权仍建议在 Cloudflare Dashboard 完成，这是最稳定的方式。
