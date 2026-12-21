import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.join(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });

// Strict UAP/UFO/Space/Astrobiology keywords — excludes pop culture (Marvel/cinema) and generic weapons/politics
const EXCLUDE_NOISE_RE = /\b(marvel|vingadores|avengers|dc comics|netflix|disney|cinema|trailer|estreia|hq|quadrinho|playstation|xbox|nintendo|shipyard|frigate|icbm|missile|tank|artillery|ukraine|russia|gaza|israel|trump|biden|elei[cç][aã]o)\b/i;
const SPACE_UAP_RE = /\b(uap|ufo|ufos|ovni|ovnis|alien|aliens|alienigena|alienígena|extraterrestre|extraterrestres|seres n[aã]o humanos|n[aã]o identificado|pentagon|pentágono|aaro|nara|nasa|seti|astrobiolog|exoplanet|exoplaneta|james webb|jwst|vatican|vaticano|geipan|marte|mars|nebula|nebulosa|telescop|telescópio|astrophys|astrofísica|tecnossin|technosignature|biosignature|bioassinatura|radiotelesc|europa clipper|fermi|opera[cç][aã]o prato|varginha|roswell|blue book|soho|comet|cometa|3i\/atlas|oumuamua|gaia)\b/i;

const FEEDS = [
  // Portal 1: Governo, Defesa, Pentágono, Relatórios & Investigações
  {
    site: 'o-contato-seres-nao-humanos',
    url: 'https://ufo.com.br/feed/',
    source: 'Revista UFO Brasil',
    sourceUrl: 'https://ufo.com.br/',
    cat: 'Investigação UAP',
    filter: null,
  },
  {
    site: 'o-contato-seres-nao-humanos',
    url: 'https://www.twz.com/feed',
    source: 'The War Zone (Defesa)',
    sourceUrl: 'https://www.twz.com/',
    cat: 'Defesa & UAP',
    filter: /\b(uap|ufo|ufos|aaro|alien|extraterrestre|mystery drone|unidentified|balloon|radar anomaly|airspace incursion|pentagon uap|non-human)\b/i,
  },
  {
    site: 'o-contato-seres-nao-humanos',
    url: 'https://www.nasa.gov/news-release/feed/',
    source: 'NASA News Release',
    sourceUrl: 'https://www.nasa.gov/news/',
    cat: 'Agências Oficiais',
    filter: null,
  },

  // Portal 2: Ciência, NASA, SETI, Astrobiologia, Vaticano & YouTube
  {
    site: 'o-primeiro-contato',
    url: 'https://www.seti.org/rss.xml',
    source: 'SETI Institute',
    sourceUrl: 'https://www.seti.org/',
    cat: 'SETI & Astrobiologia',
    filter: null,
  },
  {
    site: 'o-primeiro-contato',
    url: 'https://www.vaticanobservatory.org/feed/',
    source: 'Vatican Observatory',
    sourceUrl: 'https://www.vaticanobservatory.org/',
    cat: 'Vaticano & Ciência',
    filter: null,
  },
  {
    site: 'o-primeiro-contato',
    url: 'https://science.nasa.gov/feed/',
    source: 'NASA Science',
    sourceUrl: 'https://science.nasa.gov/',
    cat: 'NASA Science',
    filter: null,
  },
  {
    site: 'o-primeiro-contato',
    url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCLA_DiR1FfKNvjuUpBHmylQ',
    source: 'YouTube Oficial NASA',
    sourceUrl: 'https://www.youtube.com/@NASA',
    cat: 'YouTube Ciência',
    filter: null,
  },
  {
    site: 'o-primeiro-contato',
    url: 'https://www.universetoday.com/feed/',
    source: 'Universe Today',
    sourceUrl: 'https://www.universetoday.com/',
    cat: 'Astronomia & Espaço',
    filter: null,
  },
  {
    site: 'o-primeiro-contato',
    url: 'https://www.space.com/feeds/all',
    source: 'Space.com',
    sourceUrl: 'https://www.space.com/',
    cat: 'Espaço & Sinais',
    filter: SPACE_UAP_RE,
  },

  // Portal 3: Brasil, Casos Históricos, Relatos Públicos & Divulgação Científica BR
  {
    site: 'seres-nao-humanos',
    url: 'https://vigilia.com.br/feed/',
    source: 'Portal Vigília Brasil',
    sourceUrl: 'https://vigilia.com.br/',
    cat: 'Casos & Relatos BR',
    filter: null,
  },
  {
    site: 'seres-nao-humanos',
    url: 'https://www.inovacaotecnologica.com.br/boletim/rss.xml',
    source: 'Inovação Tecnológica',
    sourceUrl: 'https://www.inovacaotecnologica.com.br/',
    cat: 'Ciência BR',
    filter: SPACE_UAP_RE,
  },
  {
    site: 'seres-nao-humanos',
    url: 'https://revistagalileu.globo.com/rss/galileu/',
    source: 'Revista Galileu',
    sourceUrl: 'https://revistagalileu.globo.com/',
    cat: 'Ciência & Mistérios',
    filter: SPACE_UAP_RE,
  },
  {
    site: 'seres-nao-humanos',
    url: 'https://olhardigital.com.br/feed/',
    source: 'Olhar Digital',
    sourceUrl: 'https://olhardigital.com.br/',
    cat: 'Espaço & UAP BR',
    filter: SPACE_UAP_RE,
  },
  {
    site: 'seres-nao-humanos',
    url: 'https://canaltech.com.br/rss/',
    source: 'Canaltech',
    sourceUrl: 'https://canaltech.com.br/',
    cat: 'Espaço & Tecnologia',
    filter: SPACE_UAP_RE,
  },
  {
    site: 'seres-nao-humanos',
    url: 'https://phys.org/rss-feed/space-news/',
    source: 'Phys.org Space',
    sourceUrl: 'https://phys.org/space-news/',
    cat: 'Pesquisa Espacial',
    filter: SPACE_UAP_RE,
  },
];

