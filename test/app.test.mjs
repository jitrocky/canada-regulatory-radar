import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const data = JSON.parse(readFileSync(new URL("../data/policies.json", import.meta.url)));
test("3 verified seed policies with official links", () => {
  assert.equal(data.policies.length, 3);
  for (const p of data.policies) {
    assert.match(p.source.url, /^https:\/\/(www\.canada\.ca|budget\.canada\.ca)\//);
    for (const lang of ["zh", "en", "fr"]) for (const k of ["title", "change", "licence", "business", "action"]) assert.ok(p.i18n[lang][k], `${p.id} ${lang} ${k}`);
  }
  assert.ok(JSON.stringify(data).includes("7,500") && JSON.stringify(data).includes("30,225") && JSON.stringify(data).includes("2027-01-08"));
});
