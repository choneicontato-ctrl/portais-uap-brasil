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
    country: 'Estados Unidos (Pentágono / AARO / NARA)',
    title: 'Arquivos Públicos dos EUA: Pentágono (AARO), NARA e Lei de Desclassificação UAP',
    summary: 'O que o Departamento de Defesa dos EUA e os Arquivos Nacionais (NARA) já tornaram público sobre UAPs, audiências no Congresso e relatórios históricos.',
    officialUrl: 'https://www.aaro.mil/',
    officialLabel: 'Portal Oficial AARO (Pentágono)',
    details: [
      'A AARO (All-domain Anomaly Resolution Office) foi criada pelo Departamento de Defesa dos EUA para centralizar registros militares de Fenômenos Anômalos Não Identificados (UAPs).',
      'Os Arquivos Nacionais dos EUA (NARA — National Archives) mantêm a coleção oficial "Unidentified Anomalous Phenomena (UAP) Records", reunindo documentos históricos do Projeto Blue Book e registros governamentais desclassificados.',
      'Audiências públicas no Congresso norte-americano trouxeram testemunhos sob juramento de ex-oficiais de inteligência e pilotos militares sobre objetos com desempenho aeroespacial não explicado.',
    ],
  },
  {
    slug: 'dossie-brasil-arquivo-nacional-operacao-prato',
    country: 'Brasil (Arquivo Nacional / FAB / Operação Prato)',
    title: 'Arquivos Públicos do Brasil: Operação Prato (1977), Noite Oficial dos OVNIs (1986) e Arquivo Nacional',
    summary: 'O acervo público brasileiro no SIAN/Arquivo Nacional com milhares de páginas, croquis e registros da Força Aérea Brasileira (FAB).',
    officialUrl: 'https://www.gov.br/arquivonacional/pt-br',
    officialLabel: 'Arquivo Nacional do Brasil (Gov.br)',
    details: [
      'O Brasil é um dos países com maior volume de documentos militares oficialmente desclassificados sobre OVNIs, disponíveis para consulta pública no Sistema de Informações do Arquivo Nacional (SIAN).',
      'A Operação Prato (1977–1978, Colares/PA) gerou relatórios oficiais, fotografias e croquis produzidos por equipe da 1ª Zona Aérea da FAB.',
      'A "Noite Oficial dos OVNIs" (19 de maio de 1986) envolveu detecções simultâneas em radares do CINDACTA e interceptação por caças F-5E e Mirage III da FAB, com relatório oficial público.',
    ],
  },
  {
    slug: 'dossie-nasa-estudo-independente-uap',
    country: 'NASA (Estudo Independente UAP)',
    title: 'NASA e UAPs: O Relatório da Equipe de Estudo Independente e Dados Abertos',
    summary: 'Como a NASA passou a tratar Fenômenos Anômalos Não Identificados com metodologia científica aberta, sensores calibrados e inteligência artificial.',
    officialUrl: 'https://science.nasa.gov/uap/',
    officialLabel: 'Página Oficial UAP — NASA Science',
    details: [
      'A NASA formou uma equipe independente de cientistas para avaliar como dados de satélites, sensores atmosféricos e observatórios podem estudar UAPs com rigor científico.',
      'O relatório público recomenda o uso de aprendizado de máquina, padronização de relatos de pilotos civis e dados abertos para separar fenômenos naturais/tecnológicos conhecidos de anomalias reais.',
    ],
  },
  {
    slug: 'dossie-vaticano-observatorio-astronomico',
    country: 'Vaticano (Observatório Astronômico / Arquivos)',
    title: 'Vaticano, Astrobiologia e Fenômenos Não Explicados: O Que Existe de Público',
    summary: 'A posição pública do Observatório Astronômico do Vaticano sobre vida extraterrestre, astrobiologia e os debates históricos sobre arquivos.',
    officialUrl: 'https://www.vaticanobservatory.org/',
    officialLabel: 'Vatican Observatory (Oficial)',
    details: [
      'O Observatório Astronômico do Vaticano (Specola Vaticana) promove conferências científicas internacionais sobre astrobiologia, exoplanetas e a possibilidade de vida fora da Terra.',
      'Astrônomos oficiais do Vaticano já declararam publicamente que a existência de vida inteligente extraterrestre não entra em conflito com a teologia cristã.',
    ],
  },
  {
    slug: 'dossie-china-franca-geipan-reino-unido',
    country: 'China, França (GEIPAN) e Reino Unido (MoD)',
    title: 'China, França (GEIPAN / CNES) e Reino Unido: Como Outras Potências Registram UAPs',
    summary: 'Bases públicas da agência espacial francesa (GEIPAN), arquivos desclassificados do Ministério da Defesa britânico e iniciativas de monitoramento na China.',
    officialUrl: 'https://www.cnes-geipan.fr/',
    officialLabel: 'GEIPAN — Agência Espacial Francesa',
    details: [
      'A França mantém desde 1977 o GEIPAN (vinculado à agência espacial CNES), publicando online estatísticas e dossiês de avistamentos investigados por cientistas e autoridades.',
      'O Reino Unido transferiu milhares de páginas de arquivos do Ministério da Defesa (MoD) sobre OVNIs para o The National Archives.',
      'Na China, pesquisadores e observatórios (incluindo o radiotelescópio FAST) participam de programas de busca de tecnossinais (SETI) e monitoramento aeroespacial.',
    ],
  },
];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

