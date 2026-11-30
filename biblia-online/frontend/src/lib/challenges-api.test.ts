import { describe, expect, it } from "vitest";
import { challengePath, safeNextPath, shareText } from "@/lib/challenges-api";

describe("safeNextPath", () => {
  it("accepts internal paths", () => {
    expect(safeNextPath("/desafio/ABCD2345")).toBe("/desafio/ABCD2345");
  });

  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "desafio/X"])("rejects %s", (value) => {
    expect(safeNextPath(value)).toBeNull();
  });
});

describe("challenge links", () => {
  it("builds the path and the share text", () => {
    expect(challengePath("AB 1")).toBe("/desafio/AB%201");
    expect(shareText({ title: "Desafio de Ana", questionCount: 10 }, "https://x/desafio/A")).toBe(
      "Desafio de Ana: 10 perguntas da Bíblia. Será que você me vence? https://x/desafio/A",
    );
  });
});
