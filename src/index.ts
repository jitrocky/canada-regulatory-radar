import { Hono } from "hono";
import data from "../data/policies.json";

type Lang = "zh" | "en" | "fr";
const app = new Hono();

export const CATEGORIES = [
  ["insurance-regulation", { zh: "保险监管", en: "Insurance regulation", fr: "Réglementation de l'assurance" }],
  ["fund-regulation", { zh: "基金监管", en: "Fund regulation", fr: "Réglementation des fonds" }],
  ["registered-accounts", { zh: "注册账户", en: "Registered accounts", fr: "Comptes enregistrés" }],
  ["personal-tax", { zh: "个人税务", en: "Personal tax", fr: "Fiscalité des particuliers" }],
  ["business-tax", { zh: "企业税务", en: "Business tax", fr: "Fiscalité des entreprises" }],
  ["government-benefits", { zh: "政府福利", en: "Government benefits", fr: "Prestations gouvernementales" }],
  ["retirement", { zh: "退休养老", en: "Retirement & pensions", fr: "Retraite et pensions" }],
  ["financial-calendar", { zh: "金融日历", en: "Financial calendar", fr: "Calendrier financier" }],
] as const;

export const ACCOUNTS = ["RRSP", "TFSA", "FHSA", "RESP", "RDSP", "RRIF", "LIRA/LIF", "DPSP/RPP", "Non-registered"];

export const SOURCES = [
  ["AMF", "https://lautorite.qc.ca/"], ["CIRO", "https://www.ciro.ca/"],
  ["Chambre de la sécurité financière", "https://www.chambresf.com/"],
  ["CSA / ACVM", "https://www.securities-administrators.ca/"],
  ["FINTRAC / CANAFE", "https://fintrac-canafe.canada.ca/"],
  ["CRA / ARC", "https://www.canada.ca/en/revenue-agency.html"],
  ["Revenu Québec", "https://www.revenuquebec.ca/"],
  ["CCIR / CCRRA", "https://www.ccir-ccrra.org/"], ["CISRO / OCRA", "https://www.cisro-ocra.com/"],
  ["Canada Gazette", "https://www.gazette.gc.ca/"], ["LégisQuébec", "https://www.legisquebec.gouv.qc.ca/"],
  ["Finance Canada / Budget", "https://budget.canada.ca/"],
  ["ESDC / EDSC", "https://www.canada.ca/en/employment-social-development.html"],
  ["Retraite Québec", "https://www.retraitequebec.gouv.qc.ca/"],
  ["LEGISinfo", "https://www.parl.ca/legisinfo/"],
];

const UI: Record<Lang, any> = {
  zh: { title: "加拿大金融政策雷达", sub: "保险 · 基金 · 税务 · 福利 · 退休：官方来源优先，每条回答变化、执照、业务影响与行动。", search: "搜索政策、账户、关键词…", all: "全部栏目", accounts: "注册账户专题", sources: "官方来源", change: "发生了什么变化", licence: "对执照的影响", business: "对业务的影响", action: "现在要做什么", effective: "生效", deadline: "截止", status: "状态", official: "官方原文", none: "没有匹配的政策。", disclaimer: "一般信息，不构成个人财务、税务或法律建议；以官方原文为准。", results: "条政策", history: "沿袭变化时间线", before: "改前", after: "改后" },
  en: { title: "Canada Financial Policy Radar", sub: "Insurance · funds · tax · benefits · retirement: official sources first; every item answers what changed, licence impact, business impact and next action.", search: "Search policies, accounts, keywords…", all: "All categories", accounts: "Registered-account topics", sources: "Official sources", change: "What changed", licence: "Licence impact", business: "Business impact", action: "Action now", effective: "Effective", deadline: "Deadline", status: "Status", official: "Official source", none: "No matching policies.", disclaimer: "General information only, not personal financial, tax or legal advice; the official source prevails.", results: "policies", history: "Change timeline", before: "Before", after: "After" },
  fr: { title: "Radar des politiques financières du Canada", sub: "Assurance · fonds · fiscalité · prestations · retraite : sources officielles d'abord; chaque fiche explique le changement, l'impact sur le permis, l'impact d'affaires et l'action.", search: "Rechercher politiques, comptes, mots-clés…", all: "Toutes les rubriques", accounts: "Comptes enregistrés", sources: "Sources officielles", change: "Ce qui a changé", licence: "Impact sur le permis", business: "Impact d'affaires", action: "Action maintenant", effective: "Entrée en vigueur", deadline: "Échéance", status: "Statut", official: "Source officielle", none: "Aucune politique correspondante.", disclaimer: "Information générale seulement, pas un conseil financier, fiscal ou juridique personnel; la source officielle prévaut.", results: "politiques", history: "Historique des changements", before: "Avant", after: "Après" },
};
const STATUS: Record<string, Record<Lang, string>> = {
  announced: { zh: "已宣布", en: "Announced", fr: "Annoncé" },
  consultation: { zh: "征求意见中（未立法）", en: "Consultation (not law)", fr: "Consultation (pas une loi)" },
  in_force: { zh: "已生效", en: "In force", fr: "En vigueur" },
  proposed: { zh: "提案", en: "Proposed", fr: "Proposé" },
};
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const langOf = (v?: string): Lang => (v === "en" || v === "fr" ? v : "zh");
const catName = (id: string, lang: Lang) => (CATEGORIES.find(([c]) => c === id)?.[1] as any)?.[lang] ?? id;