for (const site of sites) {
  const siteUrl = `https://${site.slug}.pages.dev`;
  const outDir = path.join(process.cwd(), 'dist', site.slug);
  fs.mkdirSync(outDir, { recursive: true });
  const t = site.theme;

  const css = `:root{--bg:${t.bg};--sf:${t.surface};--tx:${t.text};--mu:${t.muted};--p:${t.primary};--acc:${t.accent};--bd:${t.border};--ease:cubic-bezier(0.165,0.84,0.44,1)}
@view-transition{navigation:auto}html{scroll-behavior:smooth}*{box-sizing:border-box}
body{margin:0;font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.68;-webkit-font-smoothing:antialiased}
#ux-read-bar{position:fixed;top:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,var(--p),var(--acc));transform-origin:0 50%;transform:scaleX(0);will-change:transform;z-index:9999;pointer-events:none}
.container{max-width:1140px;margin:0 auto;padding:0 18px}
.hdr{background:var(--sf);border-bottom:2px solid var(--p);position:sticky;top:0;z-index:50}
.hdr-in{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;gap:12px;flex-wrap:wrap}
.brand{font-weight:900;font-size:1.25rem;color:var(--tx);text-decoration:none;display:flex;align-items:center;gap:10px}
.badge-logo{background:var(--p);color:#040812;font-weight:900;padding:4px 10px;border-radius:6px;font-size:.85rem}
.nav{display:flex;gap:16px;flex-wrap:wrap}.nav a{color:var(--mu);text-decoration:none;font-weight:700;font-size:.86rem}.nav a:hover{color:var(--p)}
.hero{background:linear-gradient(135deg,var(--sf),#020617);border:1px solid var(--bd);border-left:5px solid var(--p);border-radius:12px;padding:28px;margin:20px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:16px;margin:16px 0}
.card{background:var(--sf);border:1px solid var(--bd);border-radius:10px;padding:18px;text-decoration:none;color:var(--tx);display:flex;flex-direction:column;gap:8px;transition:transform .2s var(--ease),border-color .2s var(--ease)}
.card:hover{transform:translateY(-2px);border-color:var(--p)}
.card img{width:100%;height:155px;object-fit:cover;border-radius:6px}
.tag{display:inline-block;background:rgba(56,189,248,.14);color:var(--p);border:1px solid var(--p);font-size:.7rem;font-weight:800;padding:2px 8px;border-radius:999px;align-self:flex-start;text-transform:uppercase}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--p);color:#040812;padding:10px 15px;border-radius:7px;text-decoration:none;font-weight:800;font-size:.86rem;transition:transform .18s var(--ease)}
.btn:active{transform:scale(0.98)}
.community-box{background:linear-gradient(135deg,rgba(34,197,94,.1),rgba(56,189,248,.08));border:1px solid var(--acc);border-radius:10px;padding:20px;margin:24px 0}
.ftr{border-top:1px solid var(--bd);margin-top:40px;padding:24px 0;font-size:.84rem;color:var(--mu)}`;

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
  <header class="hdr"><div class="container hdr-in">
    <a class="brand" href="/"><span class="badge-logo">${esc(site.short)}</span><span>${esc(site.name)}</span></a>
    <nav class="nav">
      <a href="/">Início</a>
      <a href="/#dossies">Arquivos Públicos</a>
      <a href="/#noticias">Notícias Tempo Real</a>
      <a href="/#comunidade">Comunidade</a>
      <a href="/sobre">Sobre</a>
    </nav>
  </div></header>
  <main class="container">${body}</main>
  <footer class="ftr"><div class="container">
    <strong>${esc(site.name)}</strong> — ${esc(site.tagline)}<br>
    <small>Fontes oficiais verificadas (NASA, AARO/Pentágono, Arquivo Nacional do Brasil, Vaticano, GEIPAN). <a href="/sobre" style="color:var(--p);">Sobre</a> · <a href="/privacidade" style="color:var(--p);">Privacidade</a> · <a href="/contato" style="color:var(--p);">Contato</a></small>
  </div></footer>
  <script>(function(){var rb=document.getElementById('ux-read-bar'),tk=false;window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){var sy=scrollY||0,mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(rb)rb.style.transform='scaleX('+Math.min(1,sy/mx).toFixed(4)+')';tk=false;});}},{passive:true});})();</script>
