import { describe, expect, it } from "vitest";
import { buildCharacterRound, buildFillBlank, cleanVerseText, KIDS_CHARACTERS, KIDS_VERSES } from "@/lib/kids";

describe("kids content", () => {
  it("uses well-known characters that exist in the main game", () => {
    expect(KIDS_CHARACTERS.length).toBeGreaterThanOrEqual(12);
    expect(KIDS_CHARACTERS.map((c) => c.id)).toContain("noe");
  });

  it("has short, unique verse references", () => {
    const keys = KIDS_VERSES.map((v) => `${v.book} ${v.chapter}:${v.verse}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("strips acrostic titles inside verses", () => {
    expect(cleanVerseText("(Nun) : Tua palavra é lâmpada para os meus pés.")).toBe("Tua palavra é lâmpada para os meus pés.");
    expect(cleanVerseText("Jesus chorou.")).toBe("Jesus chorou.");
  });
});

describe("buildCharacterRound", () => {
  it("offers the right name and two others, with the two easiest clues", () => {
    const noe = KIDS_CHARACTERS.find((c) => c.id === "noe")!;
    const round = buildCharacterRound(noe);

    expect(round.options).toHaveLength(3);
    expect(round.options).toContain("Noé");
    expect(new Set(round.options).size).toBe(3);
    expect(round.clues).toEqual([noe.clues[2].text, noe.clues[3].text]);
  });
});

describe("buildFillBlank", () => {
  it("hides the longest meaningful word and keeps punctuation", () => {
    const round = buildFillBlank("O SENHOR é meu pastor, nada me faltará.", ["caminho", "palavra", "luz"])!;

    expect(round.answer).toBe("faltará");
    expect(round.display).toBe("O SENHOR é meu pastor, nada me ____.");
    expect(round.options).toHaveLength(3);
    expect(round.options).toContain("faltará");
  });

  it("returns null when there is nothing to hide or not enough options", () => {
    expect(buildFillBlank("Eu sou o que sou.", ["caminho", "palavra"])).toBeNull();
    expect(buildFillBlank("Jesus chorou.", ["luz"])).toBeNull();
  });
});
