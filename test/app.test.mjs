import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
const data = JSON.parse(readFileSync(new URL("../data/policies.json", import.meta.url)));
const CATS = ["insurance-regulation","fund-regulation","registered-accounts","personal-tax","business-tax","government-benefits","retirement","financial-calendar"];
test("81 verified policies, all categories, official links, trilingual", () => {
  assert.equal(data.policies.length, 81);
  const ids = new Set();
  for (const p of data.policies) {
    assert.ok(!ids.has(p.id), p.id); ids.add(p.id);
    assert.ok(CATS.includes(p.category), p.category);
    assert.match(p.source.url, /^https?:\/\//);
    assert.ok(["in_force","announced","consultation","proposed"].includes(p.status), p.status);
    for (const lang of ["zh", "en", "fr"]) for (const k of ["title", "change", "licence", "business", "action"]) assert.ok(p.i18n[lang][k], `${p.id} ${lang} ${k}`);
  }
  for (const p of data.policies) { assert.ok(p.history?.length, p.id); const links = p.history.map((h) => h.source.url); assert.equal(new Set(links).size, links.length, `${p.id} history nodes must each link their own official source`); const dates = p.history.map((h) => h.date); assert.deepEqual(dates, [...dates].sort().reverse(), `${p.id} history must be newest first`); for (const h of p.history) { assert.match(h.date, /^\d{4}-\d{2}-\d{2}$/); assert.match(h.source.url, /^https?:\/\//); for (const lang of ["zh","en","fr"]) { assert.ok(h.i18n[lang].policy, p.id); assert.ok(!("before" in h.i18n[lang]) && !("after" in h.i18n[lang]), p.id); } } }
  for (const c of CATS) assert.ok(data.policies.some((p) => p.category === c), c);
  assert.ok(JSON.stringify(data).includes("7,500") && JSON.stringify(data).includes("30,225") && JSON.stringify(data).includes("2027-01-08"));
});
