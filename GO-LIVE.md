# 一键上线清单（从当前状态到可访问）

你现在已经有完整博客代码。下面只做最后发布动作。

## 1) 先部署博客本体（Pages）

在 Cloudflare Dashboard：

1. Workers & Pages -> Create -> Pages
2. Connect to Git（选你的 selfbook 仓库）
3. 构建设置：
   - Framework preset: `Next.js`
   - Build command: `npm run build`
4. 点击 Deploy
5. 记下生成的地址：`https://<your-project>.pages.dev`

## 2) 把 workers.dev 从 Hello World 切到博客

把 `<your-project>.pages.dev` 替换成真实地址，然后执行：

```powershell
powershell -ExecutionPolicy Bypass -File D:\Desk\selfbook\scripts\deploy-worker-redirect.ps1 -BlogUrl https://<your-project>.pages.dev
```

成功后，访问你现有的 `workers.dev` 会自动跳转到博客。

## 3) 线上验收（自动）

```powershell
cd D:\Desk\selfbook
npm run check:live -- https://<your-project>.pages.dev
```

全部 PASS 即上线完成。

## 4) 如果第 3 步失败

- 确认 Pages 部署是 `Success`
- 确认 pages.dev 在浏览器可打开
- 再次运行：

```powershell
cd D:\Desk\selfbook
npm run worker:set-blog -- https://<your-project>.pages.dev
npm run worker:deploy:redirect
npm run check:live -- https://<your-project>.pages.dev
```
