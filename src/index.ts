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

export const SCENES = [
  ["newcomer-cross-border", { zh: "新移民与跨境", en: "Newcomers & cross-border", fr: "Nouveaux arrivants et transfrontalier" }],
  ["education-first-home", { zh: "孩子教育与首套房", en: "Education & first home", fr: "Éducation et première maison" }],
  ["quebec-benefits", { zh: "魁省补贴与福利", en: "Quebec subsidies & benefits", fr: "Subventions et prestations du Québec" }],
  ["business-estate", { zh: "公司、传承与老钱", en: "Business, estate & legacy", fr: "Entreprise, succession et patrimoine" }],
  ["charity", { zh: "慈善捐赠", en: "Charitable giving", fr: "Dons de bienfaisance" }],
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
  zh: { title: "加拿大金融政策雷达", sub: "保险 · 基金 · 税务 · 福利 · 退休：官方来源优先，每条回答变化、执照、业务影响与行动。", search: "搜索政策、账户、关键词…", all: "全部栏目", accounts: "注册账户专题", scenes: "按客户场景", allScenes: "全部场景", sources: "官方来源", change: "发生了什么变化", licence: "对执照的影响", business: "对业务的影响", action: "现在要做什么", effective: "生效", deadline: "截止", status: "状态", official: "官方原文", none: "没有匹配的政策。", disclaimer: "一般信息，不构成个人财务、税务或法律建议；以官方原文为准。", results: "条政策", history: "沿袭变化时间线", coffee: "☕ 请我喝咖啡", coffeeNote: "这个网站免费开放，打赏支持继续维护。" },
  en: { title: "Canada Financial Policy Radar", sub: "Insurance · funds · tax · benefits · retirement: official sources first; every item answers what changed, licence impact, business impact and next action.", search: "Search policies, accounts, keywords…", all: "All categories", accounts: "Registered-account topics", scenes: "By client scenario", allScenes: "All scenarios", sources: "Official sources", change: "What changed", licence: "Licence impact", business: "Business impact", action: "Action now", effective: "Effective", deadline: "Deadline", status: "Status", official: "Official source", none: "No matching policies.", disclaimer: "General information only, not personal financial, tax or legal advice; the official source prevails.", results: "policies", history: "Change timeline", coffee: "☕ Buy me a coffee", coffeeNote: "This site is free to use — a coffee helps keep it maintained." },
  fr: { title: "Radar des politiques financières du Canada", sub: "Assurance · fonds · fiscalité · prestations · retraite : sources officielles d'abord; chaque fiche explique le changement, l'impact sur le permis, l'impact d'affaires et l'action.", search: "Rechercher politiques, comptes, mots-clés…", all: "Toutes les rubriques", accounts: "Comptes enregistrés", scenes: "Par situation du client", allScenes: "Toutes les situations", sources: "Sources officielles", change: "Ce qui a changé", licence: "Impact sur le permis", business: "Impact d'affaires", action: "Action maintenant", effective: "Entrée en vigueur", deadline: "Échéance", status: "Statut", official: "Source officielle", none: "Aucune politique correspondante.", disclaimer: "Information générale seulement, pas un conseil financier, fiscal ou juridique personnel; la source officielle prévaut.", results: "politiques", history: "Historique des changements", coffee: "☕ Offrez-moi un café", coffeeNote: "Ce site est gratuit — un café aide à le maintenir." },
};
const STATUS: Record<string, Record<Lang, string>> = {
  announced: { zh: "已宣布", en: "Announced", fr: "Annoncé" },
  consultation: { zh: "征求意见中（未立法）", en: "Consultation (not law)", fr: "Consultation (pas une loi)" },
  in_force: { zh: "已生效", en: "In force", fr: "En vigueur" },
  proposed: { zh: "提案", en: "Proposed", fr: "Proposé" },
};
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
// 「发生了什么变化」拆成一条一条：按句号/问号/感叹号/分号断句，每条一句话。
// 小数点（6.30%）和常见缩写（No.、par.、U.S. 等）不误拆。
export function splitChange(text: string): string[] {
  const ABBR = /(?:^|\s)(?:No|par|art|al|etc|approx|vs|Mr|Mrs|Ms|Dr|St|U\.S|e\.g|i\.e)$/i;
  const out: string[] = []; let cur = "";
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  for (let k = 0; k < s.length; k++) {
    const ch = s[k]; cur += ch;
    if ("。！？；;".includes(ch)) { out.push(cur); cur = ""; continue; }
    if (ch === "." || ch === "!" || ch === "?") {
      const next = s[k + 1] ?? "";
      if (ch === "." && /\d/.test(s[k - 1] ?? "") && /\d/.test(next)) continue; // 小数
      if (next && next !== " ") continue; // 域名/缩写内部
      if (ch === "." && ABBR.test(cur.slice(0, -1))) continue;
      out.push(cur); cur = "";
    }
  }
  if (cur.trim()) out.push(cur);
  // 单句仍太长时，再按括号外的逗号/冒号/破折号分句切短（数字千分位、括号内列举不拆）。
  const splitLong = (seg: string): string[] => {
    const limit = /[\u4e00-\u9fff]/.test(seg) ? 110 : 240;
    if (seg.length <= limit) return [seg];
    const clauses: string[] = []; let buf = "", depth = 0;
    for (let k = 0; k < seg.length; k++) {
      const ch = seg[k];
      if ("（(".includes(ch)) depth++;
      if ("）)".includes(ch)) depth = Math.max(0, depth - 1);
      buf += ch;
      const isDash = seg.startsWith("——", k) || seg.startsWith(" — ", k);
      if (depth === 0 && ("，、：:".includes(ch) || (ch === "," && seg[k + 1] === " ") || isDash)) {
        if (isDash) { buf += seg.slice(k + 1, k + (seg[k + 1] === "—" ? 2 : 3)); k += seg[k + 1] === "—" ? 1 : 2; }
        clauses.push(buf); buf = "";
      }
    }
    if (buf) clauses.push(buf);
    const merged: string[] = [];
    for (const cl of clauses) {
      const last = merged[merged.length - 1];
      if (last && last.length + cl.length <= limit) merged[merged.length - 1] = last + cl;
      else merged.push(cl);
    }
    return merged.map((x) => x.trim().replace(/[，、：:,]$/, "").replace(/\s*[—-]{1,2}$/, "").trim()).filter(Boolean);
  };
  return out.flatMap((x) => splitLong(x.trim().replace(/[；;]$/, ""))).filter(Boolean);
}
const langOf = (v?: string): Lang => (v === "en" || v === "fr" ? v : "zh");
const catName = (id: string, lang: Lang) => (CATEGORIES.find(([c]) => c === id)?.[1] as any)?.[lang] ?? id;
const sceneName = (id: string, lang: Lang) => (SCENES.find(([c]) => c === id)?.[1] as any)?.[lang] ?? id;
const sceneCount = (id: string) => (data.policies as any[]).filter((p) => p.scenes?.includes(id)).length;

