import Link from "next/link";
import { sectionCards } from "@/lib/content";
import { SectionCard } from "@/components/SectionCard";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-14 sm:px-10">
      <header className="mb-12 space-y-5">
        <p className="inline-flex rounded-full bg-[var(--primary-soft)] px-4 py-1 text-xs uppercase tracking-[0.2em] text-[var(--primary)]">
          Personal Domain Blog
        </p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title)" }}>
          我的个人博客空间
        </h1>
        <p className="max-w-2xl text-base leading-8 text-[var(--ink-soft)]">
          这里是我的长期创作基地。包含随笔、照片、日记与技能文章，支持 Markdown 持续发布，并可接入 Cloudflare R2 存储更多图片与附件。
        </p>
        <nav className="flex flex-wrap gap-3 text-sm">
          {sectionCards.map((item) => (
            <Link key={item.key} href={item.href} className="rounded-full border border-[var(--primary)] px-4 py-2 text-[var(--primary)]">
              {item.name}
            </Link>
          ))}
          <Link href="/tools/upload" className="rounded-full bg-[var(--primary)] px-4 py-2 text-white">
            上传工具
          </Link>
          <Link href="/tools/compose" className="rounded-full border border-[var(--primary)] px-4 py-2 text-[var(--primary)]">
            写作助手
          </Link>
        </nav>
      </header>

      <main className="grid gap-6 md:grid-cols-2">
        {sectionCards.map((card) => (
          <SectionCard key={card.key} card={card} />
        ))}
      </main>
    </div>
  );
}
