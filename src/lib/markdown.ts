import type { TocItem } from "@/types/docs";

/**
 * Generates GitHub-compatible heading slugs matching rehype-slug (github-slugger)
 * for ASCII + Unicode (Chinese) headings.
 */
export function slugifyHeading(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const items: TocItem[] = [];
  const counts = new Map<string, number>();
  let inCodeBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+?)\s*#*$/.exec(trimmed);
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const text = match[2].replace(/[`*_~]/g, "").trim();
    const baseId = slugifyHeading(text);
    if (!baseId) continue;

    const seen = counts.get(baseId) ?? 0;
    counts.set(baseId, seen + 1);
    const id = seen === 0 ? baseId : `${baseId}-${seen}`;

    items.push({ id, text, level });
  }

  return items;
}

export function estimateReadingMinutes(markdown: string): number {
  const plain = markdown.replace(/```[\s\S]*?```/g, " ").replace(/[#*_`>-]/g, " ");
  const cjkChars = (plain.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = (plain.match(/[A-Za-z0-9_]+/g) || []).length;
  const minutes = Math.ceil(cjkChars / 380 + words / 200);
  return Math.max(1, minutes);
}
