import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Favorite } from "@/lib/types";

const post = vi.fn();
vi.mock("@/lib/api-client", () => ({ api: { post: (...args: unknown[]) => post(...args) } }));

const { syncLocalFavoritesToAccount } = await import("@/lib/user-library-api");

function favorite(id: string, verseNumber: number): Favorite {
  return {
    id,
    bibleVersionId: "v1",
    versionCode: "ONBV",
    bookId: "b1",
    bookSlug: "john",
    bookTitle: "João",
    chapterNumber: 3,
    verseNumber,
    createdAtUtc: "2026-11-29T00:00:00Z",
  };
}

describe("syncLocalFavoritesToAccount", () => {
  beforeEach(() => post.mockReset());

  it("sends each local favorite to the account", async () => {
    post.mockResolvedValue({});

    const done = await syncLocalFavoritesToAccount([favorite("a", 16), favorite("b", 17)]);

    expect(done).toEqual(["a", "b"]);
    expect(post).toHaveBeenCalledWith("/me/favorites", { bibleVersionId: "v1", bookId: "b1", chapterNumber: 3, verseNumber: 16 });
  });

  it("treats duplicates as already synced but keeps network failures for later", async () => {
    post
      .mockRejectedValueOnce({ response: { status: 400 } })
      .mockRejectedValueOnce(new Error("Network Error"));

    const done = await syncLocalFavoritesToAccount([favorite("dup", 16), favorite("offline", 17)]);

    expect(done).toEqual(["dup"]);
  });
});
