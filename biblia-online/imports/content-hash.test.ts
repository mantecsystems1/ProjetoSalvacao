import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { describe, it } from "node:test";
import { computeContentHash } from "./content-hash";
import type { VersionMetadata } from "./parsers";

const metadata: VersionMetadata = {
  code: "TEST",
  name: "Test Bible",
  languageCode: "pt-BR",
  licenseName: "Test License",
  source: "Test Source",
  copyright: "Test copyright",
  attributionRequired: true,
  shareAlikeRequired: false,
  allowCommercialUse: true,
  allowDerivatives: true,
};

function folderWith(files: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "biblia-hash-"));
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), content);
  return dir;
}

describe("computeContentHash", () => {
  it("is stable regardless of file listing order", () => {
    const dir = folderWith({ "a.usfm": "\\v 1 A", "b.usfm": "\\v 1 B" });

    assert.equal(
      computeContentHash(metadata, dir, ["a.usfm", "b.usfm"]),
      computeContentHash(metadata, dir, ["b.usfm", "a.usfm"]),
    );
  });

  it("changes when a verse text changes", () => {
    const before = folderWith({ "a.usfm": "\\v 1 No princípio" });
    const after = folderWith({ "a.usfm": "\\v 1 No princípio era" });

    assert.notEqual(computeContentHash(metadata, before, ["a.usfm"]), computeContentHash(metadata, after, ["a.usfm"]));
  });

  it("changes when the license metadata changes", () => {
    const dir = folderWith({ "a.usfm": "\\v 1 A" });

    assert.notEqual(
      computeContentHash(metadata, dir, ["a.usfm"]),
      computeContentHash({ ...metadata, licenseName: "Outra licença" }, dir, ["a.usfm"]),
    );
  });
});
