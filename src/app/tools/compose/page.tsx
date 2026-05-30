"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Section = "essays" | "photos" | "diary" | "skills";

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function ComposeToolPage() {
  const [section, setSection] = useState<Section>("essays");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [coverImage, setCoverImage] = useState(
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
  );
  const [category, setCategory] = useState<"public" | "private">("public");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [tags, setTags] = useState("标签1, 标签2");
  const [assetUrl, setAssetUrl] = useState("");
  const [body, setBody] = useState("## 背景\n\n## 正文\n\n## 结论");

  const date = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const slug = useMemo(() => slugify(title || "未命名文章"), [title]);

  const markdown = useMemo(() => {
    const tagLines = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `  - ${t}`)
      .join("\n");

    return `---\ntitle: "${title || "请填写标题"}"\ndate: "${date}"\nsummary: "${summary || "请填写摘要"}"\ncoverImage: "${coverImage}"\ncategory: "${category}"\ntags:\n${tagLines || "  - 标签"}\nstatus: "${status}"\nassetUrl: "${assetUrl}"\n---\n\n${body}\n`;
  }, [title, date, summary, coverImage, category, tags, status, assetUrl, body]);

  async function copyMarkdown() {
    await navigator.clipboard.writeText(markdown);
    alert("Markdown 已复制。请粘贴到 content/对应板块/slug.md");
  }

  function downloadMarkdown() {
    const file = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-10">
      <Link href="/" className="text-sm text-[var(--primary)] underline underline-offset-4">
        返回首页
      </Link>
      <h1 className="mt-5 text-4xl font-bold" style={{ fontFamily: "var(--font-title)" }}>
        在线写作助手
      </h1>
      <p className="mt-4 text-[var(--ink-soft)]">
        像写公众号一样先在网页里组织内容，再一键复制/下载 Markdown，放到内容目录后发布。
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl bg-card p-6 shadow-[0_6px_24px_rgba(15,23,42,0.08)]">
          <div>
            <label className="text-sm font-semibold">板块</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as Section)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2"
            >
              <option value="essays">过往随笔</option>
              <option value="photos">照片存储</option>
              <option value="diary">日记存储</option>
              <option value="skills">技能文章</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold">标题</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="text-sm font-semibold">摘要</label>
            <input value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="text-sm font-semibold">封面图 URL</label>
            <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold">分类</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as "public" | "private")} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2">
                <option value="public">public</option>
                <option value="private">private</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold">状态</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2">
                <option value="draft">draft</option>
                <option value="published">published</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold">标签（逗号分隔）</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="text-sm font-semibold">附件 URL（可选）</label>
            <input value={assetUrl} onChange={(e) => setAssetUrl(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div>
            <label className="text-sm font-semibold">正文</label>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2" />
          </div>
          <div className="rounded-xl bg-[var(--primary-soft)] p-3 text-xs text-[var(--primary)]">
            目标路径建议：content/{section}/{slug}.md
          </div>
        </section>

        <section className="space-y-4 rounded-2xl bg-card p-6 shadow-[0_6px_24px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font-title)" }}>
              预览 Markdown
            </h2>
            <div className="flex gap-2">
              <button onClick={copyMarkdown} className="rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white">
                复制
              </button>
              <button onClick={downloadMarkdown} className="rounded-full border border-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary)]">
                下载 .md
              </button>
            </div>
          </div>
          <pre className="max-h-[700px] overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{markdown}</pre>
        </section>
      </div>
    </div>
  );
}
