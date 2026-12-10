import assert from "node:assert/strict";
import { test } from "node:test";
import { asChapterKind, CHAPTER_KINDS, storyChapters } from "../src/lib/walkthrough.ts";

test("every supported category kind round-trips; unknown values fall back to story", () => {
  assert.deepEqual(CHAPTER_KINDS, ["story", "side", "random", "activity", "collectible"]);
  for (const kind of CHAPTER_KINDS) assert.equal(asChapterKind(kind), kind);
  assert.equal(asChapterKind(null), "story");
  assert.equal(asChapterKind("bonus"), "story");
});

test("random events and activities never drive Next up or auto-advance", () => {
  const sections = [
    { id: "c1", kind: "story", items: [{ id: "a" }] },
    { id: "r", kind: "random", items: [{ id: "b" }] },
    { id: "act", kind: "activity", items: [{ id: "c" }] },
    { id: "c2", kind: "story", items: [{ id: "d" }] },
  ];
  assert.deepEqual(storyChapters(sections).map((s) => s.id), ["c1", "c2"]);
});
