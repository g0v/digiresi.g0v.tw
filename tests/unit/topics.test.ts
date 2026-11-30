import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DESCRIPTION_MAX, DESCRIPTION_MIN, charLength } from "../../src/lib/seo";
import { PAGES } from "../../src/lib/seo/pages";
import { HANDBOOK_FURTHER, TOPICS, topicPath, topicsOfPage } from "../../src/lib/seo/topics";

const HANDBOOK = path.resolve("src/content/handbook");
const handbookIds = (dir = HANDBOOK): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return handbookIds(full);
    return e.name.endsWith(".md") ? [path.relative(HANDBOOK, full).replace(/\.md$/, "")] : [];
  });

describe("topics (src/data/topics.yaml)", () => {
  const ids = handbookIds();

  it("lists only handbook pages that exist", () => {
    for (const t of TOPICS) for (const id of t.pages) expect(ids, `${t.id} → ${id}`).toContain(id);
  });

  it("gives every handbook page at least one topic", () => {
    const orphans = ids.filter((id) => topicsOfPage(id).length === 0);
    expect(orphans).toEqual([]);
  });

  it("has unique ids and definitions that fit a meta description", () => {
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      const n = charLength(t.def);
      expect(n, t.id).toBeGreaterThanOrEqual(DESCRIPTION_MIN);
      expect(n, t.id).toBeLessThanOrEqual(DESCRIPTION_MAX);
    }
  });

  it("gives every topic diverse further reading, including the crcolab.art entry", () => {
    for (const t of TOPICS) {
      expect(t.further.map((f) => f.url), t.id).toContain(`https://crcolab.art/topics/${t.id}/`);
      const hosts = new Set(t.further.map((f) => new URL(f.url).hostname));
      expect(hosts.size, `${t.id} further-reading hosts`).toBeGreaterThanOrEqual(3);
      for (const f of t.further) expect(f.title, f.url).toBeTruthy();
    }
  });

  it("keys handbook further reading by real pages, with titled absolute links", () => {
    for (const [id, links] of Object.entries(HANDBOOK_FURTHER)) {
      expect(ids, `handbook-further.yaml key ${id}`).toContain(id);
      for (const f of links) {
        expect(f.title, `${id} → ${f.url}`).toBeTruthy();
        expect(f.url, id).toMatch(/^https:\/\//);
      }
    }
  });

  it("registers the index and one page per topic in the SEO registry", () => {
    expect(PAGES["/topics/"]).toBeDefined();
    for (const t of TOPICS) expect(PAGES[topicPath(t.id)]?.description).toBe(t.def);
  });
});
