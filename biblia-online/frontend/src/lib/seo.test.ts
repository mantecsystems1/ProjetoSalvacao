import { describe, expect, it } from "vitest";
import { buildArticleSchema, buildChapterDescription, buildSchemaBreadcrumbList, getCanonicalUrl } from "@/lib/seo";

describe("getCanonicalUrl", () => {
  it("joins the site URL and the path without doubling the slash", () => {
    expect(getCanonicalUrl("/genesis/1")).toBe("https://biblia.example.com/genesis/1");
  });
});

describe("buildChapterDescription", () => {
  it("uses the first two non-empty verses as the snippet", () => {
    const text = buildChapterDescription("João", 3, "Bíblia Livre", ["", "Primeiro.", "Segundo.", "Terceiro."]);

    expect(text).toBe("Leia João 3 na versão Bíblia Livre. Primeiro. Segundo....");
  });

  it("has no trailing ellipsis when there are no verses", () => {
    expect(buildChapterDescription("João", 3, "BLIVRE", [])).toBe("Leia João 3 na versão BLIVRE. ");
  });
});

describe("buildSchemaBreadcrumbList", () => {
  it("numbers the items from 1 and makes their URLs absolute", () => {
    const list = buildSchemaBreadcrumbList([
      { label: "Início", href: "/" },
      { label: "Gênesis", href: "/genesis" },
    ]);

    expect(list.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Início", item: "https://biblia.example.com/" },
      { "@type": "ListItem", position: 2, name: "Gênesis", item: "https://biblia.example.com/genesis" },
    ]);
  });
});

describe("buildArticleSchema", () => {
  it("produces a schema.org Article", () => {
    const schema = buildArticleSchema({
      url: "https://biblia.example.com/genesis/1",
      title: "Gênesis 1",
      description: "desc",
      breadcrumb: [],
      section: "Gênesis",
    });

    expect(schema["@type"]).toBe("Article");
    expect(schema.articleSection).toBe("Gênesis");
  });
});
