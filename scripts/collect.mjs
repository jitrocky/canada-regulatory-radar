// Hourly collector v2: extract real links from official
// source pages instead of hashing homepages. First run per source seeds a
// baseline of existing links (not candidates); later runs only add links that
// are new since the baseline. Candidates are NOT published automatically.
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
const KEYWORD = /tfsa|celi|rrsp|reer|rrif|ferr|fhsa|celiapp|resp|reee|rdsp|reei|insurance|assurance|segregated|mutual fund|fonds commun|securities|valeurs mobili|dealer|courtier|tax|impôt|pension|retirement|retraite|qpp|rrq|cpp|oas|benefit|prestation|allowance|allocation|news release|communiqué|bulletin|avis|consultation|règlement|regulation|guideline|ligne directrice/i;
const NAV = /^(home|accueil|contact|about|à propos|search|recherche|menu|login|connexion|français|english)\b/i;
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
const clean = (h) => h.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;|&apos;/gi, "'")
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const hashOf = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);

const inboxPath = process.env.INBOX_PATH ?? "data/inbox.json";
const seenPath = process.env.SEEN_PATH ?? "data/seen-links.json";
let inbox = { candidates: [] };
try { inbox = JSON.parse(await readFile(inboxPath, "utf8")); } catch {}
let seenLinks = {};
try { seenLinks = JSON.parse(await readFile(seenPath, "utf8")); } catch {}
// Live baseline also lives in inbox.seenLinks: the hourly workflow only
// commits data/inbox.json, so embedding keeps the baseline persistent.
if (inbox.seenLinks && Object.keys(inbox.seenLinks).length) seenLinks = inbox.seenLinks;
const candidateHashes = new Set(inbox.candidates.map((c) => c.hash));
let added = 0, seeded = 0;
const report = [];

for (const [name, url] of SOURCES) {
  try {
    const res = await fetch(url, { headers: { "user-agent": "canada-regulatory-radar/1.0 (+https://reg.rockyu.ca)" }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) { report.push(`${name}: HTTP ${res.status} (blocked, skipped)`); continue; }
    const html = await res.text();
    const links = new Map();
    for (const m of html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      let abs;
      try { abs = new URL(m[1], url); } catch { continue; }
      if (!/^https?:$/.test(abs.protocol)) continue;
      abs.hash = "";
      const title = clean(m[2]).slice(0, 200);
      if (title.length < 15 || NAV.test(title)) continue;
      if (!KEYWORD.test(title + " " + abs.pathname)) continue;
      if (!links.has(abs.href)) links.set(abs.href, title);
    }
    const known = new Set(seenLinks[name] ?? []);
    const firstRun = !(name in seenLinks);
    let fresh = 0;
    for (const [link, title] of links) {
      if (known.has(link)) continue;
      known.add(link);
      if (firstRun) { seeded++; continue; } // baseline: existing links are not news
      const hash = hashOf(link);
      if (candidateHashes.has(hash)) continue;
      candidateHashes.add(hash); added++; fresh++;
      inbox.candidates.unshift({ hash, source: name, url: link, title, category: classify(title + " " + link), seenAt: new Date().toISOString(), status: "candidate-unverified" });
    }
    seenLinks[name] = [...known].slice(-2000);
    report.push(`${name}: ${links.size} relevant links, ${firstRun ? "baseline seeded" : fresh + " new"}`);
  } catch (e) { report.push(`${name}: fetch failed (${e.message})`); }
}
inbox.candidates = inbox.candidates.slice(0, 500);
inbox.seenLinks = seenLinks;
inbox.updated = new Date().toISOString();
await writeFile(inboxPath, JSON.stringify(inbox, null, 1) + "\n");
await writeFile(seenPath, JSON.stringify(seenLinks, null, 1) + "\n");
console.log(report.join("\n"));
console.log(`done: ${added} new candidate(s), ${seeded} baseline link(s) seeded, ${inbox.candidates.length} candidates total`);
