import fs from 'node:fs';
import path from 'node:path';

// Trava pré-publicação (Regra 13): bloqueia build/deploy se houver link sem identificação oficial de afiliado.
const ALLOWED = [/^https:\/\/meli\.la\/[A-Za-z0-9]+$/i, /^https:\/\/mercadolivre\.com(\.br)?\/sec\//i];
const errors = [];

const mlPath = path.join(process.cwd(), 'data', 'ml-equipamentos.json');
if (fs.existsSync(mlPath)) {
  const cat = JSON.parse(fs.readFileSync(mlPath, 'utf8').replace(/^\uFEFF/, ''));
  for (const [slug, items] of Object.entries(cat)) {
    for (const it of items) {
      if (!it.titulo || !it.link || !ALLOWED.some((re) => re.test(it.link))) {
        errors.push(`[ml-equipamentos] ${slug}: link invalido ou sem afiliado -> ${it.titulo} (${it.link})`);
      }
    }
  }
}

const sPath = path.join(process.cwd(), 'calendario-sazonal.json');
if (fs.existsSync(sPath)) {
  const list = JSON.parse(fs.readFileSync(sPath, 'utf8').replace(/^\uFEFF/, ''));
  for (const ev of list) {
    for (const p of ev.products || []) {
      if (!p.titulo || !p.link || !ALLOWED.some((re) => re.test(p.link))) {
        errors.push(`[calendario-sazonal] ${ev.id}: link invalido -> ${p.titulo} (${p.link})`);
      }
    }
  }
}

if (errors.length) {
  console.error('BLOQUEIO REGRA 13:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('Regra 13 OK: todos os links de afiliado validados.');
