import fs from 'node:fs';
import path from 'node:path';

const sites = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites.json'), 'utf8'));
const mlCatalogPath = path.join(process.cwd(), 'data', 'ml-equipamentos.json');
const mlCatalog = fs.existsSync(mlCatalogPath)
  ? JSON.parse(fs.readFileSync(mlCatalogPath, 'utf8').replace(/^\uFEFF/, ''))
  : {};
const seasonalPath = path.join(process.cwd(), 'calendario-sazonal.json');
const seasonalList = fs.existsSync(seasonalPath)
  ? JSON.parse(fs.readFileSync(seasonalPath, 'utf8').replace(/^\uFEFF/, ''))
  : [];
const mmdd = new Date().toISOString().slice(5, 10);
const activeSeason = seasonalList.find((ev) =>
  ev.start <= ev.end ? (mmdd >= ev.start && mmdd <= ev.end) : (mmdd >= ev.start || mmdd <= ev.end)
) || null;

const INDEXNOW_KEY = '4f8a2c9e1b7d3a6f5e0c8d2a9b4e7f1c';
const ADSENSE_ID = 'ca-pub-9496112845527598';
const GSC_META = 'ykKJG_ia--MXlgVjE9WdEIVYh3yw3YnrN5ENlqCPX0E';
const BING_META = '088DE7E39F115B8D192E6809D85F0D91';
const PINTEREST_META = 'a6828acd65335c6022b7104037225c99';
const GA4_ID = 'G-WZX972667G';
const today = new Date().toISOString().split('T')[0];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatDatePt = (iso = '') => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10) || today;
  return d.toLocaleDateString('pt-BR');
};

