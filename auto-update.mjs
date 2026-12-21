import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.join(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });

const FEEDS = [
  { url: 'https://www.nasa.gov/rss/dyn/breaking_news.rss', source: 'NASA Official', sourceUrl: 'https://www.nasa.gov/news/', cat: 'NASA & Espaço' },
  { url: 'https://g1.globo.com/rss/g1/ciencia-e-saude/', source: 'G1 Ciência', sourceUrl: 'https://g1.globo.com/ciencia-e-saude/', cat: 'Ciência & UAP' },
  { url: 'https://agenciabrasil.ebc.com.br/rss/geral/feed.xml', source: 'Agência Brasil (EBC)', sourceUrl: 'https://agenciabrasil.ebc.com.br/', cat: 'Brasil & Ciência' },
];

const BAD_IMG = /logo-agenciabrasil|\.svg|1x1|ebc\.(png|gif)|CAPA\.png|Banner-Site/i;
const isValidImg = (u = '') => /^https?:\/\//i.test(u) && !BAD_IMG.test(u);

const decodeHtml = (s = '') =>
  String(s)
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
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

async function parseRss(feed) {
  try {
    const res = await fetch(feed.url, { headers: { 'User-Agent': 'UAP-Portal-Bot/1.0' } });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 12);
    const out = [];
    for (const m of items) {
      const b = m[1];
      const title = decodeHtml((b.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/i) || [])[1] || (b.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
      const link = ((b.match(/<link>([\s\S]*?)<\/link>/i) || [])[1] || '').trim();
      const descRaw = (b.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>|<description>([\s\S]*?)<\/description>/i) || [])[1] || '';
      const imgMatch =
        b.match(/<media:content[^>]+url="([^"]+)"/i) ||
        b.match(/<enclosure[^>]+url="([^"]+)"/i) ||
        b.match(/<imagem-destaque>([^<]+)<\/imagem-destaque>/i) ||
        descRaw.match(/<img[^>]+src="([^"]+)"/i);
      const image = imgMatch ? imgMatch[1].trim() : 'https://www.nasa.gov/wp-content/uploads/2023/09/uap-report-cover.jpg';
      if (!title || !isValidImg(image)) continue;
      const pubRaw = ((b.match(/<pubDate>([\s\S]*?)<\/pubDate>/i) || [])[1] || '').trim();
      const pubDate = pubRaw ? new Date(pubRaw) : new Date();
      const iso = Number.isNaN(pubDate.getTime()) ? new Date().toISOString() : pubDate.toISOString();
      const slug = slugify(title);
      if (!slug) continue;
      out.push({
        slug,
        title,
        description: decodeHtml(descRaw).slice(0, 240) || title,
        category: feed.cat,
        image,
        source: feed.source,
        sourceUrl: link || feed.sourceUrl,
        publishedAt: iso.split('T')[0],
        publishedIso: iso,
      });
    }
    return out;
  } catch {
    return [];
  }
}

const fetched = (await Promise.all(FEEDS.map(parseRss))).flat();
const outPath = path.join(dataDir, 'news.json');
const prev = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8').replace(/^\uFEFF/, '')) : [];
const map = new Map();
for (const it of [...fetched, ...prev]) {
  if (it?.slug && it?.title && !map.has(it.slug)) map.set(it.slug, it);
}
const merged = [...map.values()].sort((a, b) => new Date(b.publishedIso).getTime() - new Date(a.publishedIso).getTime()).slice(0, 60);
fs.writeFileSync(outPath, JSON.stringify(merged, null, 2));
console.log(`Synced ${merged.length} real science/space/UAP news items.`);
