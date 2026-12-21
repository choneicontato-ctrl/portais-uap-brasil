import fs from 'node:fs';
import path from 'node:path';

const sites = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites.json'), 'utf8'));
const newsPath = path.join(process.cwd(), 'data', 'news.json');
const news = fs.existsSync(newsPath) ? JSON.parse(fs.readFileSync(newsPath, 'utf8').replace(/^\uFEFF/, '')) : [];

const INDEXNOW_KEY = '4f8a2c9e1b7d3a6f5e0c8d2a9b4e7f1c';
const ADSENSE_ID = 'ca-pub-9496112845527598';
const GSC_META = 'ykKJG_ia--MXlgVjE9WdEIVYh3yw3YnrN5ENlqCPX0E';
const BING_META = '088DE7E39F115B8D192E6809D85F0D91';
const PINTEREST_META = 'a6828acd65335c6022b7104037225c99';
const GA4_ID = 'G-WZX972667G';
const today = new Date().toISOString().split('T')[0];

const DOSSIERS = [
  {
    slug: 'dossie-pentagono-aaro-nara-eua',
    country: 'EUA (Pentágono / AARO / NARA)',
    title: 'Arquivos Públicos dos EUA: Pentágono (AARO), NARA e Lei de Desclassificação UAP',
    summary: 'O que o Departamento de Defesa dos EUA e os Arquivos Nacionais (NARA) já tornaram público sobre UAPs, audiências no Congresso e relatórios históricos.',
    officialUrl: 'https://www.aaro.mil/',
    officialLabel: 'Portal Oficial AARO (Pentágono)',
    details: [
      'A AARO (All-domain Anomaly Resolution Office) centraliza registros militares de Fenômenos Anômalos Não Identificados (UAPs).',
      'Os Arquivos Nacionais dos EUA (NARA) mantêm a coleção oficial "Unidentified Anomalous Phenomena (UAP) Records" com documentos históricos desclassificados.',
      'Audiências públicas no Congresso norte-americano trouxeram testemunhos sob juramento de ex-oficiais de inteligência e pilotos militares.',
    ],
  },
  {
    slug: 'dossie-brasil-arquivo-nacional-operacao-prato',
    country: 'Brasil (Arquivo Nacional / FAB)',
    title: 'Arquivos Públicos do Brasil: Operação Prato (1977), Noite Oficial dos OVNIs (1986)',
    summary: 'O acervo público brasileiro no SIAN/Arquivo Nacional com milhares de páginas, croquis e registros da Força Aérea Brasileira (FAB).',
    officialUrl: 'https://www.gov.br/arquivonacional/pt-br',
    officialLabel: 'Arquivo Nacional do Brasil (Gov.br)',
    details: [
      'O Brasil é um dos países com maior volume de documentos militares oficialmente desclassificados sobre OVNIs no SIAN.',
      'A Operação Prato (1977–1978, Colares/PA) gerou relatórios oficiais, fotografias e croquis da 1ª Zona Aérea da FAB.',
      'A "Noite Oficial dos OVNIs" (1986) envolveu detecções em radares do CINDACTA e interceptação por caças F-5E e Mirage III.',
    ],
  },
  {
    slug: 'dossie-nasa-estudo-independente-uap',
    country: 'NASA (Estudo Independente UAP)',
    title: 'NASA e UAPs: O Relatório da Equipe de Estudo Independente e Dados Abertos',
    summary: 'Como a NASA passou a tratar Fenômenos Anômalos Não Identificados com metodologia científica aberta e sensores calibrados.',
    officialUrl: 'https://science.nasa.gov/uap/',
    officialLabel: 'Página Oficial UAP — NASA Science',
    details: [
      'A NASA formou uma equipe independente de cientistas para avaliar dados de satélites e sensores atmosféricos.',
      'O relatório público recomenda aprendizado de máquina, padronização de relatos de pilotos e dados abertos.',
    ],
  },
  {
    slug: 'dossie-vaticano-observatorio-astronomico',
    country: 'Vaticano (Observatório Astronômico)',
    title: 'Vaticano, Astrobiologia e Fenômenos Não Explicados: O Que Existe de Público',
    summary: 'A posição pública do Observatório Astronômico do Vaticano sobre vida extraterrestre, astrobiologia e arquivos.',
    officialUrl: 'https://www.vaticanobservatory.org/',
    officialLabel: 'Vatican Observatory (Oficial)',
    details: [
      'O Observatório Astronômico do Vaticano (Specola Vaticana) promove conferências científicas internacionais sobre astrobiologia.',
      'Astrônomos oficiais do Vaticano já declararam publicamente que a existência de vida inteligente extraterrestre não conflita com a teologia.',
    ],
  },
  {
    slug: 'dossie-china-franca-geipan-reino-unido',
    country: 'China, França (GEIPAN) e Reino Unido',
    title: 'China, França (GEIPAN / CNES) e Reino Unido: Como Outras Potências Registram UAPs',
    summary: 'Bases públicas da agência espacial francesa (GEIPAN), arquivos do Ministério da Defesa britânico e monitoramento na China.',
    officialUrl: 'https://www.cnes-geipan.fr/',
    officialLabel: 'GEIPAN — Agência Espacial Francesa',
    details: [
      'A França mantém desde 1977 o GEIPAN (CNES), publicando online estatísticas e dossiês de avistamentos.',
      'O Reino Unido transferiu milhares de páginas do Ministério da Defesa (MoD) para o The National Archives.',
      'Na China, observatórios e o radiotelescópio FAST participam de programas de busca de tecnossinais (SETI).',
    ],
  },
];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const lead = news[0] || {
  slug: DOSSIERS[0].slug,
  title: DOSSIERS[0].title,
  description: DOSSIERS[0].summary,
  category: 'Arquivos Públicos',
  image: 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg',
  source: 'AARO / NARA',
  publishedAt: today,
};
const secondary = news.slice(1, 4);
const latestFive = news.slice(4, 9);
const topFive = news.slice(0, 5);
const remaining = news.slice(9, 25);

