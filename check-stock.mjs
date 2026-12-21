import fs from 'node:fs';
import path from 'node:path';

// Verificador leve de disponibilidade na nuvem (GitHub Actions)
// Nunca remove por falso positivo (timeout/403); apenas marca inStock=false se 404/410 ou "Anúncio pausado" explícito.
const catalogPath = path.join(process.cwd(), 'data', 'ml-equipamentos.json');
if (!fs.existsSync(catalogPath)) process.exit(0);

const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8').replace(/^\uFEFF/, ''));
let checked = 0, paused = 0;

for (const slug of Object.keys(catalog)) {
  const list = catalog[slug] || [];
  for (const item of list) {
    checked++;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(item.link, {
        redirect: 'follow',
        signal: ctrl.signal,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PortfolioStockBot/1.0)' },
      });
      if (res.status === 404 || res.status === 410) {
        item.inStock = false;
        paused++;
      } else if (res.ok) {
        const html = await res.text();
        if (/An[úu]ncio pausado|Publica[çc][ãa]o pausada|Produto indispon[íi]vel/i.test(html)) {
          item.inStock = false;
          paused++;
        } else {
          item.inStock = true;
        }
      }
    } catch {
      // Em caso de timeout ou bloqueio de rede, preserva o estado atual para evitar falso positivo
    } finally {
      clearTimeout(t);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
}

fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
console.log(`Stock check concluido: ${checked} itens checados, ${paused} marcados como pausados/indisponiveis.`);
