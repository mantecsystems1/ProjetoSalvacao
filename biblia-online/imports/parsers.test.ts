import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BibleParsers, VersionMetadata } from "./parsers";

const metadata: VersionMetadata = {
  code: "TEST",
  name: "Test Bible",
  languageCode: "pt",
  licenseName: "Test License",
  source: "Test Source",
  copyright: "Test copyright",
  attributionRequired: true,
  shareAlikeRequired: false,
  allowCommercialUse: true,
  allowDerivatives: true,
};

describe("BibleParsers.parseUSFM", () => {
  it("ignores encoding metadata instead of treating it as a book id", () => {
    const verses = BibleParsers.parseUSFM(
      [
        "\\id GEN",
        "\\ide UTF-8",
        "\\c 1",
        "\\v 1 No princípio criou Deus os céus e a terra.",
      ].join("\n"),
      metadata,
    );

    assert.equal(verses.length, 1);
    assert.equal(verses[0].bookSlug, "genesis");
    assert.equal(verses[0].chapter, 1);
    assert.equal(verses[0].number, 1);
  });

  it("keeps verse continuation paragraphs with the current verse", () => {
    const verses = BibleParsers.parseUSFM(
      [
        "\\id JHN",
        "\\c 3",
        "\\v 16 Porque Deus tanto amou o mundo",
        "\\p que deu o seu Filho unigênito.",
      ].join("\n"),
      metadata,
    );

    assert.equal(verses.length, 1);
    assert.equal(verses[0].text, "Porque Deus tanto amou o mundo que deu o seu Filho unigênito.");
  });

  it("removes notes and word-level USFM markers from verse text", () => {
    const verses = BibleParsers.parseUSFM(
      [
        "\\id ROM",
        "\\c 1",
        "\\v 1 \\w Paulo|lemma=\"paulos\"\\w*, servo \\f + \\ft nota\\f* de Cristo.",
      ].join("\n"),
      metadata,
    );

    assert.equal(verses.length, 1);
    assert.equal(verses[0].text, "Paulo, servo de Cristo.");
  });

  it("drops verses whose only content is a footnote", () => {
    const verses = BibleParsers.parseUSFM(
      [
        "\\id ACT",
        "\\c 28",
        "\\v 28 Seja-vos pois notório que esta salvação de Deus é enviada aos gentios.",
        "\\v 29  \\f + \\fr 28:29 \\ft N4 não contém todo o versículo 29 \\f*",
        "\\v 30 E Paulo ficou dois anos inteiros em sua própria casa alugada.",
      ].join("\n"),
      metadata,
    );

    assert.deepEqual(verses.map((verse) => verse.number), [28, 30]);
  });
});