for (const site of sites) {
  const siteUrl = `https://${site.slug}.pages.dev`;
  const outDir = path.join(process.cwd(), 'dist', site.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const c = site.colors;

  const css = `:root{
  --main:${c.main};--top:${c.top};--deep:${c.deep};--acc:${c.accent};
  --bg:#FFFFFF;--soft:#F8FAF9;--tx:#171717;--muted:#666666;--border:#E2E5E2;
  --ease:cubic-bezier(0.165,0.84,0.44,1);
}
@view-transition{navigation:auto}html{scroll-behavior:smooth}*{box-sizing:border-box}
body{margin:0;font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.52;-webkit-font-smoothing:antialiased}
#ux-read-bar{position:fixed;top:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,var(--acc),var(--main));transform-origin:0 50%;transform:scaleX(0);will-change:transform;z-index:9999;pointer-events:none}
.container{max-width:1240px;margin:0 auto;padding:0 18px}
.utility-bar{background:#FFFFFF;border-bottom:1px solid var(--border);font-size:.76rem;height:31px;display:flex;align-items:center}
.utility-inner{display:flex;justify-content:space-between;align-items:center;width:100%}
.utility-links{display:flex;gap:16px;overflow-x:auto}.utility-links a{text-decoration:none;font-weight:800;color:var(--main);white-space:nowrap}
.main-header{background:linear-gradient(180deg,var(--top),var(--main));color:#FFFFFF;min-height:80px;display:flex;align-items:center;border-bottom:3px solid var(--acc)}
.header-grid{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 18px;width:100%;flex-wrap:wrap}
.brand-left{display:flex;align-items:center;gap:14px;text-decoration:none;color:#fff}
.m1-badge{background:rgba(255,255,255,.12);border:2px solid var(--acc);color:var(--acc);font-weight:900;font-size:1.4rem;padding:4px 12px;border-radius:6px}
.brand-title{font-size:1.45rem;font-weight:800;line-height:1.1}.brand-slogan{font-size:.82rem;color:var(--acc);font-weight:600}
.search-form{display:flex;align-items:center;background:#fff;border-radius:999px;padding:0 14px;height:36px;width:250px;border:2px solid var(--acc)}
.search-form input{border:0;outline:0;width:100%;font-size:.84rem;background:transparent}
.nav-bar{background:var(--deep);position:sticky;top:0;z-index:50;box-shadow:0 2px 5px rgba(0,0,0,.16)}
.nav-scroll{display:flex;align-items:center;overflow-x:auto;height:39px;gap:4px}
.nav-scroll a{color:#fff;text-decoration:none;font-weight:700;font-size:.75rem;padding:0 13px;height:100%;display:inline-flex;align-items:center;white-space:nowrap;text-transform:uppercase}
.nav-scroll a:hover{color:var(--acc)}
.live-ticker-bar{background:#F4F6F8;border-bottom:1px solid var(--border);padding:6px 0;font-size:.79rem}
.live-ticker-inner{display:flex;align-items:center;gap:10px;overflow:hidden}
.live-pill{background:var(--main);color:var(--acc);font-weight:800;font-size:.69rem;padding:3px 9px;border-radius:3px;white-space:nowrap}
.fold-matrix{display:grid;grid-template-columns:minmax(0,1fr) 268px;gap:18px;margin-top:14px}
.hero-pair{display:grid;grid-template-columns:1.38fr 1fr;gap:18px;padding-bottom:16px;border-bottom:1px solid var(--border)}
.lead-story{position:relative;border-radius:4px;overflow:hidden;background:#0b1120;display:block;text-decoration:none;height:360px}
.lead-story img{width:100%;height:100%;object-fit:cover;display:block}
.lead-overlay{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:20px;background:linear-gradient(180deg,transparent 20%,rgba(0,0,0,.92) 100%);color:#fff}
.ed-tag{display:inline-block;background:var(--acc);color:#0f172a;font-size:.68rem;font-weight:900;padding:3px 8px;border-radius:2px;text-transform:uppercase;align-self:flex-start}
.sec-list{display:flex;flex-direction:column;justify-content:space-between;gap:10px}
.sec-item{display:grid;grid-template-columns:138px 1fr;gap:11px;padding-bottom:10px;border-bottom:1px solid var(--border);text-decoration:none;color:var(--tx);align-items:center}
.sec-item img{width:138px;height:94px;object-fit:cover;border-radius:3px}
.sec-item h3{margin:2px 0;font-size:.92rem;line-height:1.24}
.sidebar-box{border:1px solid var(--border);border-top:3px solid var(--main);border-radius:4px;padding:13px 15px;background:var(--soft)}
.rank-item{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--border);text-decoration:none;color:var(--tx);font-size:.79rem;font-weight:700}
.rank-num{background:var(--main);color:var(--acc);border-radius:3px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-weight:900}
.section-head{margin:26px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center}
.section-head h2{margin:0;font-size:1rem;font-weight:800;color:var(--main);text-transform:uppercase;border-left:5px solid var(--acc);padding-left:9px}
.news-grid-5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.news-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.news-card{border:1px solid var(--border);border-radius:4px;overflow:hidden;background:#fff;text-decoration:none;color:var(--tx);display:flex;flex-direction:column;transition:transform .18s var(--ease)}
.news-card:hover{transform:translateY(-2px);box-shadow:0 5px 14px rgba(0,0,0,.08)}
.news-card img{width:100%;height:126px;object-fit:cover}
.news-card-body{padding:10px;display:flex;flex-direction:column;gap:5px;flex:1}
.news-card h3{margin:0;font-size:.83rem;line-height:1.28}
.community-arena{margin:24px 0;background:linear-gradient(135deg,var(--deep),var(--main));border:2px solid var(--acc);border-radius:8px;padding:20px;color:#fff}
.site-footer{background:var(--deep);color:#e2e8f0;margin-top:40px;padding:24px 0;font-size:.83rem;border-top:4px solid var(--acc)}
@media(max-width:1020px){.fold-matrix,.hero-pair{grid-template-columns:1fr}.news-grid-5,.news-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.news-grid-5,.news-grid{grid-template-columns:1fr}.search-form{width:100%}}`;

  fs.writeFileSync(path.join(outDir, 'styles.css'), css);

  const layout = (title, desc, canon, body, extra = '') => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="google-site-verification" content="${GSC_META}"><meta name="msvalidate.01" content="${BING_META}"><meta name="p:domain_verify" content="${PINTEREST_META}">
  <link rel="canonical" href="${siteUrl}${canon}">
  <link rel="stylesheet" href="/styles.css">
  <script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
  ${extra}
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}');</script>
</head>
<body>
  <div id="ux-read-bar" aria-hidden="true"></div>
  <div class="utility-bar"><div class="container utility-inner"><div class="utility-links"><a href="/">arquivo.uap</a><a href="/#dossies">pentágono &amp; nasa</a><a href="/#dossies">arquivo nacional brasil</a><a href="/#dossies">vaticano &amp; china</a></div><a href="/sobre" style="font-weight:700;color:var(--main);text-decoration:none;">Sobre</a></div></div>
  <header class="main-header"><div class="container header-grid">
    <a href="/" class="brand-left"><span class="m1-badge">${esc(site.short)}</span><div><div class="brand-title">${esc(site.name)}</div><div class="brand-slogan">${esc(site.tagline)}</div></div></a>
    <form class="search-form" onsubmit="event.preventDefault();var q=this.querySelector('input').value.toLowerCase();document.querySelectorAll('[data-s]').forEach(el=>{el.style.display=!q||el.textContent.toLowerCase().includes(q)?'':'none';});"><input type="search" placeholder="Buscar dossiê ou notícia..."></form>
  </div></header>
  <nav class="nav-bar"><div class="container nav-scroll">
    <a href="/">Início</a><a href="/#dossies">Arquivos Públicos</a><a href="/#ultimas">Tempo Real</a><a href="/#comunidade">Comunidade &amp; Web Apps</a><a href="/sobre">Sobre</a>
  </div></nav>
  <div class="live-ticker-bar"><div class="container live-ticker-inner"><span class="live-pill">TEMPO REAL</span><span style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(lead.title)} — Fonte: ${esc(lead.source)}</span></div></div>
  <main class="container">${body}</main>
  <footer class="site-footer"><div class="container" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;">
    <div><strong>${esc(site.name)}</strong> — Fontes oficiais: NASA, Pentágono (AARO/NARA), Arquivo Nacional do Brasil, Vaticano e GEIPAN.</div>
    <div><a href="/sobre" style="color:var(--acc);">Sobre</a> · <a href="/privacidade" style="color:var(--acc);">Privacidade</a> · <a href="/contato" style="color:var(--acc);">Contato</a></div>
  </div></footer>
  <script>(function(){var rb=document.getElementById('ux-read-bar'),tk=false;window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){var sy=scrollY||0,mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(rb)rb.style.transform='scaleX('+Math.min(1,sy/mx).toFixed(4)+')';tk=false;});}},{passive:true});})();</script>
