export type BlogSection = "essays" | "photos" | "diary" | "skills";
export type EntryCategory = "public" | "private";

export type EntryFrontmatter = {
  title: string;
  date: string;
  summary: string;
  coverImage: string;
  category: EntryCategory;
  tags: string[];
  status: "draft" | "published";
  assetUrl?: string;
  photoDate?: string;
  photos?: string[];
};

export type BlogEntry = EntryFrontmatter & {
  slug: string;
  section: BlogSection;
  html: string;
};

export type BlogSectionCard = {
  key: BlogSection;
  name: string;
  description: string;
  coverImage: string;
  href: string;
};

