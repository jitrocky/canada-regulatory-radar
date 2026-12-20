// Hourly collector: fetch official source pages, hash + extract candidate links,
// dedupe against data/inbox.json, classify by keywords. Candidates are NOT
// published automatically — a human verifies against the official source and
// promotes them into data/policies.json. No secrets, no client data.
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const SOURCES = [
  ["AMF", "https://lautorite.qc.ca/"], ["CIRO", "https://www.ciro.ca/"],
  ["Chambre", "https://www.chambresf.com/"], ["CSA", "https://www.securities-administrators.ca/"],
  ["FINTRAC", "https://fintrac-canafe.canada.ca/"],
  ["CRA", "https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/whats-new.html"],
  ["Revenu Québec", "https://www.revenuquebec.ca/"], ["CCIR", "https://www.ccir-ccrra.org/"],
  ["CISRO", "https://www.cisro-ocra.com/"], ["Gazette", "https://www.gazette.gc.ca/"],
  ["LégisQuébec", "https://www.legisquebec.gouv.qc.ca/"], ["Budget", "https://budget.canada.ca/"],
  ["ESDC", "https://www.canada.ca/en/employment-social-development.html"],
  ["Retraite Québec", "https://www.retraitequebec.gouv.qc.ca/"], ["LEGISinfo", "https://www.parl.ca/legisinfo/"],
];
const RULES = [
  ["registered-accounts", /tfsa|celi|rrsp|reer|rrif|ferr|fhsa|celiapp|resp|reee|rdsp|reei|lira|lif|dpsp|rpp/i],
  ["insurance-regulation", /insurance|assurance|life|vie|segregated|distinct/i],
  ["fund-regulation", /mutual fund|fonds commun|securities|valeurs mobili|dealer|courtier/i],
  ["personal-tax", /personal tax|impôt des particuliers|income tax/i],
  ["business-tax", /corporate|business tax|société|entreprise/i],
  ["government-benefits", /benefit|prestation|allowance|allocation/i],
  ["retirement", /pension|retirement|retraite|qpp|rrq|cpp|oas|sv\b/i],
];
const classify = (s) => RULES.find(([, re]) => re.test(s))?.[0] ?? "financial-calendar";
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

let inbox = { candidates: [] };
try { inbox = JSON.parse(await readFile("data/inbox.json", "utf8")); } catch {}
const seen = new Set(inbox.candidates.map((c) => c.hash));
let added = 0;
for (const [name, url] of SOURCES) {
  try {
    const res = await fetch(url, { headers: { "user-agent": "canada-regulatory-radar/1.0 (+https://reg.rockyu.ca)" }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) { console.log(name, res.status); continue; }
    const html = await res.text();
    const title = strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? name).slice(0, 200);
    const hash = createHash("sha256").update(url + strip(html).slice(0, 20000)).digest("hex").slice(0, 16);
    if (seen.has(hash)) continue;
    seen.add(hash); added++;
    inbox.candidates.unshift({ hash, source: name, url, title, category: classify(title + " " + url), seenAt: new Date().toISOString(), status: "candidate-unverified" });
  } catch (e) { console.log(name, "fetch failed:", e.message); }
}
inbox.candidates = inbox.candidates.slice(0, 500);
inbox.updated = new Date().toISOString();
await writeFile("data/inbox.json", JSON.stringify(inbox, null, 1) + "\n");
console.log(`done: ${added} new candidate(s), ${inbox.candidates.length} total`);
