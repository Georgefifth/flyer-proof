import test from "node:test";
import assert from "node:assert/strict";
import { compare } from "./proof.js";
test("selective correction preserves prose and equivalent time", () => {
  const source = "Room 209\nAccess: access@example.org\n2–4 PM";
  const draft = "Room 290, 2 to 4 pm. Come early!";
  const { findings } = compare(source, draft);
  assert.equal(findings.length, 2);
  assert.equal(findings[1].updated, "Room 209, 2 to 4 pm. Come early!");
  assert.equal(compare(source, findings[1].updated).findings.length, 1);
});
test("ambiguous room is left to the editor", () =>
  assert.ok(compare("Room 25 and Room 34", "Room 12").findings[0].ambiguous));
