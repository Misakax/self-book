import Image from "next/image";
import Link from "next/link";
import type { BlogEntry } from "@/lib/types";

export function EntryCard({ entry }: { entry: BlogEntry }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-card shadow-[0_6px_24px_rgba(15,23,42,0.08)]">
      <div className="relative h-52 w-full">
        <Image src={entry.coverImage} alt={entry.title} fill className="object-cover" />
      </div>
      <div className="space-y-3 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--ink-soft)]">{entry.date}</p>
        <h2 className="text-xl font-semibold" style={{ fontFamily: "var(--font-title)" }}>
          <Link href={`/${entry.section}/${entry.slug}`}>{entry.title}</Link>
        </h2>
        <p className="text-sm leading-7 text-[var(--ink-soft)]">{entry.summary}</p>
        <div className="flex flex-wrap gap-2">
          {entry.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs text-[var(--primary)]">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

