import { describe, expect, it } from "vitest";
import { CHARACTERS, isCorrectGuess, normalizeName, pickCharacter, pointsForClue } from "@/data/characters";

// Slugs que o importador usa (BOOK_MAP em imports/importer.ts).
const KNOWN_SLUGS = new Set([
  "genesis", "exodus", "numbers", "joshua", "judges", "ruth", "1-samuel", "2-samuel", "1-kings", "2-kings",
  "nehemiah", "esther", "job", "psalms", "daniel", "jonah", "matthew", "luke", "john", "acts",
]);

describe("CHARACTERS data", () => {
  it("has at least 30 characters with unique ids and names", () => {
    expect(CHARACTERS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(CHARACTERS.length);
    expect(new Set(CHARACTERS.map((c) => normalizeName(c.name))).size).toBe(CHARACTERS.length);
  });

  it("gives every character 4 clues with a valid reference", () => {
    for (const character of CHARACTERS) {
      expect(character.clues).toHaveLength(4);
      for (const clue of character.clues) {
        expect(KNOWN_SLUGS.has(clue.book), `${character.id}: ${clue.book}`).toBe(true);
        expect(clue.chapter).toBeGreaterThan(0);
        expect(clue.verse).toBeGreaterThan(0);
        expect(clue.text.length).toBeGreaterThan(10);
      }
    }
  });

  it("never gives the answer away in the first clue", () => {
    for (const character of CHARACTERS) {
      const first = normalizeName(character.clues[0].text);
      expect(first.split(" "), character.id).not.toContain(normalizeName(character.name).split(" ")[0]);
    }
  });
});

describe("isCorrectGuess", () => {
  const paulo = CHARACTERS.find((c) => c.id === "paulo")!;
  const moises = CHARACTERS.find((c) => c.id === "moises")!;

  it("accepts the name and aliases ignoring case, accents and spaces", () => {
    expect(isCorrectGuess("  paulo ", paulo)).toBe(true);
    expect(isCorrectGuess("SAULO DE TARSO", paulo)).toBe(true);
    expect(isCorrectGuess("moises", moises)).toBe(true);
    expect(isCorrectGuess("Moisés!", moises)).toBe(true);
  });

  it("rejects other names and empty guesses", () => {
    expect(isCorrectGuess("Pedro", paulo)).toBe(false);
    expect(isCorrectGuess("   ", paulo)).toBe(false);
  });
});

describe("scoring and picking", () => {
  it("gives 4 points on the first clue down to 1 on the last", () => {
    expect([0, 1, 2, 3].map(pointsForClue)).toEqual([4, 3, 2, 1]);
  });

  it("avoids recently played characters", () => {
    const recent = CHARACTERS.slice(1).map((c) => c.id);
    expect(pickCharacter(recent).id).toBe(CHARACTERS[0].id);
  });
});
