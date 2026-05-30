import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryCard } from "@/components/EntryCard";
import { getSectionEntries, getSectionParams, isBlogSection, sectionCards } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSectionParams();
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const card = sectionCards.find((item) => item.key === section);

  if (!card) {
    return { title: "未找到板块" };
  }

  return {
    title: `${card.name} | 我的私域博客`,
    description: card.description,
  };
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;

  if (!isBlogSection(section)) {
    notFound();
  }

  const card = sectionCards.find((item) => item.key === section)!;
  const entries = await getSectionEntries(section);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-10">
      <header className="mb-8 space-y-4">
        <Link href="/" className="text-sm text-[var(--primary)] underline underline-offset-4">
          返回首页
        </Link>
        <h1 className="text-4xl font-bold" style={{ fontFamily: "var(--font-title)" }}>
          {card.name}
        </h1>
        <p className="max-w-2xl text-[var(--ink-soft)]">{card.description}</p>
      </header>

      {entries.length === 0 ? (
        <p className="rounded-2xl bg-card p-6 text-[var(--ink-soft)]">当前板块还没有已发布内容。</p>
      ) : (
        <section className="grid gap-6 md:grid-cols-2">
          {entries.map((entry) => (
            <EntryCard key={entry.slug} entry={entry} />
          ))}
        </section>
      )}
    </div>
  );
}