export function filterPolicies(q = "", cat = "", account = "") {
  const needle = q.trim().toLowerCase();
  return (data.policies as any[]).filter((p) => {
    if (cat && p.category !== cat) return false;
    if (account && !p.accounts.some((a: string) => a.toLowerCase() === account.toLowerCase() || a.split("/").includes(account))) return false;
    if (!needle) return true;
    const hay = JSON.stringify(p).toLowerCase();
    return needle.split(/\s+/).every((w) => hay.includes(w));
  });
}

app.get("/api/policies", (c) => c.json({ updated: data.updated, categories: CATEGORIES.map(([id, n]) => ({ id, name: n })), accounts: ACCOUNTS, sources: SOURCES.map(([name, url]) => ({ name, url })), policies: filterPolicies(c.req.query("q"), c.req.query("cat"), c.req.query("account")) }));
app.get("/api/health", (c) => c.json({ ok: true, service: "canada-regulatory-radar", policies: data.policies.length }));
app.get("/og.svg", (c) => c.body(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0b2a4a"/><circle cx="980" cy="150" r="110" fill="none" stroke="#35c48d" stroke-width="10"/><circle cx="980" cy="150" r="60" fill="none" stroke="#35c48d" stroke-width="8"/><circle cx="980" cy="150" r="12" fill="#35c48d"/><text x="70" y="250" font-size="72" fill="#fff" font-family="sans-serif" font-weight="bold">Canada Financial</text><text x="70" y="340" font-size="72" fill="#fff" font-family="sans-serif" font-weight="bold">Policy Radar</text><text x="70" y="430" font-size="40" fill="#bfe3d4" font-family="sans-serif">加拿大金融政策雷达 · reg.rockyu.ca</text></svg>`, 200, { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }));

app.get("/", (c) => {
  const lang = langOf(c.req.query("lang"));
  const q = c.req.query("q") ?? "", cat = c.req.query("cat") ?? "", account = c.req.query("account") ?? "";
  const t = UI[lang], list = filterPolicies(q, cat, account);
  const qs = (extra: Record<string, string>) => "/?" + new URLSearchParams({ lang, ...(q ? { q } : {}), ...(cat ? { cat } : {}), ...(account ? { account } : {}), ...extra }).toString();
  const cards = list.map((p: any) => { const i = p.i18n[lang]; return `<article class="card">
    <div class="meta"><span class="tag">${esc(catName(p.category, lang))}</span>${p.accounts.map((a: string) => `<span class="tag alt">${esc(a)}</span>`).join("")}
    <span>${t.status}: <b>${esc(STATUS[p.status]?.[lang] ?? p.status)}</b></span>
    ${p.effective ? `<span>${t.effective}: <b>${esc(p.effective)}</b></span>` : ""}${p.deadline ? `<span>${t.deadline}: <b>${esc(p.deadline)}</b></span>` : ""}</div>
    <h2>${esc(i.title)}</h2>
    <h3>${t.change}</h3><p>${esc(i.change)}</p>
    <h3>${t.licence}</h3><p>${esc(i.licence)}</p>
    <h3>${t.business}</h3><p>${esc(i.business)}</p>
    <h3>${t.action}</h3><p>${esc(i.action)}</p>
    ${(p.history?.length) ? `<h3>${t.history}</h3><ol class="timeline">${p.history.map((h: any) => `<li><b>${esc(h.date)}</b> <span class="tag">${esc(STATUS[h.status]?.[lang] ?? h.status)}</span><br>${t.before}: ${esc(h.i18n[lang].before)}<br>${t.after}: ${esc(h.i18n[lang].after)}<br><a class="official" href="${esc(h.source.url)}" target="_blank" rel="noopener">${t.official}: ${esc(h.source.name)} ↗</a></li>`).join("")}</ol>` : ""}
    <p><a class="official" href="${esc(p.source.url)}" target="_blank" rel="noopener">${t.official}: ${esc(p.source.name)} ↗</a></p></article>`; }).join("");
  return c.html(`<!doctype html><html lang="${lang === "zh" ? "zh-CN" : lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)} | reg.rockyu.ca</title><meta name="description" content="${esc(t.sub)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="reg.rockyu.ca">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.sub)}">
<meta property="og:url" content="https://reg.rockyu.ca/"><meta property="og:image" content="https://reg.rockyu.ca/og.svg">
<meta name="twitter:card" content="summary_large_image">
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#f4f7f9;color:#142433}
header{background:#0b2a4a;color:#fff;padding:28px 18px}header h1{margin:0 0 8px;font-size:clamp(26px,6vw,42px)}header p{margin:0;opacity:.88;max-width:900px;line-height:1.55}
.wrap{max-width:1060px;margin:0 auto;padding:18px}.langs{display:flex;gap:8px;margin-bottom:14px}.langs a{color:#fff;border:1px solid #ffffff66;padding:6px 14px;border-radius:999px;text-decoration:none}.langs a.on{background:#35c48d;color:#06281c;border-color:#35c48d;font-weight:700}
form{display:flex;gap:8px}input[type=search]{flex:1;padding:13px 15px;border:1px solid #c8d5de;border-radius:12px;font-size:16px}button{background:#0b2a4a;color:#fff;border:0;border-radius:12px;padding:0 20px;font-size:16px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 6px}nav a{background:#fff;border:1px solid #c8d5de;color:#0b2a4a;padding:8px 13px;border-radius:999px;text-decoration:none;font-size:14px}nav a.on{background:#0b2a4a;color:#fff}
h2.sec{font-size:17px;margin:20px 0 4px}.card{background:#fff;border:1px solid #dde7ee;border-radius:16px;padding:20px;margin:16px 0;box-shadow:0 2px 10px #0b2a4a10}
.card h2{margin:10px 0 6px;font-size:21px;line-height:1.35}.card h3{margin:14px 0 4px;font-size:14px;color:#0a7a55}.card p{margin:0;line-height:1.65}
.meta{display:flex;flex-wrap:wrap;gap:8px;font-size:13px;color:#476174;align-items:center}.tag{background:#e5f4ec;color:#0a5c40;padding:3px 10px;border-radius:999px;font-weight:600}.tag.alt{background:#e8eff7;color:#0b2a4a}
.official{color:#0a5c9e;font-weight:600}.timeline{margin:6px 0 0;padding-left:20px;line-height:1.6}.timeline li{margin:8px 0;border-left:3px solid #35c48d;padding-left:12px;list-style:none;margin-left:-20px}.src{display:flex;flex-wrap:wrap;gap:8px}.src a{background:#fff;border:1px solid #dde7ee;padding:7px 11px;border-radius:10px;color:#0b2a4a;text-decoration:none;font-size:14px}
footer{color:#5a7184;font-size:13px;line-height:1.6;padding:8px 0 34px}@media(max-width:560px){.card{padding:16px}button{padding:0 14px}}</style></head>
<body><header><div class="wrap" style="padding:0"><div class="langs">
<a class="${lang === "zh" ? "on" : ""}" href="/?lang=zh">中文</a><a class="${lang === "en" ? "on" : ""}" href="/?lang=en">English</a><a class="${lang === "fr" ? "on" : ""}" href="/?lang=fr">Français</a></div>
<h1>${esc(t.title)}</h1><p>${esc(t.sub)}</p></div></header>
<main class="wrap">
<form method="get" action="/"><input type="hidden" name="lang" value="${lang}"><input type="search" name="q" value="${esc(q)}" placeholder="${esc(t.search)}" aria-label="search"><button type="submit">⌕</button></form>
<nav><a class="${!cat ? "on" : ""}" href="${qs({ cat: "" })}">${esc(t.all)}</a>${CATEGORIES.map(([id, n]: any) => `<a class="${cat === id ? "on" : ""}" href="${qs({ cat: id })}">${esc(n[lang])}</a>`).join("")}</nav>
<h2 class="sec">${esc(t.accounts)}</h2>
<nav><a class="${!account ? "on" : ""}" href="${qs({ account: "" })}">${esc(t.all)}</a>${ACCOUNTS.map((a) => `<a class="${account === a ? "on" : ""}" href="${qs({ account: a })}">${esc(a)}</a>`).join("")}</nav>
<p>${list.length} ${esc(t.results)} · ${esc(data.updated)}</p>
${cards || `<div class="card"><p>${esc(t.none)}</p></div>`}
<h2 class="sec">${esc(t.sources)}</h2><div class="src">${SOURCES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}</div>
<footer>${esc(t.disclaimer)}</footer></main></body></html>`);
});

export default app;
