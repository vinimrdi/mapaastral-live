// Agenda Reels, imagens e carrosséis do mapaastral.live no Instagram e no TikTok, pelo Buffer. Ninguém precisa abrir nada.
// Uso: node agenda.mjs PASTA_DA_FILA [--seco]
//   --seco confere cada envio com a ferramenta oficial do Buffer, sem mandar nada e sem precisar de chave.
// Regras: nunca agenda duas vezes o mesmo horário no mesmo canal, só mexe em canal do mapaastral e respeita o teto do plano.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const pasta = path.resolve(process.argv[2] || 'fila'), SECO = process.argv.includes('--seco');
const REDES = ['instagram', 'tiktok']; // nada pode ser agendado também no Muse: sairia duas vezes
const TETO = 10; // por canal, no plano grátis. Se a conta informar outro limite, vale o dela
const FOLGA = 20 * 60e3; // o que vence em menos de 20 minutos não entra
const fila = JSON.parse(fs.readFileSync(path.join(pasta, 'fila.json'), 'utf8'));
const quando = (v, rede) => new Date(`${v.data}T${v['hora_' + rede]}:00-03:00`);
const midias = (v, rede) => v.video ? [v.video] : v['imagens_' + rede];
const brasilia = d => new Date(d).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });

function buffer(args, entrada) {
  try {
    return JSON.parse(execFileSync('buffer', [...args, '--output', 'json', '--quiet'], { input: entrada, encoding: 'utf8', maxBuffer: 5e7, stdio: ['pipe', 'pipe', 'pipe'] }));
  } catch (e) {
    throw new Error(`Buffer, ${args.slice(0, 2).join(' ')}: ${(e.stderr || e.stdout || e.message).toString().slice(0, 600)}`);
  }
}
function envio(v, canal, rede) {
  const metadata = rede === 'instagram'
    ? { instagram: { type: v.video ? 'reel' : 'post', shouldShareToFeed: true, isAiGenerated: false } }
    : { tiktok: { isBrandOrganic: true, isAiGenerated: false } }; // o TikTok pede para avisar quando o post divulga o próprio negócio
  const assets = v.video
    ? [{ video: { url: path.join(pasta, v.video), metadata: { thumbnailOffset: v.capa_ms } } }]
    : midias(v, rede).map((f, i, todas) => ({ image: { url: path.join(pasta, f), metadata: { altText: todas.length > 1 ? v.alts[i] : v.alt } } }));
  return {
    channelId: canal, schedulingType: 'automatic', mode: 'customScheduled', dueAt: quando(v, rede).toISOString(), text: v[rede], assets, metadata,
  };
}
const resumo = t => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, t + '\n\n'); };

for (const v of fila) for (const rede of REDES) for (const f of midias(v, rede)) if (!fs.existsSync(path.join(pasta, f))) throw new Error(`Falta o arquivo ${f}`);

if (SECO) {
  for (const v of fila) for (const rede of REDES) buffer(['posts', 'create', '--dry-run', '--input', '-'], JSON.stringify(envio(v, '000000000000000000000000', rede)));
  resumo(`Conferência a seco: ${fila.length * REDES.length} envios aceitos pela ferramenta do Buffer. Nada foi publicado.`);
  process.exit(0);
}
// Trava: enquanto o arquivo PARADO existir na pasta da fila, nada é agendado, com ou sem chave.
const trava = path.join(pasta, 'PARADO');
if (fs.existsSync(trava)) {
  resumo(`**Fila parada.** ${fs.readFileSync(trava, 'utf8').trim()} Nada foi publicado.`);
  process.exit(0);
}
if (!process.env.BUFFER_API_KEY) {
  resumo('**Falta a chave do Buffer.** Crie o segredo BUFFER_API_KEY neste repositório. Nada foi publicado.');
  process.exit(0);
}

const orgs = buffer(['account', '--fields', 'organizations.id,organizations.limits.scheduledPosts']).organizations;
const canais = {};
for (const o of orgs) {
  const r = buffer(['channels', 'list', '--organization-id', o.id, '--fields', 'id,name,displayName,service,isDisconnected,isQueuePaused']);
  for (const c of Array.isArray(r) ? r : r.items) {
    // Outras marcas podem morar na mesma conta. Só entra canal com mapaastral no nome.
    if (!/mapa[\W_]*astral/i.test(`${c.name} ${c.displayName}`) || !REDES.includes(c.service)) continue;
    if (canais[c.service]) throw new Error(`Há dois canais de ${c.service} com mapaastral no nome. Não vou escolher sozinho.`);
    canais[c.service] = { ...c, org: o.id, teto: o.limits?.scheduledPosts ?? TETO };
  }
}

