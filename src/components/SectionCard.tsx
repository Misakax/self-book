import Image from "next/image";
import Link from "next/link";
import type { BlogSectionCard } from "@/lib/types";

export function SectionCard({ card }: { card: BlogSectionCard }) {
  return (
    <Link
      href={card.href}
      className="group overflow-hidden rounded-3xl bg-card shadow-[0_12px_40px_rgba(47,93,80,0.15)] transition hover:-translate-y-1"
    >
      <div className="relative h-44 w-full">
        <Image src={card.coverImage} alt={card.name} fill className="object-cover" />
      </div>
      <div className="space-y-3 p-6">
        <h2 className="text-2xl font-semibold" style={{ fontFamily: "var(--font-title)" }}>
          {card.name}
        </h2>
        <p className="text-sm leading-7 text-[var(--ink-soft)]">{card.description}</p>
        <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-4 py-1 text-xs text-[var(--primary)]">
          进入板块
        </span>
      </div>
    </Link>
  );
}