export function filterPolicies(q = "", cat = "", account = "", scene = "") {
  const needle = q.trim().toLowerCase();
  return (data.policies as any[]).filter((p) => {
    if (cat && p.category !== cat) return false;
    if (scene && !p.scenes?.includes(scene)) return false;
    if (account && !p.accounts.some((a: string) => a.toLowerCase() === account.toLowerCase() || a.split("/").includes(account))) return false;
    if (!needle) return true;
    const hay = JSON.stringify(p).toLowerCase();
    return needle.split(/\s+/).every((w) => hay.includes(w));
  });
}

app.get("/api/policies", (c) => c.json({ updated: data.updated, categories: CATEGORIES.map(([id, n]) => ({ id, name: n })), accounts: ACCOUNTS, scenes: SCENES.map(([id, n]) => ({ id, name: n, count: sceneCount(id) })), sources: SOURCES.map(([name, url]) => ({ name, url })), policies: filterPolicies(c.req.query("q"), c.req.query("cat"), c.req.query("account"), c.req.query("scene")) }));
app.get("/api/health", (c) => c.json({ ok: true, service: "canada-regulatory-radar", policies: data.policies.length }));
app.get("/og.svg", (c) => c.body(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0b2a4a"/><circle cx="980" cy="150" r="110" fill="none" stroke="#35c48d" stroke-width="10"/><circle cx="980" cy="150" r="60" fill="none" stroke="#35c48d" stroke-width="8"/><circle cx="980" cy="150" r="12" fill="#35c48d"/><text x="70" y="250" font-size="72" fill="#fff" font-family="sans-serif" font-weight="bold">Canada Financial</text><text x="70" y="340" font-size="72" fill="#fff" font-family="sans-serif" font-weight="bold">Policy Radar</text><text x="70" y="430" font-size="40" fill="#bfe3d4" font-family="sans-serif">加拿大金融政策雷达 · reg.rockyu.ca</text></svg>`, 200, { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" }));

app.get("/", (c) => {
  const lang = langOf(c.req.query("lang"));
  const q = c.req.query("q") ?? "", cat = c.req.query("cat") ?? "", account = c.req.query("account") ?? "", scene = c.req.query("scene") ?? "";
  const t = UI[lang], list = filterPolicies(q, cat, account, scene);
  const qs = (extra: Record<string, string>) => "/?" + new URLSearchParams({ lang, ...(q ? { q } : {}), ...(cat ? { cat } : {}), ...(account ? { account } : {}), ...(scene ? { scene } : {}), ...extra }).toString();
  const sec = (icon: string, title: string, body: string, cls = "") => `<section class="block ${cls}"><h3><span class="ico">${icon}</span>${esc(title)}</h3><p>${esc(body)}</p></section>`;
  const changeSec = (body: string) => `<section class="block change"><h3><span class="ico">◉</span>${esc(t.change)}</h3><ul class="change-list">${splitChange(body).map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>`;
  const cards = list.map((p: any) => { const i = p.i18n[lang]; return `<article class="card">
    <div class="meta"><span class="badge st-${esc(p.status)}">${esc(STATUS[p.status]?.[lang] ?? p.status)}</span>
    <span class="tag">${esc(catName(p.category, lang))}</span>${p.accounts.map((a: string) => `<span class="tag alt">${esc(a)}</span>`).join("")}
    ${(p.scenes ?? []).map((x: string) => `<a class="tag scene" href="${qs({ scene: x })}">${esc(sceneName(x, lang))}</a>`).join("")}
    ${p.effective ? `<span class="date">${t.effective} <b>${esc(p.effective)}</b></span>` : ""}${p.deadline ? `<span class="date warn">${t.deadline} <b>${esc(p.deadline)}</b></span>` : ""}</div>
    <h2>${esc(i.title)}</h2>
    ${changeSec(i.change)}
    <div class="grid">${sec("§", t.licence, i.licence)}${sec("◆", t.business, i.business)}</div>
    ${sec("✓", t.action, i.action, "action")}
    ${(p.history?.length) ? `<section class="block history"><h3><span class="ico">↺</span>${esc(t.history)}</h3><ol class="timeline">${[...p.history].sort((a: any, b: any) => b.date.localeCompare(a.date)).map((h: any) => `<li><span class="dot"></span><div class="tl-head"><b>${esc(h.date)}</b><span class="badge sm st-${esc(h.status)}">${esc(STATUS[h.status]?.[lang] ?? h.status)}</span></div><p>${esc(h.i18n[lang].policy)}</p><a class="official" href="${esc(h.source.url)}" target="_blank" rel="noopener">${t.official}: ${esc(h.source.name)} ↗</a></li>`).join("")}</ol></section>` : ""}
    <p class="src-link"><a class="official" href="${esc(p.source.url)}" target="_blank" rel="noopener">${t.official}: ${esc(p.source.name)} ↗</a></p></article>`; }).join("");
  return c.html(`<!doctype html><html lang="${lang === "zh" ? "zh-CN" : lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)} | reg.rockyu.ca</title><meta name="description" content="${esc(t.sub)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="reg.rockyu.ca">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.sub)}">
<meta property="og:url" content="https://reg.rockyu.ca/"><meta property="og:image" content="https://reg.rockyu.ca/og.svg">
<meta name="twitter:card" content="summary_large_image">
<style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#eef3f6;color:#142433}
header{background:linear-gradient(135deg,#08233e,#0d3a5f 60%,#0a5c40);color:#fff;padding:34px 18px 30px}header h1{margin:0 0 10px;font-size:clamp(27px,6vw,44px);letter-spacing:.5px}header p{margin:0;opacity:.9;max-width:900px;line-height:1.65}
.wrap{max-width:1060px;margin:0 auto;padding:18px}.langs{display:flex;gap:8px;margin-bottom:16px}.langs a{color:#fff;border:1px solid #ffffff66;padding:6px 15px;border-radius:999px;text-decoration:none}.langs a.on{background:#35c48d;color:#06281c;border-color:#35c48d;font-weight:700}
form{display:flex;gap:8px;margin-top:4px}input[type=search]{flex:1;padding:14px 16px;border:1px solid #c8d5de;border-radius:14px;font-size:16px;background:#fff;box-shadow:0 2px 8px #0b2a4a0d}button{background:#0b2a4a;color:#fff;border:0;border-radius:14px;padding:0 22px;font-size:17px;cursor:pointer}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}nav a{background:#fff;border:1px solid #c8d5de;color:#0b2a4a;padding:8px 14px;border-radius:999px;text-decoration:none;font-size:14px;line-height:1.3}nav a:hover{border-color:#35c48d}nav a.on{background:#0b2a4a;color:#fff;border-color:#0b2a4a}
nav.scenes a{border-color:#9fd8bf;background:#f2fbf6;font-weight:600}nav.scenes a.on{background:#0a7a55;border-color:#0a7a55;color:#fff}nav .n{opacity:.65;font-size:12px;margin-left:5px}
h2.sec{font-size:16px;margin:22px 0 2px;color:#0b2a4a}.count{color:#476174;margin:18px 2px 0;font-size:14px}
.card{background:#fff;border:1px solid #dde7ee;border-radius:20px;padding:26px 28px;margin:20px 0;box-shadow:0 4px 18px #0b2a4a12}
.card h2{margin:14px 0 4px;font-size:clamp(20px,3.4vw,25px);line-height:1.4;color:#0b2a4a}
.meta{display:flex;flex-wrap:wrap;gap:7px;font-size:13px;color:#476174;align-items:center}
.badge{padding:4px 11px;border-radius:999px;font-weight:700;background:#e8eff7;color:#0b2a4a}.badge.sm{font-size:12px;padding:2px 9px}
.st-in_force{background:#dff5e9;color:#0a5c40}.st-announced{background:#e3ecfd;color:#174a8b}.st-consultation,.st-proposed{background:#fdf0d8;color:#8a5a00}
.tag{background:#e5f4ec;color:#0a5c40;padding:4px 11px;border-radius:999px;font-weight:600}.tag.alt{background:#e8eff7;color:#0b2a4a}
.tag.scene{background:#fff;border:1px solid #9fd8bf;text-decoration:none}.tag.scene:hover{background:#f2fbf6}
.date{background:#f4f7f9;border:1px solid #dde7ee;padding:4px 11px;border-radius:999px}.date.warn{background:#fdf0d8;border-color:#f0d9a0;color:#7a5200}
.block{margin-top:18px}.block h3{margin:0 0 7px;font-size:14px;color:#0a7a55;display:flex;align-items:center;gap:8px;letter-spacing:.4px}
.ico{display:inline-flex;width:24px;height:24px;border-radius:50%;background:#e5f4ec;color:#0a7a55;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex:none}
.block p{margin:0;line-height:1.75;color:#24384a}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.grid .block{background:#f7fafc;border:1px solid #e4edf3;border-radius:14px;padding:16px 18px}
.block.action{background:#f2fbf6;border:1px solid #bfe6d2;border-left:5px solid #35c48d;border-radius:14px;padding:16px 18px}
.block.change p{font-size:16.5px}
.change-list{margin:2px 0 0;padding:0;list-style:none}
.change-list li{position:relative;padding:5px 0 5px 22px;line-height:1.7;font-size:16px;color:#24384a}
.change-list li:before{content:"";position:absolute;left:4px;top:15px;width:7px;height:7px;border-radius:50%;background:#35c48d}
.change-list li+li{border-top:1px dashed #e4edf3}
.timeline{margin:14px 0 0;padding:0;position:relative}.timeline:before{content:"";position:absolute;left:7px;top:8px;bottom:8px;width:2px;background:linear-gradient(#35c48d,#c8d5de)}
.timeline li{list-style:none;position:relative;padding:0 0 18px 34px}.timeline li:last-child{padding-bottom:2px}
.timeline .dot{position:absolute;left:1px;top:5px;width:14px;height:14px;border-radius:50%;background:#35c48d;border:3px solid #fff;box-shadow:0 0 0 2px #9fd8bf}
.tl-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:4px}.tl-head b{color:#0b2a4a;font-size:15px}
.timeline p{margin:0 0 4px;line-height:1.65}.timeline .official{font-size:13px}
.official{color:#0a5c9e;font-weight:600;text-decoration:none}.official:hover{text-decoration:underline}
.src-link{margin:20px 0 0;padding-top:16px;border-top:1px dashed #dde7ee}
.src{display:flex;flex-wrap:wrap;gap:8px}.src a{background:#fff;border:1px solid #dde7ee;padding:7px 11px;border-radius:10px;color:#0b2a4a;text-decoration:none;font-size:14px}
footer{color:#5a7184;font-size:13px;line-height:1.6;padding:10px 0 36px}.coffee{margin:28px 0 6px;background:#fff;border:1px solid #f0d9a0;border-radius:18px;padding:22px;text-align:center}.coffee p{margin:0 0 14px;color:#476174;font-size:15px}.coffee a{display:inline-block;background:#ffdd00;color:#000;font-weight:800;font-size:17px;padding:13px 30px;border-radius:999px;text-decoration:none;box-shadow:0 3px 10px #00000022}.coffee a:hover{background:#ffd500}
@media(max-width:640px){.wrap{padding:14px}.card{padding:20px 18px;border-radius:16px}.grid{grid-template-columns:1fr;gap:0}.grid .block{margin-top:12px}button{padding:0 16px}nav a{padding:8px 12px}}</style></head>
<body><header><div class="wrap" style="padding:0"><div class="langs">
<a class="${lang === "zh" ? "on" : ""}" href="${qs({ lang: "zh" })}">中文</a><a class="${lang === "en" ? "on" : ""}" href="${qs({ lang: "en" })}">English</a><a class="${lang === "fr" ? "on" : ""}" href="${qs({ lang: "fr" })}">Français</a></div>
<h1>${esc(t.title)}</h1><p>${esc(t.sub)}</p></div></header>
<main class="wrap">
<form method="get" action="/"><input type="hidden" name="lang" value="${lang}">${cat ? `<input type="hidden" name="cat" value="${esc(cat)}">` : ""}${account ? `<input type="hidden" name="account" value="${esc(account)}">` : ""}${scene ? `<input type="hidden" name="scene" value="${esc(scene)}">` : ""}<input type="search" name="q" value="${esc(q)}" placeholder="${esc(t.search)}" aria-label="search"><button type="submit">⌕</button></form>
<h2 class="sec">${esc(t.scenes)}</h2>
<nav class="scenes"><a class="${!scene ? "on" : ""}" href="${qs({ scene: "" })}">${esc(t.allScenes)}</a>${SCENES.map(([id, n]: any) => `<a class="${scene === id ? "on" : ""}" href="${qs({ scene: id })}">${esc(n[lang])}<span class="n">${sceneCount(id)}</span></a>`).join("")}</nav>
<nav><a class="${!cat ? "on" : ""}" href="${qs({ cat: "" })}">${esc(t.all)}</a>${CATEGORIES.map(([id, n]: any) => `<a class="${cat === id ? "on" : ""}" href="${qs({ cat: id })}">${esc(n[lang])}</a>`).join("")}</nav>
<h2 class="sec">${esc(t.accounts)}</h2>
<nav><a class="${!account ? "on" : ""}" href="${qs({ account: "" })}">${esc(t.all)}</a>${ACCOUNTS.map((a) => `<a class="${account === a ? "on" : ""}" href="${qs({ account: a })}">${esc(a)}</a>`).join("")}</nav>
<p class="count">${list.length} ${esc(t.results)} · ${esc(data.updated)}</p>
${cards || `<div class="card"><p>${esc(t.none)}</p></div>`}
<h2 class="sec">${esc(t.sources)}</h2><div class="src">${SOURCES.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}</div>
<div class="coffee"><p>${esc(t.coffeeNote)}</p><a href="https://buymeacoffee.com/laomanyu" target="_blank" rel="noopener">${esc(t.coffee)}</a></div>
<footer>${esc(t.disclaimer)}</footer></main></body></html>`);
});

export default app;
