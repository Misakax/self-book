import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";
import type { BlogEntry, BlogSection, BlogSectionCard, EntryFrontmatter } from "./types";

const contentRoot = path.join(process.cwd(), "content");

export const sectionCards: BlogSectionCard[] = [
  {
    key: "essays",
    name: "过往随笔",
    description: "记录那些闪过脑海的想法、复盘与生活观察。",
    coverImage:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    href: "/essays",
  },
  {
    key: "photos",
    name: "照片存储",
    description: "旅行、街头与日常的影像归档，可以持续补充图集。",
    coverImage:
      "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80",
    href: "/photos",
  },
  {
    key: "diary",
    name: "日记存储",
    description: "沉淀更私人的长期记录，MVP 仅公开 public 分类。",
    coverImage:
      "https://images.unsplash.com/photo-1474623809196-26c1d33457cc?auto=format&fit=crop&w=1200&q=80",
    href: "/diary",
  },
  {
    key: "skills",
    name: "技能文章",
    description: "把技能经验写成可复用的文档，后续持续迭代。",
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    href: "/skills",
  },
];

const sections = new Set<BlogSection>(["essays", "photos", "diary", "skills"]);

function readDir(section: BlogSection): string[] {
  const sectionPath = path.join(contentRoot, section);
  if (!fs.existsSync(sectionPath)) {
    return [];
  }
  return fs.readdirSync(sectionPath).filter((name) => name.endsWith(".md"));
}

function assertFrontmatter(section: BlogSection, slug: string, data: unknown): EntryFrontmatter {
  const raw = data as Partial<EntryFrontmatter>;
  const required = ["title", "date", "summary", "coverImage", "category", "tags", "status"] as const;

  for (const key of required) {
    if (raw[key] === undefined || raw[key] === null) {
      throw new Error(`Missing frontmatter '${key}' in ${section}/${slug}`);
    }
  }

  if (!Array.isArray(raw.tags)) {
    throw new Error(`Frontmatter 'tags' must be array in ${section}/${slug}`);
  }

  return {
    title: raw.title as string,
    date: raw.date as string,
    summary: raw.summary as string,
    coverImage: raw.coverImage as string,
    category: raw.category as "public" | "private",
    tags: raw.tags,
    status: raw.status as "draft" | "published",
    assetUrl: raw.assetUrl,
    photoDate: raw.photoDate,
    photos: raw.photos,
  };
}

async function parseFile(section: BlogSection, filename: string): Promise<BlogEntry> {
  const slug = filename.replace(/\.md$/, "");
  const fullPath = path.join(contentRoot, section, filename);
  const source = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(source);
  const frontmatter = assertFrontmatter(section, slug, data);
  const rendered = await remark().use(html).process(content);

  return {
    ...frontmatter,
    slug,
    section,
    html: rendered.toString(),
  };
}

export async function getSectionEntries(section: BlogSection): Promise<BlogEntry[]> {
  const filenames = readDir(section);
  const list = await Promise.all(filenames.map((name) => parseFile(section, name)));

  return list
    .filter((entry) => entry.status === "published")
    .filter((entry) => (section === "diary" ? entry.category === "public" : true))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export async function getEntry(section: BlogSection, slug: string): Promise<BlogEntry | null> {
  if (!sections.has(section)) {
    return null;
  }

  const filename = `${slug}.md`;
  if (!readDir(section).includes(filename)) {
    return null;
  }

  const entry = await parseFile(section, filename);

  if (entry.status !== "published") {
    return null;
  }

  if (section === "diary" && entry.category === "private") {
    return null;
  }

  return entry;
}

export function getSectionParams(): Array<{ section: BlogSection }> {
  return sectionCards.map((item) => ({ section: item.key }));
}

export async function getEntryParams(): Promise<Array<{ section: BlogSection; slug: string }>> {
  const pairs: Array<{ section: BlogSection; slug: string }> = [];

  for (const card of sectionCards) {
    const entries = await getSectionEntries(card.key);
    for (const entry of entries) {
      pairs.push({ section: card.key, slug: entry.slug });
    }
  }

  return pairs;
}

export function isBlogSection(value: string): value is BlogSection {
  return sections.has(value as BlogSection);
}