</body></html>`;

  const homeHtml = `
    <section class="hero">
      <span class="tag">Monitoramento &amp; Arquivos Públicos</span>
      <h1 style="margin:10px 0 8px;font-size:clamp(1.5rem,3vw,2.2rem);">${esc(site.name)}</h1>
      <p style="margin:0 0 12px;color:var(--mu);max-width:70ch;">${esc(site.tagline)}</p>
      <small style="color:var(--acc);font-weight:700;">Foco editorial: ${esc(site.focus)}</small>
    </section>

    <h2 id="dossies">📂 Arquivos Públicos Oficiais Desclassificados (Brasil &amp; Mundo)</h2>
    <div class="grid">
      ${DOSSIERS.map((d) => `<a class="card" href="/${d.slug}"><span class="tag">${esc(d.country)}</span><h3 style="margin:4px 0;font-size:1.05rem;">${esc(d.title)}</h3><p style="margin:0;font-size:.88rem;color:var(--mu);">${esc(d.summary)}</p><span style="color:var(--p);font-weight:800;font-size:.84rem;margin-top:auto;">Abrir dossiê completo &rarr;</span></a>`).join('')}
    </div>

    <section class="community-box" id="comunidade">
      <h2 style="margin:0 0 6px;">🛸 Comunidade, Pesquisas &amp; Ferramentas Interativas (Em Breve)</h2>
      <p style="margin:0;color:var(--mu);">Estamos reunindo pesquisadores, entusiastas e leitores do Brasil e do mundo interessados em registros oficiais, mapas de avistamentos e ciência espacial. Em breve: <strong>Web Apps e guias exclusivos</strong> para acompanhar dados públicos em tempo real.</p>
    </section>

    <h2 id="noticias">📡 Notícias &amp; Ciência Espacial em Tempo Real</h2>
    <div class="grid">
      ${news.slice(0, 16).map((a) => `<a class="card" href="/${a.slug}"><img src="${esc(a.image)}" alt="${esc(a.title)}" loading="lazy"><span class="tag">${esc(a.category)}</span><strong style="font-size:.94rem;">${esc(a.title)}</strong><small style="color:var(--mu);margin-top:auto;">Fonte: ${esc(a.source)} (${esc(a.publishedAt)})</small></a>`).join('')}
    </div>
  `;

  fs.writeFileSync(path.join(outDir, 'index.html'), layout(`${site.name} — Notícias e Arquivos Públicos UAP`, site.tagline, '/', homeHtml));

  const urls = ['/', '/sobre', '/privacidade', '/contato'];
  for (const d of DOSSIERS) {
    urls.push(`/${d.slug}`);
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--p);">&larr; Voltar para ${esc(site.name)}</a></p><article class="card" style="margin:16px 0;"><span class="tag">${esc(d.country)}</span><h1>${esc(d.title)}</h1><p style="color:var(--mu);font-size:1.02rem;">${esc(d.summary)}</p><ul>${d.details.map((x) => `<li style="margin-bottom:8px;">${esc(x)}</li>`).join('')}</ul><p><a class="btn" href="${esc(d.officialUrl)}" target="_blank" rel="noopener nofollow">${esc(d.officialLabel)} &nearr;</a></p></article>`;
    fs.writeFileSync(path.join(outDir, `${d.slug}.html`), layout(`${d.title} | ${site.name}`, d.summary, `/${d.slug}`, body));
  }

  for (const a of news) {
    urls.push(`/${a.slug}`);
    const body = `<p style="margin-top:16px;"><a href="/" style="color:var(--p);">&larr; Voltar</a></p><article class="card" style="margin:16px 0;"><span class="tag">${esc(a.category)}</span><h1>${esc(a.title)}</h1><p><small>Fonte oficial: <a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow" style="color:var(--p);">${esc(a.source)} &nearr;</a> (${esc(a.publishedAt)})</small></p><img src="${esc(a.image)}" alt="${esc(a.title)}" style="max-height:420px;object-fit:cover;"><p style="font-size:1.04rem;">${esc(a.description)}</p><p><a class="btn" href="${esc(a.sourceUrl)}" target="_blank" rel="noopener nofollow">Ler na fonte oficial &rarr;</a></p></article>`;
    fs.writeFileSync(path.join(outDir, `${a.slug}.html`), layout(`${a.title} | ${site.name}`, a.description, `/${a.slug}`, body));
  }

  for (const sp of [
    { s: 'sobre', t: `Sobre | ${site.name}`, b: `<h1>Sobre ${esc(site.name)}</h1><p>${esc(site.tagline)}</p>` },
    { s: 'privacidade', t: `Privacidade | ${site.name}`, b: `<h1>Política de Privacidade</h1><p>Métricas via Google Analytics 4 em conformidade com a LGPD.</p>` },
    { s: 'contato', t: `Contato | ${site.name}`, b: `<h1>Contato</h1><p>chonei.contato@gmail.com</p>` },
  ]) {
    fs.writeFileSync(path.join(outDir, `${sp.s}.html`), layout(sp.t, sp.t, `/${sp.s}`, `<article class="card" style="margin:20px 0;">${sp.b}</article>`));
  }

  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
  fs.writeFileSync(path.join(outDir, `${INDEXNOW_KEY}.txt`), `${INDEXNOW_KEY}\n`);
  fs.writeFileSync(path.join(outDir, 'ads.txt'), `google.com, ${ADSENSE_ID.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
  fs.writeFileSync(path.join(outDir, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.name)}</title><link>${siteUrl}/</link><description>${esc(site.tagline)}</description><language>pt-br</language></channel></rss>\n`);
  console.log(`Generated ${site.slug} (${urls.length} URLs)`);
}
