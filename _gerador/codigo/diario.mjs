// Atualização diária: gera as páginas públicas com o céu de hoje (Brasília) e copia para a raiz do site.
// Só escreve por cima do que o gerador produz. O painel (index.html e app-*.js) não é tocado.
import fs from 'fs';
import { execFileSync } from 'child_process';

const raiz = '../..', hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
execFileSync(process.execPath, ['site.mjs', hoje], { stdio: 'inherit' });

for (const s of ['mapa-astral-diario', 'lua-hoje']) {
  const h = fs.readFileSync(`dist/site/${s}/index.html`, 'utf8');
  if (!h.includes(`datetime="${hoje}"`) || /undefined|NaN/.test(h) || h.length < 5000) throw new Error(`A página ${s} saiu errada. Nada foi copiado.`);
}
fs.cpSync('dist/site', raiz, { recursive: true });
console.log(`Céu de ${hoje} copiado para a raiz.`);