const falhas = [];
for (const rede of REDES) {
  const c = canais[rede];
  if (!c) { falhas.push(`${rede}: nenhum canal do mapaastral ligado no Buffer.`); continue; }
  if (c.isDisconnected) { falhas.push(`${rede}: a ligação caiu. Reconecte o canal no Buffer.`); continue; }
  if (c.isQueuePaused) resumo(`Atenção: a fila de ${rede} está pausada no Buffer.`);

  const naOrdem = [...fila].sort((a, b) => quando(a, rede) - quando(b, rede));
  const listar = () => {
  const posts = [];
  for (let depois = null; ;) {
    const filtro = { organizationId: c.org, filter: { channelIds: [c.id], dueAt: { start: quando(naOrdem[0], rede).toISOString() } } };
    const r = buffer(['posts', 'list', '--input', '-', '--limit', '50', ...(depois ? ['--after', depois] : []),
      '--fields', 'items.id,items.status,items.dueAt,items.externalLink,items.error.message,pageInfo.hasNextPage,pageInfo.endCursor'], JSON.stringify(filtro));
    posts.push(...r.items);
    if (!r.pageInfo.hasNextPage) break;
    depois = r.pageInfo.endCursor;
  }
  return posts;
  };
  const posts = listar();
  execFileSync('buffer', ['config', 'set', 'organizationId', c.org, '--quiet']); // o arquivo sobe para a conta dona do canal
  const minuto = d => Math.floor(new Date(d) / 6e4);
  const ja = new Set(posts.map(p => minuto(p.dueAt)));
  for (const p of posts) if (p.status === 'error' && Date.now() - new Date(p.dueAt) < 26 * 36e5) falhas.push(`${rede}: o post de ${p.dueAt} não saiu. ${p.error?.message || ''}`);

  let vagas = c.teto - posts.filter(p => p.status === 'scheduled').length, novos = 0;
  for (const v of naOrdem) {
    if (vagas <= 0) break;
    if (v.segura) continue; // legenda ainda em revisão: apague "segura" em fila.json para liberar
    if (quando(v, rede) - Date.now() < FOLGA || ja.has(minuto(quando(v, rede)))) continue;
    try {
      buffer(['posts', 'create', '--input', '-'], JSON.stringify(envio(v, c.id, rede)));
      vagas--; novos++;
    } catch (e) {
      // Criar post não é repetível sem risco de sair dobrado. Para aqui, e a próxima rodada confere o que existe.
      falhas.push(`${rede}, ${v.id}: ${e.message}`);
      break;
    }
  }
  const restam = fila.filter(v => quando(v, rede) > Date.now()).length;
  const presos = fila.filter(v => v.segura && quando(v, rede) > Date.now());
  if (presos.length) resumo(`Em revisão, fora da agenda: ${presos.map(v => v.data).join(', ')}.`);
  resumo(`**${rede}**: ${novos} novos agendados. Restam ${restam} peças na fila, a última em ${naOrdem.at(-1).data}.`);
  // Prova: lê de volta do Buffer o que existe de verdade, com horário, situação e link.
  const titulo = new Map(fila.map(v => [minuto(quando(v, rede)), v.rotulo]));
  const lidos = listar().sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  resumo(`| ${rede} | peça | situação | prova |\n|---|---|---|---|\n` + lidos.map(p => `| ${brasilia(p.dueAt)} | ${titulo.get(minuto(p.dueAt)) || 'fora da fila'} | ${p.status} | ${p.externalLink || p.id} |`).join('\n'));
  if (restam <= 5 && new Date().getUTCHours() === 12) falhas.push(`${rede}: restam só ${restam} peças. Hora de gravar a próxima leva.`);
}
if (falhas.length) { resumo('**Precisa de atenção**\n' + falhas.map(f => `- ${f}`).join('\n')); process.exit(1); } // falhar faz o GitHub avisar por e-mail
