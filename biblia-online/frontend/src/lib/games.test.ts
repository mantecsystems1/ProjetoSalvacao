import { describe, expect, it } from "vitest";
import {
  isCorrectOrder,
  isDue,
  maskWords,
  newMemorizeItem,
  recallScore,
  REVIEW_INTERVAL_DAYS,
  reviewItem,
  shuffleWords,
} from "@/lib/games";

const words = "O SENHOR é meu pastor, nada me faltará.".split(" ");

describe("shuffleWords", () => {
  it("keeps the same words but never the original order", () => {
    for (let i = 0; i < 20; i++) {
      const shuffled = shuffleWords(words);
      expect([...shuffled].sort()).toEqual([...words].sort());
      expect(shuffled.join(" ")).not.toBe(words.join(" "));
    }
  });

  it("returns short lists unchanged", () => {
    expect(shuffleWords(["Amém"])).toEqual(["Amém"]);
  });
});

describe("isCorrectOrder", () => {
  it("ignores case, accents and punctuation", () => {
    expect(isCorrectOrder("o senhor e meu pastor nada me faltara".split(" "), words)).toBe(true);
    expect(isCorrectOrder("meu senhor é o pastor, nada me faltará.".split(" "), words)).toBe(false);
  });
});

describe("maskWords", () => {
  const text = "Porque Deus amou o mundo de tal maneira que deu o seu Filho";

  it("hides nothing at 0 and everything at 1", () => {
    expect(maskWords(text, 0)).toBe(text);
    expect(maskWords(text, 1)).not.toMatch(/\p{L}/u);
  });

  it("only adds blanks as the ratio grows", () => {
    const half = maskWords(text, 0.5).split(" ");
    const most = maskWords(text, 0.8).split(" ");
    half.forEach((word, i) => {
      if (word.includes("_")) expect(most[i]).toContain("_");
    });
  });
});

describe("recallScore", () => {
  it("scores word by word, ignoring punctuation and accents", () => {
    expect(recallScore("O SENHOR é meu pastor, nada me faltará.", "o senhor e meu pastor nada me faltara")).toBe(1);
    expect(recallScore("O SENHOR é meu pastor", "o senhor meu pastor")).toBeCloseTo(0.4);
  });
});

describe("spaced review", () => {
  const now = new Date("2026-11-29T12:00:00Z");

  it("moves forward through the intervals and marks the verse as memorized at the end", () => {
    let item = newMemorizeItem("1", "Salmos 23:1", "O SENHOR é meu pastor", now);
    expect(isDue(item, now)).toBe(true);

    for (const days of REVIEW_INTERVAL_DAYS) {
      item = reviewItem(item, true, now);
      expect(Date.parse(item.dueAt) - now.getTime()).toBe(days * 86_400_000);
    }
    expect(item.memorized).toBe(true);
    expect(isDue(item, now)).toBe(false);
  });

  it("goes back to the start after a miss", () => {
    const item = reviewItem(reviewItem(newMemorizeItem("1", "r", "t", now), true, now), false, now);
    expect(item.step).toBe(0);
    expect(Date.parse(item.dueAt) - now.getTime()).toBe(86_400_000);
  });
});
