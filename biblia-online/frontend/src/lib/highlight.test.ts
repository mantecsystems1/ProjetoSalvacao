import { describe, expect, it } from "vitest";
import { splitMarked } from "@/lib/highlight";

describe("splitMarked", () => {
  it("separates marked and plain parts in order", () => {
    expect(splitMarked("Deus é <mark>amor</mark> e <mark>luz</mark>.")).toEqual([
      { text: "Deus é ", marked: false },
      { text: "amor", marked: true },
      { text: " e ", marked: false },
      { text: "luz", marked: true },
      { text: ".", marked: false },
    ]);
  });

  it("returns the whole text when nothing is marked", () => {
    expect(splitMarked("sem destaque")).toEqual([{ text: "sem destaque", marked: false }]);
  });

  it("keeps any other tag as plain text", () => {
    expect(splitMarked("<script>x</script> <mark>fé</mark>")).toEqual([
      { text: "<script>x</script> ", marked: false },
      { text: "fé", marked: true },
    ]);
  });
});