const BAD_IMG = /logo-agenciabrasil|\.svg|1x1|ebc\.(png|gif)|CAPA\.png|Banner-Site|gravatar|avatar/i;
const isValidImg = (u = '') => /^https?:\/\//i.test(u) && !BAD_IMG.test(u);

const FALLBACK_IMAGES = {
  'o-contato-seres-nao-humanos': 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg',
  'o-primeiro-contato': 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg',
  'seres-nao-humanos': 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg',
};

const decodeHtml = (s = '') =>
  String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (s = '') =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? m[1].trim() : '';
}

async function parseFeed(feed) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; M1-UAP-Aggregator/2.0)' },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    const isAtom = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml);
    const blocks = isAtom
      ? [...xml.matchAll(/<entry[\s>]([\s\S]*?)<\/entry>/gi)].map((m) => m[1])
      : [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)].map((m) => m[1]);

    const out = [];
    for (const b of blocks.slice(0, 35)) {
      const title = decodeHtml(extractTag(b, 'title'));
      let link = '';
      if (isAtom) {
        const lm = b.match(/<link[^>]+href="([^"]+)"/i);
        link = lm ? lm[1].trim() : '';
      } else {
        link = decodeHtml(extractTag(b, 'link'));
      }
      const descRaw = extractTag(b, 'description') || extractTag(b, 'media:description') || extractTag(b, 'content:encoded') || '';
      const desc = decodeHtml(descRaw).slice(0, 260) || title;

      if (!title || !link) continue;
      if (EXCLUDE_NOISE_RE.test(`${title} ${desc}`)) continue;
      if (feed.filter && !feed.filter.test(`${title} ${desc}`)) continue;

      const imgMatch =
        b.match(/<media:thumbnail[^>]+url="([^"]+)"/i) ||
        b.match(/<media:content[^>]+url="([^"]+)"/i) ||
        b.match(/<enclosure[^>]+url="([^"]+)"/i) ||
        descRaw.match(/<img[^>]+src="([^"]+)"/i) ||
        descRaw.match(/src=&quot;(https?:\/\/[^&]+)&quot;/i);
      let image = imgMatch ? imgMatch[1].replace(/&amp;/g, '&').trim() : '';
      if (!isValidImg(image)) {
        // Skip generic articles without photos on NASA/Space feeds? Keep if YouTube/UFO/Vigilia
        if (!/youtube\.com|ufo\.com\.br|vigilia\.com\.br|seti\.org|vaticanobservatory/i.test(feed.url)) continue;
        image = FALLBACK_IMAGES[feed.site];
      }

      const pubRaw = extractTag(b, 'pubDate') || extractTag(b, 'published') || extractTag(b, 'updated') || '';
      const pubDate = pubRaw ? new Date(pubRaw) : new Date();
      const iso = Number.isNaN(pubDate.getTime()) ? new Date().toISOString() : pubDate.toISOString();
      const slug = slugify(title);
      if (!slug) continue;

      out.push({
        slug,
        title,
        description: desc,
        category: feed.cat,
        image,
        source: feed.source,
        sourceUrl: link,
        publishedAt: iso.split('T')[0],
        publishedIso: iso,
      });
    }
    return out;
  } catch {
    return [];
  }
}

const bySite = {
  'o-contato-seres-nao-humanos': [],
  'o-primeiro-contato': [],
  'seres-nao-humanos': [],
};

const apiKey = process.env.GEMINI_API_KEY;
async function translateToPtBr(item) {
  if (!apiKey || !item?.title || item.langPt) return item;
  // Skip already-Portuguese sources
  if (/ufo\.com\.br|vigilia\.com\.br|inovacaotecnologica|galileu|olhardigital|canaltech/i.test(item.sourceUrl || '')) {
    return { ...item, langPt: true };
  }
  try {
    const prompt = `Traduza de forma fiel e jornalística para o português do Brasil (sem inventar fatos). Retorne APENAS JSON {"title":"...","description":"..."}:\nTítulo: ${item.title}\nResumo: ${item.description}`;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
    });
    if (!r.ok) return item;
    const j = await r.json();
    const p = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    if (p.title) {
      return { ...item, title: String(p.title).trim(), description: String(p.description || item.description).trim(), langPt: true };
    }
  } catch {}
  return item;
}

for (const siteSlug of Object.keys(bySite)) {
  const siteFeeds = FEEDS.filter((f) => f.site === siteSlug);
  const fetched = (await Promise.all(siteFeeds.map(parseFeed))).flat();
  const outPath = path.join(dataDir, `${siteSlug}.json`);
  const prev = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8').replace(/^\uFEFF/, '')) : [];
  const map = new Map();
  for (const it of [...prev, ...fetched]) {
    if (it?.slug && it?.title && !map.has(it.slug)) {
      map.set(it.slug, it);
    }
  }
  let merged = [...map.values()]
    .sort((a, b) => new Date(b.publishedIso).getTime() - new Date(a.publishedIso).getTime())
    .slice(0, 48);
  if (apiKey) {
    let translatedCount = 0;
    for (let i = 0; i < merged.length && translatedCount < 6; i++) {
      if (!merged[i].langPt) {
        merged[i] = await translateToPtBr(merged[i]);
        translatedCount++;
      }
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(merged, null, 2));
  console.log(`[${siteSlug}] synced ${fetched.length} fresh / ${merged.length} total real niche items.`);
}