for (const site of sites) {
  const siteUrl = `https://${site.slug}.pages.dev`;
  const outDir = path.join(process.cwd(), 'dist', site.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const c = site.colors;

  const siteNewsPath = path.join(process.cwd(), 'data', `${site.slug}.json`);
  const news = fs.existsSync(siteNewsPath)
    ? JSON.parse(fs.readFileSync(siteNewsPath, 'utf8').replace(/^\uFEFF/, ''))
    : [];

  const dossiers = site.dossiers || [];
  const channels = site.channels || [];
  const navLinks = site.navLinks || [];
  const allEquips = mlCatalog[site.slug] || [];
  const activeEquips = allEquips.filter((e) => e.inStock !== false);
  const equips = activeEquips.length ? activeEquips : allEquips;
  const equipCats = [...new Set(equips.map((e) => e.categoria))];
  const daySeed = Math.floor(Date.now() / 86400000);
  const hashStr = (str = '') => {
    let h = daySeed;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return Math.abs(h);
  };
  const pickEquips = (text = '', count = 3, salt = '') => {
    if (!equips.length) return [];
    const low = String(text).toLowerCase();
    const score = (eq) => {
      const cat = `${eq.categoria} ${eq.titulo}`.toLowerCase();
      let s = 0;
      if (/marte|planeta|estrela|galax|webb|nasa|seti|telesc|lua|astro|espa[çc]o|cometa/.test(low) && /telesc|bin[óo]c|astro|ocular|filtro/.test(cat)) s += 5;
      if (/noturn|noite|vigil|radar|avist|luz|pentag|militar|ovni|uap/.test(low) && /vis[ãa]o|c[âa]mera|lanterna|trip[ée]|r[áa]dio|nvr/.test(cat)) s += 5;
      if (/campo|exped|energia|solar|video|drone|audio|pesquisa|analise|an[áa]lise/.test(low) && /energia|solar|a[çc][ãa]o|notebook|drone|gimbal|gravador/.test(cat)) s += 5;
      return s;
    };
    const rot = hashStr(`${site.slug}:${salt}`) % equips.length;
    const rotated = equips.slice(rot).concat(equips.slice(0, rot));
    return rotated.sort((a, b) => score(b) - score(a)).slice(0, count);
  };
  const renderMidEquip = (items, placement) => {
    const eq = items && items[0];
    if (!eq) return '';
    return `<div class="eq-mid"><div class="eq-mid-info"><img src="${esc(eq.foto)}" alt="${esc(eq.titulo)}" loading="lazy"><div><span class="ed-tag" style="font-size:.55rem;">Recomendado para este tema</span><div style="font-weight:800;font-size:.86rem;color:var(--tx);margin-top:2px;">${esc(eq.titulo)}</div></div></div><a class="eq-cta" style="margin-top:0;white-space:nowrap;" data-eq-track="${esc(eq.titulo)}" data-eq-place="${esc(placement)}_mid" href="${esc(eq.link)}" target="_blank" rel="noopener noreferrer sponsored nofollow">Ver no Mercado Livre &nearr;</a></div>`;
  };
  const renderEquipCards = (items, placement) => items.map((eq) =>
    `<article class="eq-card" data-s="1"><img class="eq-img" src="${esc(eq.foto)}" alt="${esc(eq.titulo)}" loading="lazy"><div class="eq-body"><span class="ed-tag" style="font-size:.58rem;">${esc(eq.categoria)}</span><h3>${esc(eq.titulo)}</h3><a class="eq-cta" data-eq-track="${esc(eq.titulo)}" data-eq-place="${esc(placement)}" href="${esc(eq.link)}" target="_blank" rel="noopener noreferrer sponsored nofollow">Ver no Mercado Livre &nearr;</a></div></article>`
  ).join('');

  const lead = news[0] || {
    slug: dossiers[0]?.slug || 'sobre',
    title: dossiers[0]?.title || site.name,
    description: dossiers[0]?.summary || site.tagline,
    category: dossiers[0]?.country || 'Arquivo Público',
    image: 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg',
    source: dossiers[0]?.officialLabel || site.name,
    sourceUrl: dossiers[0]?.officialUrl || siteUrl,
    publishedAt: today,
    publishedIso: new Date().toISOString(),
  };

  // Deduplicate images where possible in hero/secondary stack
  const used = new Set([lead.slug]);
  const usedImgs = new Set([lead.image]);
  const pickNext = (count) => {
    const res = [];
    for (const item of news) {
      if (used.has(item.slug) || usedImgs.has(item.image)) continue;
      res.push(item);
      used.add(item.slug);
      usedImgs.add(item.image);
      if (res.length >= count) break;
    }
    return res;
  };
  const secondary = pickNext(3);
  const latestFive = pickNext(5);
  const remaining = pickNext(20);
  const topFive = news.slice(0, 5);

  const css = `:root{
  --main:${c.main};--top:${c.top};--deep:${c.deep};--acc:${c.accent};
  --bg:#FFFFFF;--soft:#F8FAF9;--tx:#171717;--muted:#525252;--border:#E2E5E2;
  --ease:cubic-bezier(0.165,0.84,0.44,1);
}
@view-transition{navigation:auto}html{scroll-behavior:smooth}*{box-sizing:border-box}
body{margin:0;font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.52;-webkit-font-smoothing:antialiased}
#ux-read-bar{position:fixed;top:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,var(--acc),var(--main));transform-origin:0 50%;transform:scaleX(0);will-change:transform;z-index:9999;pointer-events:none}
.container{max-width:1240px;margin:0 auto;padding:0 18px}
.utility-bar{background:#FFFFFF;border-bottom:1px solid var(--border);font-size:.75rem;height:31px;display:flex;align-items:center}
.utility-inner{display:flex;justify-content:space-between;align-items:center;width:100%;gap:10px}
.utility-links{display:flex;gap:14px;overflow-x:auto}.utility-links a{text-decoration:none;font-weight:800;color:var(--main);white-space:nowrap}
.main-header{background:linear-gradient(180deg,var(--top),var(--main));color:#FFFFFF;min-height:80px;display:flex;align-items:center;border-bottom:3px solid var(--acc)}
.header-grid{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 18px;width:100%;flex-wrap:wrap}
.brand-left{display:flex;align-items:center;gap:14px;text-decoration:none;color:#fff}
.m1-badge{background:rgba(0,0,0,.28);border:2px solid var(--acc);border-radius:10px;padding:5px 9px;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 0 14px rgba(0,0,0,.35),inset 0 0 10px rgba(255,255,255,.06);transition:transform .22s var(--ease),box-shadow .22s var(--ease)}
.brand-left:hover .m1-badge{transform:scale(1.04);box-shadow:0 0 18px color-mix(in srgb,var(--acc) 45%,transparent)}
.eye-logo{display:block;width:44px;height:28px;overflow:visible}
.eye-pupil{transform-origin:32px 20px;transition:transform .25s var(--ease)}
.brand-left:hover .eye-pupil{transform:scale(1.16)}
@keyframes eyePulse{0%,100%{opacity:.85}50%{opacity:1}}
.eye-iris-glow{animation:eyePulse 3.6s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.eye-iris-glow{animation:none}}
.brand-title{font-size:1.4rem;font-weight:800;line-height:1.1}.brand-slogan{font-size:.82rem;color:var(--acc);font-weight:600}
.search-form{display:flex;align-items:center;background:#fff;border-radius:999px;padding:0 14px;height:36px;width:255px;border:2px solid var(--acc)}
.search-form input{border:0;outline:0;width:100%;font-size:.84rem;background:transparent;color:#111}
.nav-bar{background:var(--deep);position:sticky;top:0;z-index:50;box-shadow:0 2px 5px rgba(0,0,0,.16)}
.nav-scroll{display:flex;align-items:center;overflow-x:auto;height:39px;gap:4px}
.nav-scroll a{color:#fff;text-decoration:none;font-weight:700;font-size:.75rem;padding:0 13px;height:100%;display:inline-flex;align-items:center;white-space:nowrap;text-transform:uppercase}
.nav-scroll a:hover{color:var(--acc)}
.live-ticker-bar{background:#F4F6F8;border-bottom:1px solid var(--border);padding:6px 0;font-size:.79rem}
.live-ticker-inner{display:flex;align-items:center;gap:10px;overflow:hidden}
.live-pill{background:var(--main);color:var(--acc);font-weight:800;font-size:.69rem;padding:3px 9px;border-radius:3px;white-space:nowrap}
.fold-matrix{display:grid;grid-template-columns:minmax(0,1fr) 275px;gap:18px;margin-top:14px}
.hero-pair{display:grid;grid-template-columns:1.38fr 1fr;gap:18px;padding-bottom:16px;border-bottom:1px solid var(--border)}
.lead-story{position:relative;border-radius:4px;overflow:hidden;background:#0b1120;display:block;text-decoration:none;height:360px}
.lead-story img{width:100%;height:100%;object-fit:cover;display:block}
.lead-overlay{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:20px;background:linear-gradient(180deg,transparent 20%,rgba(0,0,0,.92) 100%);color:#fff}
.ed-tag{display:inline-block;background:var(--acc);color:#0f172a;font-size:.66rem;font-weight:900;padding:3px 8px;border-radius:2px;text-transform:uppercase;align-self:flex-start}
.sec-list{display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.sec-item{display:grid;grid-template-columns:138px 1fr;gap:11px;padding-bottom:10px;border-bottom:1px solid var(--border);text-decoration:none;color:var(--tx);align-items:center}
.sec-item img{width:138px;height:94px;object-fit:cover;border-radius:3px;background:#0f172a}
.sec-item h3{margin:2px 0;font-size:.9rem;line-height:1.25}
.sidebar-box{border:1px solid var(--border);border-top:3px solid var(--main);border-radius:4px;padding:13px 15px;background:var(--soft);margin-bottom:14px}
.rank-item{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--border);text-decoration:none;color:var(--tx);font-size:.79rem;font-weight:700}
.rank-num{background:var(--main);color:var(--acc);border-radius:3px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}
.section-head{margin:26px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.section-head h2{margin:0;font-size:1rem;font-weight:800;color:var(--main);text-transform:uppercase;border-left:5px solid var(--acc);padding-left:9px}
.news-grid-5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.news-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.news-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.news-card{border:1px solid var(--border);border-radius:4px;overflow:hidden;background:#fff;text-decoration:none;color:var(--tx);display:flex;flex-direction:column;transition:transform .18s var(--ease),box-shadow .18s var(--ease)}
.news-card:hover{transform:translateY(-2px);box-shadow:0 5px 14px rgba(0,0,0,.09)}
.news-card img{width:100%;height:130px;object-fit:cover;background:#0f172a}
.news-card-body{padding:10px;display:flex;flex-direction:column;gap:5px;flex:1}
.news-card h3{margin:0;font-size:.84rem;line-height:1.28}
.channel-card{border:1px solid var(--border);border-left:4px solid var(--main);border-radius:5px;padding:13px 14px;background:#fff;display:flex;flex-direction:column;gap:4px;text-decoration:none;color:var(--tx);transition:transform .18s var(--ease)}
.channel-card:hover{transform:translateY(-2px);border-left-color:var(--acc)}
.community-arena{margin:24px 0;background:linear-gradient(135deg,var(--deep),var(--main));border:2px solid var(--acc);border-radius:8px;padding:22px;color:#fff}
.timeline-filters{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px}
.tl-btn{border:1px solid var(--border);background:#fff;color:var(--main);padding:6px 12px;border-radius:999px;font-size:.76rem;font-weight:800;cursor:pointer;transition:transform .18s var(--ease),background .18s var(--ease),color .18s var(--ease)}
.tl-btn.active,.tl-btn:hover{background:var(--main);color:var(--acc);border-color:var(--main)}
.tl-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.tl-item{border:1px solid var(--border);border-left:4px solid var(--acc);border-radius:5px;padding:12px 14px;background:#fff;display:flex;flex-direction:column;gap:4px}
.tl-year{font-size:.72rem;font-weight:900;color:var(--main);text-transform:uppercase}
.vip-form{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.vip-form input{flex:1;min-width:220px;padding:10px 14px;border-radius:6px;border:2px solid rgba(255,255,255,.35);background:#fff;color:#111;font-size:.88rem;outline:none}
.vip-form button{padding:10px 18px;border-radius:6px;border:0;background:var(--acc);color:#0f172a;font-weight:900;font-size:.86rem;cursor:pointer}
.vip-msg{margin-top:8px;font-size:.82rem;color:var(--acc);font-weight:700;display:none}
.share-bar{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.share-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:6px;font-size:.82rem;font-weight:800;text-decoration:none;border:0;cursor:pointer;color:#fff;transition:transform .18s var(--ease)}
.share-btn:active{transform:scale(0.97)}
.share-wa{background:#16A34A}
.share-copy{background:var(--main);color:var(--acc)}
.clf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:14px 0}
.clf-field label{display:block;font-size:.8rem;font-weight:800;color:var(--main);margin-bottom:5px}
.clf-field select,.clf-field input{width:100%;padding:10px 12px;border-radius:6px;border:1.5px solid var(--border);font-size:.9rem;font-family:inherit;background:#fff;color:#111}
.clf-result{display:none;margin-top:18px;padding:18px;border:2px solid var(--acc);border-radius:8px;background:var(--soft)}
.eq-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.eq-card{border:1px solid var(--border);border-radius:6px;overflow:hidden;background:#fff;display:flex;flex-direction:column;transition:transform .18s var(--ease),box-shadow .18s var(--ease)}
.eq-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,.09)}
.eq-img{width:100%;height:175px;object-fit:contain;background:#fff;padding:10px;border-bottom:1px solid var(--border)}
.eq-body{padding:12px;display:flex;flex-direction:column;gap:8px;flex:1}
.eq-body h3{margin:0;font-size:.86rem;line-height:1.3;color:var(--tx)}
.eq-cta{margin-top:auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;background:var(--main);color:var(--acc);text-decoration:none;font-weight:800;font-size:.8rem;padding:9px 12px;border-radius:5px;transition:transform .18s var(--ease)}
.eq-cta:hover{transform:translateY(-1px)}
.eq-note{font-size:.78rem;color:var(--muted);background:var(--soft);border:1px solid var(--border);border-left:4px solid var(--acc);padding:10px 14px;border-radius:5px;margin:12px 0 16px}
.eq-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.eq-mid{margin:16px 0;padding:12px 14px;border:1px solid var(--border);border-left:4px solid var(--acc);border-radius:6px;background:var(--soft);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.eq-mid-info{display:flex;align-items:center;gap:10px;min-width:200px;flex:1}
.eq-mid-info img{width:54px;height:54px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:5px;padding:3px;flex-shrink:0}
.guide-box{max-width:860px;margin:18px 0;line-height:1.72}
.guide-box h2{margin:22px 0 8px;color:var(--main);border-left:4px solid var(--acc);padding-left:9px;font-size:1.08rem}
.eq-inline{margin:24px 0;padding:16px;border:1px solid var(--border);border-top:3px solid var(--acc);border-radius:8px;background:var(--soft)}
@media(max-width:1020px){.eq-grid,.eq-grid-3{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.eq-grid,.eq-grid-3{grid-template-columns:1fr}}
@media(max-width:650px){.clf-grid{grid-template-columns:1fr}}
#uap-toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,14px) scale(.96);opacity:0;pointer-events:none;background:var(--deep);color:var(--acc);border:1.5px solid var(--acc);padding:9px 16px;border-radius:999px;font-size:.82rem;font-weight:800;z-index:9999;transition:transform .2s var(--ease),opacity .2s var(--ease)}
#uap-toast.is-open{opacity:1;transform:translate(-50%,0) scale(1)}
/* Interactive 3D Metallic UAP Craft (GPU 60/120fps, 0 KB libs, pointer-events:none) */
#ufo-stage{position:fixed;inset:0;pointer-events:none;z-index:880;overflow:hidden;perspective:900px;transition:opacity .28s var(--ease)}
#ufo-stage.is-hidden{opacity:0}
#ufo-craft{
  position:absolute;left:0;top:0;width:118px;height:66px;
  transform-style:preserve-3d;will-change:transform;
  filter:drop-shadow(0 18px 22px rgba(0,0,0,.42));
}
.ufo-beam{
  position:absolute;left:50%;top:40px;width:96px;height:96px;
  transform:translateX(-50%) scaleY(.35);transform-origin:50% 0;opacity:0;
  background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--acc) 70%,transparent) 0%,color-mix(in srgb,var(--acc) 18%,transparent) 55%,transparent 78%);
  clip-path:polygon(30% 0%,70% 0%,100% 100%,0% 100%);
  transition:opacity .24s var(--ease),transform .28s var(--ease);
}
#ufo-craft.is-beaming .ufo-beam{opacity:.9;transform:translateX(-50%) scaleY(1)}
.ufo-svg{display:block;width:118px;height:66px;overflow:visible}
@keyframes ufoLights{0%,100%{opacity:.55}50%{opacity:1}}
.ufo-node{animation:ufoLights 1.2s ease-in-out infinite}
.ufo-node:nth-child(2){animation-delay:.2s}.ufo-node:nth-child(3){animation-delay:.4s}.ufo-node:nth-child(4){animation-delay:.6s}.ufo-node:nth-child(5){animation-delay:.8s}
#ufo-toggle{
  position:fixed;right:14px;bottom:14px;z-index:920;
  border:1.5px solid var(--acc);background:var(--deep);color:#fff;
  font-size:.73rem;font-weight:800;padding:6px 11px;border-radius:999px;
  cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3);
  transition:transform .18s var(--ease),background .18s var(--ease);
}
#ufo-toggle:hover{transform:translateY(-1px);background:var(--main)}
#ufo-toggle:active{transform:scale(0.96)}
@media(max-width:600px){#ufo-craft,.ufo-svg{width:88px;height:50px}}
@media(prefers-reduced-motion:reduce){#ufo-stage,#ufo-toggle{display:none !important}}
.site-footer{background:var(--deep);color:#e2e8f0;margin-top:40px;padding:24px 0;font-size:.83rem;border-top:4px solid var(--acc)}
@media(max-width:1020px){.fold-matrix,.hero-pair,.tl-list{grid-template-columns:1fr}.news-grid-5,.news-grid,.news-grid-3{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.news-grid-5,.news-grid,.news-grid-3{grid-template-columns:1fr}.search-form{width:100%}}`;

  fs.writeFileSync(path.join(outDir, 'styles.css'), css);

  const eyeSvg = (w = 44, h = 28) => `<svg class="eye-logo" width="${w}" height="${h}" viewBox="0 0 64 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M3 20C10 8 20.5 3 32 3C43.5 3 54 8 61 20C54 32 43.5 37 32 37C20.5 37 10 32 3 20Z" fill="rgba(0,0,0,0.55)" stroke="${c.accent}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M12 20C17 12.5 24 9 32 9C40 9 47 12.5 52 20C47 27.5 40 31 32 31C24 31 17 27.5 12 20Z" fill="rgba(255,255,255,0.06)"/>
    <circle class="eye-iris-glow" cx="32" cy="20" r="10.2" fill="${c.main}" stroke="${c.accent}" stroke-width="2"/>
    <circle cx="32" cy="20" r="6.6" fill="none" stroke="${c.accent}" stroke-width="0.9" stroke-dasharray="2 2.2" opacity="0.75"/>
    <g class="eye-pupil">
      <ellipse cx="32" cy="20" rx="2.6" ry="5.6" fill="#020617"/>
      <circle cx="32" cy="20" r="1.4" fill="${c.accent}"/>
    </g>
    <circle cx="28.6" cy="16.4" r="1.7" fill="#FFFFFF" opacity="0.9"/>
    <circle cx="35.6" cy="23.2" r="0.9" fill="#FFFFFF" opacity="0.55"/>
  </svg>`;

  const seasonProds = (activeSeason && Array.isArray(activeSeason.products) && activeSeason.products.length) ? activeSeason.products : [];
  const uapSeasonIdx = { 'o-contato-seres-nao-humanos': 0, 'o-primeiro-contato': 1, 'seres-nao-humanos': 2 }[site.slug] ?? 0;
  const seasonSingle = seasonProds[uapSeasonIdx % Math.max(1, seasonProds.length)];
  const seasonBannerHtml = activeSeason && seasonSingle
    ? `<section style="margin:14px 0 10px;padding:12px 16px;border-radius:8px;background:linear-gradient(135deg,var(--deep),var(--main));border:2px solid var(--acc);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px;"><img src="${esc(seasonSingle.foto)}" alt="${esc(seasonSingle.titulo)}" style="width:58px;height:58px;object-fit:contain;background:#fff;border-radius:6px;padding:4px;flex-shrink:0;" loading="lazy"><div><span class="ed-tag">📅 ${esc(activeSeason.badge)}</span><div style="font-weight:800;font-size:.92rem;margin-top:3px;">${esc(seasonSingle.titulo)}</div><small style="opacity:.85;">${esc(seasonSingle.categoria)} · sai do ar automaticamente após 10/02</small></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><a class="eq-cta" style="margin-top:0;background:var(--acc);color:#0f172a;" data-eq-track="${esc(seasonSingle.titulo)}" data-eq-place="sazonal_${esc(activeSeason.id)}" href="${esc(seasonSingle.link)}" target="_blank" rel="noopener noreferrer sponsored nofollow">${esc(activeSeason.cta || 'Ver no Mercado Livre')} &nearr;</a><a href="/volta-as-aulas" style="background:rgba(255,255,255,.14);color:#fff;font-weight:800;font-size:.8rem;padding:9px 12px;border-radius:6px;text-decoration:none;white-space:nowrap;">Ver lista (4)</a></div></section>`
    : '';
  const layout = (title, desc, canon, body, extra = '') => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="google-site-verification" content="${GSC_META}"><meta name="msvalidate.01" content="${BING_META}"><meta name="p:domain_verify" content="${PINTEREST_META}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="canonical" href="${siteUrl}${canon}">
  <link rel="stylesheet" href="/styles.css">
  <script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
  ${extra}
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}');</script>
</head>
<body>
  <div id="ux-read-bar" aria-hidden="true"></div>
  <div class="utility-bar"><div class="container utility-inner"><div class="utility-links"><a href="/">Início</a><a href="/#dossies">Arquivos Oficiais</a><a href="/classificador">Classificador UAP</a><a href="/equipamentos">Equipamentos</a></div><a href="/sobre" style="font-weight:700;color:var(--main);text-decoration:none;white-space:nowrap;">Critério Editorial</a></div></div>
  <header class="main-header"><div class="container header-grid">
    <a href="/" class="brand-left" aria-label="${esc(site.name)}"><span class="m1-badge">${eyeSvg(44, 28)}</span><div><div class="brand-title">${esc(site.name)}</div><div class="brand-slogan">${esc(site.tagline)}</div></div></a>
    <form class="search-form" onsubmit="event.preventDefault();var q=this.querySelector('input').value.toLowerCase();document.querySelectorAll('[data-s]').forEach(el=>{el.style.display=!q||el.textContent.toLowerCase().includes(q)?'':'none';});"><input type="search" placeholder="Buscar caso, órgão ou notícia..."></form>
  </div></header>
  <nav class="nav-bar"><div class="container nav-scroll">
    ${navLinks.map((n) => `<a href="${esc(n.href)}">${esc(n.label)}</a>`).join('')}
  </div></nav>
  <div class="live-ticker-bar"><div class="container live-ticker-inner"><span class="live-pill">TEMPO REAL</span><span style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(lead.title)} — Fonte: ${esc(lead.source)} (${esc(formatDatePt(lead.publishedIso))})</span></div></div>
  <main class="container">${seasonBannerHtml}${body}</main>
  <footer class="site-footer"><div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
    <div><strong>${esc(site.name)}</strong> — Conteúdo verídico com link direto para fontes oficiais, agências e comunidades.<br><small>Zero notícias ou relatos inventados. Todos os registros apontam para a fonte pública original.</small></div>
    <div><a href="/sobre" style="color:var(--acc);">Sobre</a> · <a href="/privacidade" style="color:var(--acc);">Privacidade</a> · <a href="/contato" style="color:var(--acc);">Enviar Relato / Contato</a></div>
  </div></footer>
  <div id="ufo-stage" aria-hidden="true">
    <div id="ufo-craft">
      <div class="ufo-beam"></div>
      <svg class="ufo-svg" viewBox="0 0 180 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hullTop" x1="20" y1="28" x2="160" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#334155"/><stop offset="28%" stop-color="#CBD5E1"/><stop offset="50%" stop-color="#F8FAFC"/><stop offset="72%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#1E293B"/>
          </linearGradient>
          <linearGradient id="hullBtm" x1="90" y1="48" x2="90" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#475569"/><stop offset="60%" stop-color="#0F172A"/><stop offset="100%" stop-color="#020617"/>
          </linearGradient>
          <radialGradient id="domeGlass" cx="42%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset="28%" stop-color="${c.accent}" stop-opacity=".8"/><stop offset="75%" stop-color="${c.main}" stop-opacity=".95"/><stop offset="100%" stop-color="#020617"/>
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="54" rx="82" ry="18" fill="url(#hullBtm)"/>
        <path d="M22 50C40 34 140 34 158 50C170 53 173 56 170 59C145 69 35 69 10 59C7 56 10 53 22 50Z" fill="url(#hullTop)" stroke="#0F172A" stroke-width="1.2"/>
        <ellipse cx="90" cy="60" rx="46" ry="7" fill="#020617" stroke="${c.accent}" stroke-width="1.4" opacity=".88"/>
        <ellipse cx="90" cy="60" rx="18" ry="3.2" fill="${c.accent}" opacity=".9"/>
        <path d="M56 44C58 22 72 13 90 13C108 13 122 22 124 44C108 49 72 49 56 44Z" fill="url(#domeGlass)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>
        <ellipse cx="78" cy="24" rx="11" ry="4.5" transform="rotate(-14 78 24)" fill="#FFFFFF" opacity=".52"/>
        <g>
          <circle class="ufo-node" cx="34" cy="56" r="3.4" fill="${c.accent}"/>
          <circle class="ufo-node" cx="62" cy="60" r="3.4" fill="#FFFFFF"/>
          <circle class="ufo-node" cx="90" cy="61.5" r="3.8" fill="${c.accent}"/>
          <circle class="ufo-node" cx="118" cy="60" r="3.4" fill="#FFFFFF"/>
          <circle class="ufo-node" cx="146" cy="56" r="3.4" fill="${c.accent}"/>
        </g>
      </svg>
    </div>
  </div>
  <button type="button" id="ufo-toggle" aria-label="Ativar ou desativar nave 3D">🛸 Nave: ON</button>
  <div id="uap-toast" role="status" aria-live="polite"></div>
  <script>(function(){
    var tt=null,te=document.getElementById('uap-toast');
    window._uapToast=function(m){if(!te)return;te.textContent=m;te.classList.add('is-open');clearTimeout(tt);tt=setTimeout(function(){te.classList.remove('is-open');},2400);};
    document.addEventListener('click',function(e){
      var cp=e.target&&e.target.closest?e.target.closest('[data-copy-text]'):null;
      if(cp){var txt=cp.getAttribute('data-copy-text')||location.href;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){window._uapToast('🔗 Link/relatório copiado!');});}else{window._uapToast('🔗 Copiado!');}}
      var eq=e.target&&e.target.closest?e.target.closest('[data-eq-track]'):null;
      if(eq&&typeof gtag==='function'){gtag('event','click_equipamento',{item_name:eq.getAttribute('data-eq-track'),placement:eq.getAttribute('data-eq-place')||'geral',portal:'${site.slug}'});}
    });
    var rb=document.getElementById('ux-read-bar'),tk=false;
    window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){var sy=scrollY||0,mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(rb)rb.style.transform='scaleX('+Math.min(1,sy/mx).toFixed(4)+')';tk=false;});}},{passive:true});

    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var stage=document.getElementById('ufo-stage'),craft=document.getElementById('ufo-craft'),btn=document.getElementById('ufo-toggle');
    if(!stage||!craft||!btn)return;
    var enabled=localStorage.getItem('ufo_3d_on')!=='0';
    function syncUi(){stage.classList.toggle('is-hidden',!enabled);btn.textContent=enabled?'🛸 Nave: ON':'🛸 Nave: OFF';}
    syncUi();
    btn.addEventListener('click',function(e){e.stopPropagation();enabled=!enabled;try{localStorage.setItem('ufo_3d_on',enabled?'1':'0');}catch(_){}syncUi();});

    var x=Math.max(120,window.innerWidth*0.72),y=150,tx=x,ty=y,vx=0,vy=0,lastMove=0,t0=Date.now(),beamT=null;
    function setTarget(cx,cy){tx=Math.max(40,Math.min(window.innerWidth-120,cx-59));ty=Math.max(40,Math.min(window.innerHeight-90,cy-36));lastMove=Date.now();}
    document.addEventListener('pointermove',function(e){if(e.pointerType!=='touch')setTarget(e.clientX,e.clientY);},{passive:true});
    document.addEventListener('touchmove',function(e){if(e.touches&&e.touches[0])setTarget(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
    document.addEventListener('pointerdown',function(e){
      if(e.target===btn)return;
      setTarget(e.clientX,e.clientY);
      craft.classList.add('is-beaming');
      clearTimeout(beamT);beamT=setTimeout(function(){craft.classList.remove('is-beaming');},550);
    },{passive:true});

    function loop(){
      if(enabled){
        var now=Date.now();
        if(now-lastMove>3200){
          var tt=(now-t0)*0.00055;
          tx=window.innerWidth*0.5+Math.cos(tt)*Math.min(340,window.innerWidth*0.32)-59;
          ty=150+Math.sin(tt*1.9)*52;
        }
        var dx=tx-x,dy=ty-y;
        vx=(vx+dx*0.032)*0.80;vy=(vy+dy*0.032)*0.80;
        x+=vx;y+=vy;
        var bank=Math.max(-24,Math.min(24,vx*1.85));
        var pitch=Math.max(-18,Math.min(18,-vy*1.55));
        var hover=Math.sin((now-t0)*0.0038)*4;
        craft.style.transform='translate3d('+x.toFixed(1)+'px,'+(y+hover).toFixed(1)+'px,0) rotateZ('+bank.toFixed(1)+'deg) rotateX('+pitch.toFixed(1)+'deg)';
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();</script>
</body></html>`;

  const homePicks = equips.length ? pickEquips(site.focus, 5, 'home_all') : [];
  const homeHtml = `
    <section class="fold-matrix">
      <div>
        <div class="hero-pair">
          <a href="/${lead.slug}" class="lead-story" data-s="1">
            <img src="${esc(lead.image)}" alt="${esc(lead.title)}" fetchpriority="high">
            <div class="lead-overlay"><span class="ed-tag">${esc(lead.category)}</span><h1 style="margin:8px 0 4px;font-size:clamp(1.22rem,2vw,1.56rem);">${esc(lead.title)}</h1><small style="color:var(--acc);">Fonte: ${esc(lead.source)} · ${esc(formatDatePt(lead.publishedIso))}</small></div>
          </a>
          <div class="sec-list">
            ${secondary.map((a) => `<a href="/${a.slug}" class="sec-item" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}"><div><span class="ed-tag" style="font-size:.58rem;">${esc(a.category)}</span><h3>${esc(a.title)}</h3><small style="color:var(--muted);">${esc(a.source)} · ${esc(formatDatePt(a.publishedIso))}</small></div></a>`).join('')}
          </div>
        </div>
        <div class="section-head" id="ultimas"><h2>ÚLTIMAS ATUALIZAÇÕES EM TEMPO REAL (${news.length})</h2></div>
        <div class="news-grid-5">
          ${latestFive.map((a) => `<a href="/${a.slug}" class="news-card" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><div class="news-card-body"><span class="ed-tag" style="font-size:.56rem;">${esc(a.category)}</span><h3>${esc(a.title)}</h3><small style="color:var(--muted);margin-top:auto;">📌 ${esc(a.source)}</small></div></a>`).join('')}
        </div>
      </div>
      <aside>
        <div class="sidebar-box">
          <h3 style="margin:0 0 8px;color:var(--main);font-size:.9rem;text-transform:uppercase;border-bottom:1px solid var(--border);padding-bottom:6px;">DESTAQUES DESTE PORTAL</h3>
          ${topFive.map((a, i) => `<a href="/${a.slug}" class="rank-item"><span class="rank-num">${i + 1}</span><span>${esc(a.title)}</span></a>`).join('')}
        </div>
        <div class="sidebar-box" style="background:#fff;">
          <h3 style="margin:0 0 8px;color:var(--main);font-size:.86rem;text-transform:uppercase;">FOCO EDITORIAL</h3>
          <p style="margin:0;font-size:.82rem;color:var(--muted);line-height:1.5;">${esc(site.focus)}</p>
        </div>
        ${homePicks.length ? `<div class="sidebar-box" style="background:#fff;"><h3 style="margin:0 0 8px;color:var(--main);font-size:.86rem;text-transform:uppercase;">🔭 EQUIPAMENTO EM DESTAQUE</h3>${renderEquipCards(homePicks.slice(0, 1), 'sidebar_home')}<p style="margin:8px 0 0;text-align:center;"><a href="/equipamentos" style="font-size:.76rem;font-weight:800;color:var(--main);text-decoration:none;">Ver todos os ${equips.length} itens &rarr;</a></p></div>` : ''}
      </aside>
    </section>

    <div class="section-head" id="dossies"><h2>DOSSIÊS &amp; ARQUIVOS PÚBLICOS OFICIAIS (${dossiers.length})</h2></div>
    <div class="news-grid">
      ${dossiers.map((d) => `<a href="/${d.slug}" class="news-card" data-s="1" style="padding:14px;border-top:3px solid var(--main);"><span class="ed-tag">${esc(d.country)}</span><h3 style="margin:8px 0 6px;font-size:.95rem;">${esc(d.title)}</h3><p style="margin:0;font-size:.82rem;color:var(--muted);">${esc(d.summary)}</p><small style="color:var(--main);font-weight:800;margin-top:8px;">Abrir documento e link oficial &rarr;</small></a>`).join('')}
    </div>

    <div class="section-head" id="timeline"><h2>⏳ LINHA DO TEMPO DOS ARQUIVOS PÚBLICOS (1947 → ${new Date().getFullYear()})</h2></div>
    <div class="timeline-filters" aria-label="Filtrar por país">
      <button type="button" class="tl-btn active" data-tl="all">Todos</button>
      <button type="button" class="tl-btn" data-tl="BR">Brasil</button>
      <button type="button" class="tl-btn" data-tl="EUA">EUA / Pentágono</button>
      <button type="button" class="tl-btn" data-tl="FR">França (GEIPAN)</button>
      <button type="button" class="tl-btn" data-tl="UK">Reino Unido</button>
      <button type="button" class="tl-btn" data-tl="VA">Vaticano</button>
      <button type="button" class="tl-btn" data-tl="CN">China (FAST)</button>
    </div>
    <div class="tl-list" id="tlList">
      <div class="tl-item" data-country="EUA"><span class="tl-year">1952–1969 · EUA (Força Aérea / NARA)</span><strong>Projeto Blue Book</strong><small style="color:var(--muted);">Mais de 12.600 registros catalogados e hoje públicos nos Arquivos Nacionais dos EUA (NARA).</small></div>
      <div class="tl-item" data-country="BR"><span class="tl-year">1977–1978 · Brasil (FAB / Pará)</span><strong>Operação Prato</strong><small style="color:var(--muted);">Relatórios, croquis e fotografias produzidos pela 1ª Zona Aérea da FAB — disponíveis no SIAN/Arquivo Nacional.</small></div>
      <div class="tl-item" data-country="FR"><span class="tl-year">1977 · França (CNES)</span><strong>Criação do GEIPAN</strong><small style="color:var(--muted);">Agência espacial francesa abre banco público de relatos civis classificados de A até D.</small></div>
      <div class="tl-item" data-country="BR"><span class="tl-year">1986 · Brasil (CINDACTA / FAB)</span><strong>Noite Oficial dos OVNIs</strong><small style="color:var(--muted);">Detecções simultâneas por radar e interceptação por caças F-5E e Mirage III sobre SP, RJ, MG e GO.</small></div>
      <div class="tl-item" data-country="UK"><span class="tl-year">2008–2013 · Reino Unido (MoD)</span><strong>Abertura dos Arquivos do MoD</strong><small style="color:var(--muted);">Milhares de páginas britânicas transferidas ao The National Archives para consulta pública.</small></div>
      <div class="tl-item" data-country="VA"><span class="tl-year">2009–2024 · Vaticano (Specola Vaticana)</span><strong>Congressos de Astrobiologia</strong><small style="color:var(--muted);">Observatório Astronômico do Vaticano promove estudos abertos sobre exoplanetas e vida extraterrestre.</small></div>
      <div class="tl-item" data-country="CN"><span class="tl-year">2016–${new Date().getFullYear()} · China (NAOC / FAST)</span><strong>Radiotelescópio FAST &amp; SETI</strong><small style="color:var(--muted);">Maior radiotelescópio de prato único do mundo participa da busca científica por tecnossinais.</small></div>
      <div class="tl-item" data-country="EUA"><span class="tl-year">2022–${new Date().getFullYear()} · EUA (Pentágono &amp; NASA)</span><strong>AARO, Audiências e Estudo NASA UAP</strong><small style="color:var(--muted);">Escritório oficial do Departamento de Defesa, sessões públicas no Congresso e painel científico aberto da NASA.</small></div>
    </div>

    <div class="section-head" id="redes"><h2>ÓRGÃOS PÚBLICOS, YOUTUBE, INSTAGRAM &amp; COMUNIDADES</h2></div>
    <div class="news-grid-3">
      ${channels.map((ch) => `<a href="${esc(ch.url)}" target="_blank" rel="noopener nofollow" class="channel-card" data-s="1"><span class="ed-tag" style="font-size:.58rem;">${esc(ch.type)}</span><strong style="font-size:.93rem;">${esc(ch.name)}</strong><small style="color:var(--muted);">${esc(ch.handle)} &nearr;</small></a>`).join('')}
    </div>

    ${equips.length ? `<div class="section-head" id="equipamentos"><h2>🔭 EQUIPAMENTOS RECOMENDADOS PARA OBSERVAÇÃO (${equips.length})</h2><a href="/equipamentos" style="font-size:.8rem;font-weight:800;color:var(--main);text-decoration:none;">Ver catálogo completo (${equips.length}) &rarr;</a></div>
    <div class="eq-grid">
      ${renderEquipCards(homePicks.slice(1, 5), 'home_grid')}
    </div>` : ''}

    <section class="community-arena" id="comunidade">
      <strong style="color:var(--acc);text-transform:uppercase;font-size:.8rem;">🛸 LISTA VIP — NOVOS ARQUIVOS &amp; 3 WEB APPS EXCLUSIVOS</strong>
      <h2 style="margin:6px 0;">Receba aviso quando liberarmos os Web Apps e novos dossiês públicos</h2>
      <p style="margin:0;opacity:.92;font-size:.92rem;">Estamos preparando 3 ferramentas/Web Apps exclusivos para a comunidade acompanhar registros oficiais, mapas e alertas em tempo real. Deixe seu e-mail para entrar na lista prioritária (ou envie um relato real para <strong>chonei.contato@gmail.com</strong>).</p>
      <form class="vip-form" id="vipForm" onsubmit="event.preventDefault();var em=document.getElementById('vipEmail').value.trim();if(!em)return;try{localStorage.setItem('vip_uap_email',em);}catch(e){}var m=document.getElementById('vipMsg');m.style.display='block';m.innerHTML='✅ Interesse registrado! Para confirmar ou enviar um relato, clique aqui: <a style=&quot;color:#fff;text-decoration:underline;&quot; href=&quot;mailto:chonei.contato@gmail.com?subject=Lista%20VIP%20${encodeURIComponent(site.name)}&amp;body=Quero%20entrar%20na%20lista%20VIP%20com%20o%20email:%20'+encodeURIComponent(em)+'&quot;>Confirmar envio por e-mail &rarr;</a>';">
        <input type="email" id="vipEmail" required placeholder="Seu melhor e-mail para alertas e lista VIP...">
        <button type="submit">Entrar na Lista VIP &rarr;</button>
      </form>
      <div class="vip-msg" id="vipMsg"></div>
    </section>
    <script>(function(){document.querySelectorAll('.tl-btn').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.tl-btn').forEach(function(x){x.classList.remove('active');});b.classList.add('active');var f=b.getAttribute('data-tl');document.querySelectorAll('#tlList .tl-item').forEach(function(it){it.style.display=(f==='all'||it.getAttribute('data-country')===f)?'flex':'none';});});});})();</script>

    <div class="section-head"><h2>MAIS REGISTROS &amp; NOTÍCIAS VERIFICADAS</h2></div>
    <div class="news-grid">
      ${remaining.map((a) => `<a href="/${a.slug}" class="news-card" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><div class="news-card-body"><span class="ed-tag" style="font-size:.56rem;">${esc(a.category)}</span><h3>${esc(a.title)}</h3><small style="color:var(--muted);margin-top:auto;">📌 ${esc(a.source)} · ${esc(formatDatePt(a.publishedIso))}</small></div></a>`).join('')}
    </div>
  `;

  fs.writeFileSync(path.join(outDir, 'index.html'), layout(`${site.name} | Arquivos Públicos, Notícias e Comunidade`, site.tagline, '/', homeHtml));

  const buyerGuides = {
    'o-contato-seres-nao-humanos': {
      slug: 'guia-visao-noturna-vigilia',
      tag: 'Guia de Compra · Vigília Noturna',
      title: 'Como Escolher Binóculo ou Monóculo de Visão Noturna Infravermelho para Vigília Noturna',
      desc: 'Critérios técnicos reais (alcance IR 850nm, resolução do sensor, tripé e autonomia) para observar o céu noturno sem gastar errado.',
      sections: [
        ['1. Monóculo ou Binóculo de Visão Noturna: qual escolher?', 'Para vigílias curtas e mobilidade em trilha, o monóculo digital é mais leve e cabe no bolso. Já para sessões longas de observação do céu ou monitoramento fixo em sítio/fazenda, o binóculo infravermelho oferece apoio melhor, menor cansaço visual e encaixe estável em tripé.'],
        ['2. O que realmente importa na ficha técnica (sem cair em exagero)', 'Desconfie de anúncios que prometem alcance infinito sem especificar o iluminador. Priorize modelos com LED infravermelho 850nm ajustável em níveis, gravação em cartão microSD (1080p ou 4K real do sensor) e rosca padrão 1/4 para tripé — porque qualquer tremor na mão borra objetos distantes à noite.'],
        ['3. Energia, tripé e registro de campo', 'Em noites frias ou úmidas, a bateria descarrega mais rápido. Sempre que possível, combine o equipamento com tripé hidráulico firme e bateria externa ou modelo recarregável por USB-C. Para perímetro residencial ou rural fixo, câmeras externas PTZ Starlight ou solares com gravação contínua complementam a vigília.'],
      ],
      q: 'visão noturna infravermelho tripé câmera',
    },
    'o-primeiro-contato': {
      slug: 'guia-primeiro-telescopio',
      tag: 'Guia de Compra · Astronomia & Céu Profundo',
      title: 'Como Escolher Seu Primeiro Telescópio Astronômico (Refrator, Refletor ou Binóculo 15x70)',
      desc: 'Comparativo prático entre telescópios refratores, refletores newtonianos e binóculos astronômicos para observar Lua, planetas e céu profundo.',
      sections: [
        ['1. A regra nº 1: abertura (mm) vale mais que "aumento de 600x"', 'Iniciantes costumam olhar apenas o número de aumento na caixa, mas o que define nitidez e brilho é o diâmetro da lente ou espelho (abertura em mm). Um refrator de 70mm a 100mm ou refletor de 130mm a 150mm entrega imagens muito mais nítidas do que modelos genéricos com lentes pequenas.'],
        ['2. Refrator, Refletor ou Binóculo Astronômico?', 'O telescópio refrator (lentes) exige quase zero manutenção e é ótimo para Lua e planetas. O refletor newtoniano (espelho, como 130mm ou 150mm) entrega mais abertura por real investido para nebulosas e aglomerados. Já um binóculo astronômico 15x70 ou 20x80 em tripé é o caminho mais rápido para varrer o céu inteiro com campo amplo.'],
        ['3. Próximo passo: oculares, filtros e astrofotografia', 'Comece dominando a busca com a ocular de menor aumento (20mm ou 25mm) antes de passar para 10mm ou 4mm. Quando quiser registrar planetas e a Lua no computador, câmeras planetárias dedicadas USB 3.0 entregam muito mais definição do que segurar o celular na mão.'],
      ],
      q: 'telescópio celestron binóculo astronômico astrofotografia',
    },
    'seres-nao-humanos': {
      slug: 'guia-equipamentos-campo-energia',
      tag: 'Guia de Compra · Pesquisa de Campo',
      title: 'Kit de Pesquisa de Campo: Estação de Energia Portátil, Câmera 4K e Drone Estabilizado',
      desc: 'Como montar um setup confiável para expedições noturnas e registro em campo: autonomia elétrica, gravação estável e captação aérea.',
      sections: [
        ['1. Autonomia elétrica longe da tomada (Power Station LiFePO4)', 'Em observações noturnas, acampamentos ou áreas rurais, depender só do carro limita notebooks, câmeras e roteadores. Estações portáteis com bateria LiFePO4 (como linhas de 700Wh a 1400Wh) suportam centenas de ciclos e alimentam múltiplos aparelhos em 110V/220V e USB-C sem ruído de gerador a combustível.'],
        ['2. Registro em vídeo 4K e áudio limpo sem perda de foco', 'Câmeras de ação modernas com estabilização avançada e bom desempenho noturno permitem gravação contínua em campo com resistência à chuva. Para entrevistas, relatos de testemunhas ou registro sonoro ambiente, gravadores digitais dedicados com entradas XLR garantem áudio limpo sem depender do microfone interno do celular.'],
        ['3. Estabilização e mapeamento aéreo com drone', 'Gimbals de 3 eixos eliminam tremores em gravações com smartphone, enquanto drones compactos estabilizados facilitam reconhecer terreno, trilhas e áreas abertas com segurança antes do anoitecer (sempre respeitando as normas da ANAC/DECEA).'],
      ],
      q: 'estação energia bluetti câmera ação notebook drone',
    },
  };
  const myGuide = buyerGuides[site.slug];
  const urls = ['/', '/classificador', '/equipamentos', '/volta-as-aulas', ...(myGuide ? [`/${myGuide.slug}`] : []), '/sobre', '/privacidade', '/contato'];
  for (const d of dossiers) {
    urls.push(`/${d.slug}`);
    const fullUrl = `${siteUrl}/${d.slug}`;
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${d.title} — Arquivo Oficial no ${site.name}: ${fullUrl}`)}`;
    const dossiePicks = pickEquips(`${d.title} ${d.summary}`, 3, d.slug);
    const eqMid = renderMidEquip(dossiePicks, 'dossie');
    const eqBox = equips.length ? `<section class="eq-inline"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;"><strong style="color:var(--main);font-size:.9rem;text-transform:uppercase;">🔭 Equipamentos recomendados para este tema</strong><a href="/equipamentos" style="font-size:.78rem;font-weight:800;color:var(--main);text-decoration:none;">Ver catálogo completo (${equips.length}) &rarr;</a></div><div class="eq-grid-3">${renderEquipCards(dossiePicks, 'dossie')}</div></section>` : '';
    const extraGuideLink = myGuide ? `<p><a href="/${myGuide.slug}" style="font-weight:800;color:var(--main);">📘 Leia também: ${esc(myGuide.title)} &rarr;</a></p>` : '';
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p><article style="max-width:840px;margin:16px 0;"><span class="ed-tag">${esc(d.country)}</span><h1>${esc(d.title)}</h1><p style="font-size:1.05rem;color:var(--muted);">${esc(d.summary)}</p><div class="share-bar"><a class="share-btn share-wa" href="${waUrl}" target="_blank" rel="noopener">📲 Compartilhar no WhatsApp</a><button type="button" class="share-btn share-copy" data-copy-text="${esc(fullUrl)}">🔗 Copiar Link</button><a class="share-btn" style="background:#0f172a;color:#fff;" href="/classificador">🧭 Classificar Avistamento</a></div>${eqMid}<ul>${d.details.map((x) => `<li style="margin-bottom:8px;">${esc(x)}</li>`).join('')}</ul>${extraGuideLink}<p><a href="${esc(d.officialUrl)}" target="_blank" rel="noopener nofollow" style="display:inline-block;background:var(--main);color:var(--acc);padding:10px 16px;border-radius:6px;font-weight:800;text-decoration:none;">${esc(d.officialLabel)} &nearr;</a></p>${eqBox}</article>`;
    fs.writeFileSync(path.join(outDir, `${d.slug}.html`), layout(`${d.title} | ${site.name}`, d.summary, `/${d.slug}`, body));
  }
  for (const a of news) {
    urls.push(`/${a.slug}`);
    const fullUrl = `${siteUrl}/${a.slug}`;
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${a.title} — Veja no ${site.name}: ${fullUrl}`)}`;
    const schema = `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'NewsArticle', headline: a.title, image: [a.image], datePublished: a.publishedIso, author: { '@type': 'Organization', name: a.source, url: a.sourceUrl } })}</script>`;
    const artPicks = pickEquips(`${a.title} ${a.description}`, 3, a.slug);
    const eqMid = renderMidEquip(artPicks, 'noticia');
    const contextNote = `<div style="margin:14px 0;padding:12px 14px;background:var(--soft);border:1px solid var(--border);border-radius:6px;font-size:.9rem;color:var(--muted);"><strong>Contexto &amp; verificação:</strong> registro publicado originalmente por <strong>${esc(a.source)}</strong> em ${esc(formatDatePt(a.publishedIso))}. Você pode consultar o material original no link abaixo ou estruturar observações semelhantes no <a href="/classificador" style="color:var(--main);font-weight:800;">Classificador UAP (Escala de Hynek)</a>.${myGuide ? ` Confira também nosso <a href="/${myGuide.slug}" style="color:var(--main);font-weight:800;">${esc(myGuide.title)}</a>.` : ''}</div>`;
    const eqBox = equips.length ? `<section class="eq-inline"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;"><strong style="color:var(--main);font-size:.9rem;text-transform:uppercase;">🔭 Equipamentos relacionados para observar e registrar</strong><a href="/equipamentos" style="font-size:.78rem;font-weight:800;color:var(--main);text-decoration:none;">Ver todos (${equips.length}) &rarr;</a></div><div class="eq-grid-3">${renderEquipCards(artPicks, 'noticia')}</div></section>` : '';
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar</a></p><article style="max-width:840px;margin:16px 0;"><span class="ed-tag">${esc(a.category)}</span><h1>${esc(a.title)}</h1><p><small>Fonte oficial: <a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow" style="color:var(--main);font-weight:800;">${esc(a.source)} &nearr;</a> (${esc(formatDatePt(a.publishedIso))})</small></p><div class="share-bar"><a class="share-btn share-wa" href="${waUrl}" target="_blank" rel="noopener">📲 Compartilhar no WhatsApp</a><button type="button" class="share-btn share-copy" data-copy-text="${esc(fullUrl)}">🔗 Copiar Link</button><a class="share-btn" style="background:#0f172a;color:#fff;" href="/classificador">🧭 Classificar Avistamento</a></div><img src="${esc(a.image)}" alt="${esc(a.title)}" style="width:100%;max-height:420px;object-fit:cover;border-radius:6px;">${eqMid}<p style="font-size:1.05rem;line-height:1.7;">${esc(a.description)}</p>${contextNote}<p><a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow" style="display:inline-block;background:var(--main);color:var(--acc);padding:10px 16px;border-radius:6px;font-weight:800;text-decoration:none;">Ler matéria original na fonte &rarr;</a></p>${eqBox}</article>`;
    fs.writeFileSync(path.join(outDir, `${a.slug}.html`), layout(`${a.title} | ${site.name}`, a.description, `/${a.slug}`, body, schema));
  }

  const clfBody = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p>
  <section style="max-width:820px;margin:16px 0;border:1px solid var(--border);border-top:4px solid var(--acc);border-radius:8px;padding:22px;background:#fff;">
    <span class="ed-tag">Web App Gratuito · Escala Hynek + GEIPAN</span>
    <h1 style="margin:8px 0 6px;">🧭 Classificador Estruturado de Avistamento UAP</h1>
    <p style="margin:0;color:var(--muted);font-size:.95rem;">Preencha as características observadas para gerar na hora um relatório organizado segundo a <strong>Escala de Hynek</strong> e critérios de triagem do <strong>GEIPAN (França)</strong>. Nenhum dado sai do seu navegador até você escolher compartilhar.</p>
    <form id="clfForm">
      <div class="clf-grid">
        <div class="clf-field"><label for="cTipo">Tipo de fenômeno</label><select id="cTipo"><option value="LN">Luz noturna em movimento no céu</option><option value="DD">Objeto / disco visível de dia</option><option value="RV">Detecção por radar + visual</option><option value="CE1">Encontro próximo (&lt;150 m) apenas visual</option><option value="CE2">Encontro próximo com efeito físico/elétrico</option></select></div>
        <div class="clf-field"><label for="cMov">Comportamento de movimento</label><select id="cMov"><option value="reto">Linha reta e velocidade constante (avião/satélite)</option><option value="estacionario">Parado / pairando em silêncio</option><option value="brusco">Mudança brusca de direção ou aceleração extrema</option></select></div>
        <div class="clf-field"><label for="cDur">Duração aproximada</label><select id="cDur"><option value="< 1 min">Menos de 1 minuto</option><option value="1-5 min">Entre 1 e 5 minutos</option><option value="> 5 min">Mais de 5 minutos</option></select></div>
        <div class="clf-field"><label for="cTest">Testemunhas e registro</label><select id="cTest"><option value="1">1 testemunha (sem foto/vídeo)</option><option value="2+">2 ou mais testemunhas independentes</option><option value="midia">Com foto/vídeo original + metadados</option></select></div>
        <div class="clf-field"><label for="cLocal">Cidade / Estado</label><input type="text" id="cLocal" placeholder="Ex.: Varginha - MG"></div>
        <div class="clf-field"><label for="cData">Data aproximada</label><input type="date" id="cData"></div>
      </div>
      <button type="submit" style="background:var(--main);color:var(--acc);border:0;padding:11px 20px;border-radius:6px;font-weight:900;font-size:.92rem;cursor:pointer;">Gerar Relatório de Classificação &rarr;</button>
    </form>
    <div class="clf-result" id="clfRes"></div>
    ${equips.length ? `<section class="eq-inline"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;"><strong style="color:var(--main);font-size:.9rem;text-transform:uppercase;">🔭 Equipamentos para registrar próximos avistamentos</strong><a href="/equipamentos" style="font-size:.78rem;font-weight:800;color:var(--main);text-decoration:none;">Ver todos (${equips.length}) &rarr;</a></div><div class="eq-grid-3">${renderEquipCards(pickEquips('noturno avistamento vigilia telescopio', 3, 'classificador'), 'classificador')}</div></section>` : ''}
  </section>
  <script>(function(){
    var f=document.getElementById('clfForm'),out=document.getElementById('clfRes');if(!f||!out)return;
    var hynekMap={LN:'Luz Noturna (LN)',DD:'Disco Diurno (DD)',RV:'Radar-Visual (RV)',CE1:'Encontro Imediato de 1º Grau (CE1)',CE2:'Encontro Imediato de 2º Grau (CE2)'};
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var tp=document.getElementById('cTipo').value,mv=document.getElementById('cMov').value,dr=document.getElementById('cDur').value,ts=document.getElementById('cTest').value;
      var loc=(document.getElementById('cLocal').value||'Não informado').trim();
      var dt=document.getElementById('cData').value||'Não informada';
      var score=(mv==='brusco'?2:mv==='estacionario'?1:0)+(ts==='midia'?2:ts==='2+'?1:0)+(dr==='> 5 min'?1:0)+((tp==='RV'||tp==='CE2')?2:tp==='CE1'?1:0);
      var geipan=mv==='reto'&&ts==='1'?'Classe A/B provável (verificar tráfego aéreo, Starlink ou satélite)':score>=4?'Classe C/D de prioridade (merece checagem cruzada de radar/clima)':'Classe C (dados insuficientes — colete hora exata e direção cardeal)';
      var txt='RELATÓRIO DE AVISTAMENTO UAP (${site.name})\\n• Local: '+loc+'\\n• Data: '+dt+'\\n• Hynek: '+hynekMap[tp]+'\\n• Movimento: '+mv+' | Duração: '+dr+'\\n• Testemunhas/Mídia: '+ts+'\\n• Triagem (critério GEIPAN): '+geipan+'\\n• Gerado em: ${siteUrl}/classificador';
      var wa='https://api.whatsapp.com/send?text='+encodeURIComponent(txt);
      var ml='mailto:chonei.contato@gmail.com?subject='+encodeURIComponent('Relato UAP — '+loc)+'&body='+encodeURIComponent(txt);
      out.style.display='block';
      out.innerHTML='<strong style="color:var(--main);font-size:1rem;">✅ Classificação Gerada: '+hynekMap[tp]+'</strong><p style="margin:6px 0;font-size:.9rem;"><strong>Triagem (critério GEIPAN):</strong> '+geipan+'</p><pre style="white-space:pre-wrap;background:#fff;border:1px solid var(--border);padding:12px;border-radius:6px;font-size:.82rem;">'+txt.replace(/[<>]/g,'')+'</pre><div class="share-bar"><button type="button" class="share-btn share-copy" data-copy-text="'+txt.replace(/"/g,'&quot;')+'">📋 Copiar Relatório</button><a class="share-btn share-wa" href="'+wa+'" target="_blank" rel="noopener">📲 Enviar no WhatsApp</a><a class="share-btn" style="background:#0f172a;color:#fff;" href="'+ml+'">✉️ Enviar para a Redação</a></div>';
    });
  })();</script>`;
  fs.writeFileSync(path.join(outDir, 'classificador.html'), layout(`Classificador de Avistamento UAP (Escala Hynek) | ${site.name}`, 'Ferramenta interativa gratuita para estruturar e classificar relatos UAP segundo a Escala de Hynek e critérios GEIPAN.', '/classificador', clfBody));

  const eqBody = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p>
  <section style="margin:16px 0;">
    <span class="ed-tag">Curadoria Oficial · Mercado Livre</span>
    <h1 style="margin:8px 0 6px;">🔭 Equipamentos Recomendados (${equips.length} itens selecionados)</h1>
    <p style="margin:0;color:var(--muted);font-size:.95rem;">Seleção editorial de equipamentos para observação do céu, vigília noturna, astrofotografia e pesquisa de campo.</p>
    <div class="eq-note"><strong>Transparência:</strong> como afiliado do Mercado Livre, podemos receber comissão por compras qualificadas feitas através dos links abaixo, sem nenhum custo extra para você. Preços, estoque e frete são consultados em tempo real diretamente no Mercado Livre.</div>
    <div class="timeline-filters" aria-label="Filtrar equipamentos por categoria">
      <button type="button" class="tl-btn active" data-eq="all">Todos (${equips.length})</button>
      ${equipCats.map((cat) => `<button type="button" class="tl-btn" data-eq="${esc(cat)}">${esc(cat)}</button>`).join('')}
    </div>
    <div class="eq-grid" id="eqGrid">
      ${equips.map((eq) => `<article class="eq-card" data-s="1" data-cat="${esc(eq.categoria)}"><img class="eq-img" src="${esc(eq.foto)}" alt="${esc(eq.titulo)}" loading="lazy"><div class="eq-body"><span class="ed-tag" style="font-size:.58rem;">${esc(eq.categoria)}</span><h3>${esc(eq.titulo)}</h3><a class="eq-cta" href="${esc(eq.link)}" target="_blank" rel="noopener noreferrer sponsored nofollow">Ver preço e oferta no Mercado Livre &nearr;</a></div></article>`).join('')}
    </div>
  </section>
  <script>(function(){document.querySelectorAll('[data-eq]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-eq]').forEach(function(x){x.classList.remove('active');});b.classList.add('active');var f=b.getAttribute('data-eq');document.querySelectorAll('#eqGrid .eq-card').forEach(function(it){it.style.display=(f==='all'||it.getAttribute('data-cat')===f)?'flex':'none';});});});})();</script>`;
  if (myGuide) {
    const gPicks = pickEquips(myGuide.q, 4, `guide:${myGuide.slug}`);
    const gBody = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p>
    <article class="guide-box">
      <span class="ed-tag">${esc(myGuide.tag)}</span>
      <h1>${esc(myGuide.title)}</h1>
      <p style="font-size:1.05rem;color:var(--muted);">${esc(myGuide.desc)}</p>
      <div class="eq-note"><strong>Transparência:</strong> guia editorial independente. Os links abaixo levam para anúncios oficiais no Mercado Livre (sem custo adicional ao comprador).</div>
      ${myGuide.sections.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('')}
      <h2>Equipamentos Selecionados para Este Perfil</h2>
      <div class="eq-grid">${renderEquipCards(gPicks, `guia_${myGuide.slug}`)}</div>
      <p style="margin-top:18px;"><a href="/equipamentos" style="font-weight:800;color:var(--main);">Ver catálogo completo (${equips.length} equipamentos) &rarr;</a></p>
    </article>`;
    fs.writeFileSync(path.join(outDir, `${myGuide.slug}.html`), layout(`${myGuide.title} | ${site.name}`, myGuide.desc, `/${myGuide.slug}`, gBody));
  }
  fs.writeFileSync(path.join(outDir, 'equipamentos.html'), layout(`Equipamentos Recomendados para Observação | ${site.name}`, `Curadoria de ${equips.length} equipamentos selecionados no Mercado Livre para observação do céu, vigília e pesquisa de campo.`, '/equipamentos', eqBody));

  const backSchoolEv = seasonalList.find((ev) => ev.id === 'volta-as-aulas');
  const isBackSchoolActive = activeSeason?.id === 'volta-as-aulas';
  const backSchoolProds = isBackSchoolActive ? (backSchoolEv?.products || []) : [];
  const vaBody = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p>
  <section style="margin:16px 0;">
    <span class="ed-tag">📅 Especial Volta às Aulas · ${isBackSchoolActive ? 'Ativo até 10/02' : 'Temporada Encerrada'}</span>
    <h1 style="margin:8px 0 6px;">🎒 Guia &amp; Ofertas de Volta às Aulas (Mochila, Cadernos, Material Escolar e Tablet)</h1>
    ${backSchoolProds.length
      ? `<p style="margin:0;color:var(--muted);font-size:.95rem;">Seleção temporária no Mercado Livre para famílias que precisam fechar a lista escolar com praticidade — ativa até <strong>10/02</strong>.</p>
      <div class="eq-note"><strong>Checklist rápido antes de comprar:</strong> confira o número de matérias pedido pela escola (10 ou mais), prefira mochila com costura reforçada para o peso diário e verifique se o estojo comporta lápis, canetas e marca-textos sem apertar. Como afiliado do Mercado Livre, podemos receber comissão sem custo adicional para você.</div>
      <div class="eq-grid">${backSchoolProds.map((sp) => `<article class="eq-card" data-s="1"><img class="eq-img" src="${esc(sp.foto)}" alt="${esc(sp.titulo)}" loading="lazy"><div class="eq-body"><span class="ed-tag" style="font-size:.58rem;">${esc(sp.categoria)}</span><h3>${esc(sp.titulo)}</h3><a class="eq-cta" data-eq-track="${esc(sp.titulo)}" data-eq-place="pagina_volta_as_aulas" href="${esc(sp.link)}" target="_blank" rel="noopener noreferrer sponsored nofollow">Ver preço e oferta no Mercado Livre &nearr;</a></div></article>`).join('')}</div>`
      : `<div class="eq-note"><strong>Campanha sazonal encerrada em 10/02.</strong> Os produtos temporários de Volta às Aulas foram removidos automaticamente ao final do período e voltam apenas na próxima temporada.</div>`}
    <div class="eq-note" style="margin-top:18px;">🧭 Veio pelo portal de Astronomia &amp; UAP? <a href="/equipamentos" style="color:var(--main);font-weight:800;">Ver nossos ${equips.length} equipamentos de observação &rarr;</a></div>
  </section>`;
  fs.writeFileSync(path.join(outDir, 'volta-as-aulas.html'), layout(`Especial Volta às Aulas: Mochilas, Cadernos e Tablet | ${site.name}`, 'Seleção temporária de Volta às Aulas no Mercado Livre com mochila reforçada, kit papelaria, cadernos Tilibra 10 matérias e tablet de estudo.', '/volta-as-aulas', vaBody));
  for (const sp of [
    { s: 'sobre', t: `Sobre e Critério Editorial | ${site.name}`, b: `<h1>Sobre ${esc(site.name)}</h1><p>${esc(site.tagline)}</p><p><strong>Critério Editorial:</strong> Não publicamos notícias inventadas, boatos sem fonte ou relatos fictícios. Todas as matérias em tempo real são puxadas de feeds públicos de ciência, espaço, agências governamentais e veículos especializados, com crédito e link direto para a fonte original.</p>` },
    { s: 'privacidade', t: `Privacidade | ${site.name}`, b: `<h1>Política de Privacidade</h1><p>Métricas agregadas via Google Analytics 4 em conformidade com a LGPD.</p>` },
    { s: 'contato', t: `Contato e Envio de Relatos | ${site.name}`, b: `<h1>Contato &amp; Envio de Relatos</h1><p>Envie documentos públicos, links de fontes oficiais ou relatos detalhados (com data, hora, cidade e material original, se houver) para: <strong>chonei.contato@gmail.com</strong>.</p>` },
  ]) {
    fs.writeFileSync(path.join(outDir, `${sp.s}.html`), layout(sp.t, sp.t, `/${sp.s}`, `<article style="max-width:760px;margin:24px 0;">${sp.b}</article>`));
  }

  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  fs.writeFileSync(path.join(outDir, `${INDEXNOW_KEY}.txt`), `${INDEXNOW_KEY}\n`);
  fs.writeFileSync(path.join(outDir, 'ads.txt'), `google.com, ${ADSENSE_ID.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
  const rssItems = news.slice(0, 20).map((a) => `    <item><title>${esc(a.title)}</title><link>${siteUrl}/${a.slug}</link><guid>${siteUrl}/${a.slug}</guid><pubDate>${new Date(a.publishedIso).toUTCString()}</pubDate><description>${esc(a.description)}</description></item>`).join('\n');
  fs.writeFileSync(path.join(outDir, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${c.deep}"/><path d="M8 32C14 21 22.5 16 32 16C41.5 16 50 21 56 32C50 43 41.5 48 32 48C22.5 48 14 43 8 32Z" fill="${c.main}" stroke="${c.accent}" stroke-width="3"/><circle cx="32" cy="32" r="9.5" fill="#020617" stroke="${c.accent}" stroke-width="2.2"/><ellipse cx="32" cy="32" rx="2.4" ry="5.5" fill="${c.accent}"/><circle cx="29" cy="28.5" r="1.8" fill="#FFFFFF"/></svg>\n`);
  fs.writeFileSync(path.join(outDir, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.name)}</title><link>${siteUrl}/</link><description>${esc(site.tagline)}</description><language>pt-br</language>\n${rssItems}\n</channel></rss>\n`);
  console.log(`Generated UNIQUE M1 ${site.slug} (${news.length} niche items, ${dossiers.length} dossiers, ${urls.length} URLs)`);
}
