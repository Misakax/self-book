import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEntry, getEntryParams, isBlogSection, sectionCards } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getEntryParams();
}

export async function generateMetadata({ params }: { params: Promise<{ section: string; slug: string }> }): Promise<Metadata> {
  const { section, slug } = await params;

  if (!isBlogSection(section)) {
    return { title: "未找到文章" };
  }

  const entry = await getEntry(section, slug);

  if (!entry) {
    return { title: "未找到文章" };
  }

  return {
    title: `${entry.title} | 我的私域博客`,
    description: entry.summary,
  };
}

export default async function EntryPage({ params }: { params: Promise<{ section: string; slug: string }> }) {
  const { section, slug } = await params;

  if (!isBlogSection(section)) {
    notFound();
  }

  const entry = await getEntry(section, slug);

  if (!entry) {
    notFound();
  }

  const sectionLabel = sectionCards.find((item) => item.key === section)?.name ?? section;

  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-12 sm:px-10">
      <Link href={`/${section}`} className="text-sm text-[var(--primary)] underline underline-offset-4">
        返回{sectionLabel}
      </Link>
      <header className="mt-5 space-y-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">{entry.date}</p>
        <h1 className="text-4xl font-bold leading-tight" style={{ fontFamily: "var(--font-title)" }}>
          {entry.title}
        </h1>
        <p className="text-lg text-[var(--ink-soft)]">{entry.summary}</p>
      </header>

      <div className="relative my-8 h-64 w-full overflow-hidden rounded-2xl sm:h-80">
        <Image src={entry.coverImage} alt={entry.title} fill className="object-cover" />
      </div>

      <div className="prose-content" dangerouslySetInnerHTML={{ __html: entry.html }} />

      {entry.assetUrl ? (
        <p className="mt-8 rounded-xl bg-[var(--primary-soft)] p-4 text-sm text-[var(--primary)]">
          附件链接：
          <a href={entry.assetUrl} target="_blank" rel="noreferrer" className="underline">
            打开资源
          </a>
        </p>
      ) : null}

      {entry.section === "photos" && entry.photos?.length ? (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-semibold" style={{ fontFamily: "var(--font-title)" }}>
            图集
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {entry.photos.map((photo, index) => (
              <div key={photo} className="relative h-44 overflow-hidden rounded-xl">
                <Image src={photo} alt={`${entry.title}-${index + 1}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
