import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STORIES } from "@/data/stories";
import { COLORING_PAGES, COLORING_PALETTE } from "@/data/coloring";

const publicDir = path.resolve(__dirname, "../../public");

describe("stories", () => {
  it("have unique ids, 3 short pages, a question and a passage", () => {
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
    for (const story of STORIES) {
      expect(story.pages.length, story.id).toBeGreaterThanOrEqual(3);
      for (const p of story.pages) expect(p.length, story.id).toBeLessThan(220);
      expect(story.question.endsWith("?"), story.id).toBe(true);
      expect(story.passage.chapter).toBeGreaterThan(0);
    }
  });

  it("point to an image that exists and to its Wikimedia Commons page", () => {
    for (const story of STORIES) {
      expect(fs.existsSync(path.join(publicDir, story.image)), story.image).toBe(true);
      expect(story.credit.url).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      // Domínio público nos EUA: publicado antes de 1930.
      expect(story.credit.year).toBeLessThan(1930);
    }
  });
});

describe("coloring pages", () => {
  it("have unique region ids per page and valid paths", () => {
    for (const page of COLORING_PAGES) {
      const ids = page.regions.map((r) => r.id);
      expect(new Set(ids).size, page.id).toBe(ids.length);
      for (const region of page.regions) expect(region.d, `${page.id}/${region.id}`).toMatch(/^M/);
    }
  });

  it("offer a palette with white to erase", () => {
    expect(COLORING_PALETTE).toContain("#ffffff");
  });
});