</body></html>`;

  const homeHtml = `
    <section class="fold-matrix">
      <div>
        <div class="hero-pair">
          <a href="/${lead.slug}" class="lead-story" data-s="1">
            <img src="${esc(lead.image)}" alt="${esc(lead.title)}" fetchpriority="high">
            <div class="lead-overlay"><span class="ed-tag">${esc(lead.category)}</span><h1 style="margin:8px 0 4px;font-size:clamp(1.25rem,2vw,1.6rem);">${esc(lead.title)}</h1><small style="color:var(--acc);">Fonte: ${esc(lead.source)} (${esc(lead.publishedAt)})</small></div>
          </a>
          <div class="sec-list">
            ${secondary.map((a) => `<a href="/${a.slug}" class="sec-item" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}"><div><span class="ed-tag" style="font-size:.6rem;">${esc(a.category)}</span><h3>${esc(a.title)}</h3><small style="color:var(--muted);">${esc(a.source)}</small></div></a>`).join('')}
          </div>
        </div>
        <div class="section-head" id="ultimas"><h2>ÚLTIMAS NOTÍCIAS EM TEMPO REAL</h2></div>
        <div class="news-grid-5">
          ${latestFive.map((a) => `<a href="/${a.slug}" class="news-card" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><div class="news-card-body"><h3>${esc(a.title)}</h3><small style="color:var(--muted);margin-top:auto;">📌 ${esc(a.source)}</small></div></a>`).join('')}
        </div>
      </div>
      <aside>
        <div class="sidebar-box">
          <h3 style="margin:0 0 8px;color:var(--main);font-size:.92rem;text-transform:uppercase;border-bottom:1px solid var(--border);padding-bottom:6px;">MAIS LIDAS AGORA</h3>
          ${topFive.map((a, i) => `<a href="/${a.slug}" class="rank-item"><span class="rank-num">${i + 1}</span><span>${esc(a.title)}</span></a>`).join('')}
        </div>
      </aside>
    </section>

    <section class="community-arena" id="comunidade">
      <strong style="color:var(--acc);text-transform:uppercase;font-size:.82rem;">🛸 COMUNIDADE &amp; WEB APPS UAP (EM BREVE)</strong>
      <h2 style="margin:6px 0;">${esc(site.focus)}</h2>
      <p style="margin:0;opacity:.92;font-size:.92rem;">Estamos construindo a maior base de arquivos públicos desclassificados em português para a comunidade do Brasil e do mundo — em breve com 3 Web Apps e produtos exclusivos.</p>
    </section>

    <div class="section-head" id="dossies"><h2>ARQUIVOS PÚBLICOS OFICIAIS (PENTÁGONO, BRASIL, NASA, VATICANO, CHINA)</h2></div>
    <div class="news-grid">
      ${DOSSIERS.map((d) => `<a href="/${d.slug}" class="news-card" data-s="1" style="padding:14px;"><span class="ed-tag">${esc(d.country)}</span><h3 style="margin:8px 0 6px;font-size:.95rem;">${esc(d.title)}</h3><p style="margin:0;font-size:.82rem;color:var(--muted);">${esc(d.summary)}</p></a>`).join('')}
    </div>

    <div class="section-head"><h2>PLANTÃO DE CIÊNCIA, ESPAÇO &amp; UAP</h2></div>
    <div class="news-grid">
      ${remaining.map((a) => `<a href="/${a.slug}" class="news-card" data-s="1"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><div class="news-card-body"><h3>${esc(a.title)}</h3><small style="color:var(--muted);margin-top:auto;">📌 ${esc(a.source)}</small></div></a>`).join('')}
    </div>
  `;

  fs.writeFileSync(path.join(outDir, 'index.html'), layout(`${site.name} | Notícias e Arquivos Públicos UAP`, site.tagline, '/', homeHtml));

  const urls = ['/', '/sobre', '/privacidade', '/contato'];
  for (const d of DOSSIERS) {
    urls.push(`/${d.slug}`);
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar para ${esc(site.name)}</a></p><article style="max-width:820px;margin:16px 0;"><span class="ed-tag">${esc(d.country)}</span><h1>${esc(d.title)}</h1><p style="font-size:1.05rem;color:var(--muted);">${esc(d.summary)}</p><ul>${d.details.map((x) => `<li style="margin-bottom:8px;">${esc(x)}</li>`).join('')}</ul><p><a href="${esc(d.officialUrl)}" target="_blank" rel="noopener nofollow" style="display:inline-block;background:var(--main);color:var(--acc);padding:10px 16px;border-radius:6px;font-weight:800;text-decoration:none;">${esc(d.officialLabel)} &nearr;</a></p></article>`;
    fs.writeFileSync(path.join(outDir, `${d.slug}.html`), layout(`${d.title} | ${site.name}`, d.summary, `/${d.slug}`, body));
  }
  for (const a of news) {
    urls.push(`/${a.slug}`);
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--main);font-weight:800;">&larr; Voltar</a></p><article style="max-width:820px;margin:16px 0;"><span class="ed-tag">${esc(a.category)}</span><h1>${esc(a.title)}</h1><p><small>Fonte oficial: <a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow" style="color:var(--main);font-weight:800;">${esc(a.source)} &nearr;</a> (${esc(a.publishedAt)})</small></p><img src="${esc(a.image)}" alt="${esc(a.title)}" style="width:100%;max-height:420px;object-fit:cover;border-radius:6px;"><p style="font-size:1.04rem;line-height:1.7;">${esc(a.description)}</p><p><a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow" style="display:inline-block;background:var(--main);color:var(--acc);padding:10px 16px;border-radius:6px;font-weight:800;text-decoration:none;">Ler na fonte oficial &rarr;</a></p></article>`;
    fs.writeFileSync(path.join(outDir, `${a.slug}.html`), layout(`${a.title} | ${site.name}`, a.description, `/${a.slug}`, body));
  }
  for (const sp of [
    { s: 'sobre', t: `Sobre | ${site.name}`, b: `<h1>Sobre ${esc(site.name)}</h1><p>${esc(site.tagline)}</p>` },
    { s: 'privacidade', t: `Privacidade | ${site.name}`, b: `<h1>Política de Privacidade</h1><p>Métricas via Google Analytics 4 em conformidade com a LGPD.</p>` },
    { s: 'contato', t: `Contato | ${site.name}`, b: `<h1>Contato</h1><p>chonei.contato@gmail.com</p>` },
  ]) {
    fs.writeFileSync(path.join(outDir, `${sp.s}.html`), layout(sp.t, sp.t, `/${sp.s}`, `<article style="margin:24px 0;">${sp.b}</article>`));
  }

  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  fs.writeFileSync(path.join(outDir, `${INDEXNOW_KEY}.txt`), `${INDEXNOW_KEY}\n`);
  fs.writeFileSync(path.join(outDir, 'ads.txt'), `google.com, ${ADSENSE_ID.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
  fs.writeFileSync(path.join(outDir, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.name)}</title><link>${siteUrl}/</link><description>${esc(site.tagline)}</description><language>pt-br</language></channel></rss>\n`);
  console.log(`Generated M1-style ${site.slug} (${urls.length} URLs)`);
}
