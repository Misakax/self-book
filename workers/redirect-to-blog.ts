export interface Env {
  BLOG_URL?: string;
  BLOG_NAME?: string;
}

function renderHoldingPage(blogName: string): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${blogName}</title>
  <style>
    :root { color-scheme: light; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
      background: radial-gradient(circle at 20% 20%, #e9f8f2 0%, transparent 38%),
                  radial-gradient(circle at 90% 0%, #f9f2de 0%, transparent 40%),
                  #f8f7f2;
      color: #1f2d3d;
    }
    .card {
      width: min(760px, calc(100vw - 40px));
      background: #fff;
      border-radius: 22px;
      box-shadow: 0 12px 36px rgba(31, 45, 61, 0.12);
      padding: 28px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 30px;
      line-height: 1.2;
    }
    p {
      margin: 0;
      line-height: 1.8;
      color: #4b5c6f;
    }
    .tip {
      margin-top: 18px;
      border-radius: 14px;
      background: #f3f9f6;
      color: #2f5d50;
      padding: 12px 14px;
      font-size: 14px;
    }
    code {
      font-family: ui-monospace, Menlo, Consolas, monospace;
      font-size: 13px;
      background: #eef2f7;
      border-radius: 6px;
      padding: 2px 6px;
      color: #334155;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>${blogName}</h1>
    <p>博客入口已就绪。当前站点正在等待绑定正式博客地址，完成后此域名将自动跳转到你的博客主页。</p>
    <div class="tip">运维提示：在 Worker 变量里设置 <code>BLOG_URL</code>（例如 <code>https://xxx.pages.dev</code>）即可启用自动跳转。</div>
  </main>
</body>
</html>`;
}

const redirectWorker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const target = (env.BLOG_URL || "").trim();
    const blogName = (env.BLOG_NAME || "我的个人博客").trim();

    if (!target) {
      return new Response(renderHoldingPage(blogName), {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    const incoming = new URL(request.url);
    const base = new URL(target);
    base.pathname = incoming.pathname;
    base.search = incoming.search;

    return Response.redirect(base.toString(), 302);
  },
};

export default redirectWorker;
