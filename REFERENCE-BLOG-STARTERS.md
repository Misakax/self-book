# 博客项目调研与对照（2026-05-30）

这份清单对应你的原始诉求：参考市面常见博客方案，并结合 GitHub 成型项目做可落地选型。

## 1) 本项目最终采用

- **Next.js + Markdown + Cloudflare Pages + R2**
- 理由：
  - 代码与内容都可控，适合“个人私域”长期积累
  - 后续可平滑升级到鉴权、CMS、评论、搜索
  - 已完成本地可运行 + 可部署 + 可存储的 MVP

## 2) 市面主流可选方案（可替代）

- **Vercel Next.js Blog Starter（官方）**
  - 适合：希望快速从官方模板起步
  - 链接：[Vercel Blog Starter Kit](https://vercel.com/templates/blog/blog-starter-kit)
  - 源码：[next.js/examples/blog-starter](https://github.com/vercel/next.js/tree/canary/examples/blog-starter)

- **Astro Blog Starter（官方生态）**
  - 适合：极致静态性能、内容站为主
  - 链接：[Astro Blog Starter Theme](https://astro.build/themes/details/astro-blog-starter/)

- **Hugo + PaperMod**
  - 适合：纯静态、部署极简、速度优先
  - 链接：[PaperMod Theme](https://themes.gohugo.io/themes/hugo-papermod/)

- **Ghost（开源发布平台）**
  - 适合：更重视后台编辑、会员订阅、Newsletter
  - 源码：[TryGhost/Ghost](https://github.com/TryGhost/Ghost)

## 3) 为什么当前项目不切换到以上替代方案

- 你已经确认了 `Next.js + R2` 路线，并且当前代码已经围绕该路线实现了：
  - 4 板块结构
  - 日记公开/私密分类策略
  - 网页上传 + 命令行上传
  - 在线写作助手
  - Cloudflare Pages 部署文档与 CI

继续迭代当前仓库比迁移到新模板的风险更低、交付更快。
