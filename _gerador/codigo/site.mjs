// Gera as paginas publicas, sitemap, robots e llms. Uso: node site.mjs [AAAA-MM-DD] [saida]. Rode todo dia, logo depois da meia-noite de Brasilia: o ceu do dia mora no HTML.
// dist/site e o que sobe para o dominio. dist/publicas e a copia que abre dentro do prototipo.
import fs from 'fs';
import { assinatura } from './src/marca.js';
import { HOST, MARCA, DESCRICAO, PERFIS, EMPRESA, ASSINA, MUDOU, LUNAR, AVISO, CONEXAO } from './site/dados.mjs';
import { paginas, INICIO, DATAS } from './site/paginas.mjs';
import { iso } from './site/ceu.mjs';
import { P, rs } from './src/precos.js';
import { FRA, DIAS } from './src/frases.js';

const data = /^\d{4}-\d\d-\d\d$/.test(process.argv[2] || '') ? process.argv[2] : iso(new Date());
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), url = s => `${HOST}/${s ? s + '/' : ''}`;

/* ---------- dados estruturados ---------- */
const ORG = { '@type': 'Organization', '@id': `${HOST}/#marca`, name: MARCA, url: `${HOST}/`, description: DESCRICAO, logo: { '@type': 'ImageObject', url: `${HOST}/icone-512.png`, width: 512, height: 512 }, sameAs: PERFIS, ...(EMPRESA.razao && { legalName: EMPRESA.razao }), taxID: EMPRESA.cnpj, address: { '@type': 'PostalAddress', addressLocality: EMPRESA.cidade, addressRegion: EMPRESA.uf, addressCountry: EMPRESA.pais }, ...(EMPRESA.email && { email: EMPRESA.email }) };
const SITE = { '@type': 'WebSite', '@id': `${HOST}/#site`, url: `${HOST}/`, name: MARCA, inLanguage: 'pt-BR', publisher: { '@id': ORG['@id'] } };
const APP = { '@type': 'WebApplication', '@id': `${HOST}/#painel`, name: MARCA, url: `${HOST}/`, description: DESCRICAO, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', offers: [['Mapa astral, tema do dia e calendário do mês', 0, ''], [`Calendário do seu mapa astral, por mês. ${DIAS.teste} dias grátis no começo`, P.mes, 'planos'], [`Calendário do seu mapa astral, por ano. ${DIAS.teste} dias grátis no começo`, P.ano, 'planos'], ['Melhores dias do ano, retrato inteiro, mapa em PDF e comparação completa com uma pessoa', P.avsin, 'planos']].map(([name, v, s]) => ({ '@type': 'Offer', name, price: v.toFixed(2), priceCurrency: 'BRL', url: url(s) })), publisher: { '@id': ORG['@id'] } };
const ld = g => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;

const cabeca = ({ titulo, descricao, slug, img, alt, fora }) => `<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${url(slug)}">
<meta name="robots" content="${fora ? 'noindex' : 'index,follow,max-image-preview:large'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${MARCA}"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:url" content="${url(slug)}">
<meta property="og:image" content="${HOST}/og/${img}.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#051B18">`;
const icones = r => `<link rel="icon" href="${r}favicon.ico" sizes="32x32"><link rel="icon" href="${r}favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${r}icone-180.png">`;

// Contagem das paginas: a mesma do painel (src/main.js), uma vez por dia em cada aparelho. So origem e a palavra "pagina", ou o passo proprio da pagina.
// window.contaPasso fica para os scripts da pagina: toque em um plano e compra aberta. Sem contagem (pedido de nao rastrear), ela nao existe.
// Quem ja tem mapa neste aparelho ve o proprio nome, e os botoes abrem o mapa em vez de pedir outro. So le o que esta guardado aqui; nada sai.
const MEU = `<script>(function(){var d,n;try{d=JSON.parse(localStorage.getItem("mapaastral4")).d}catch(e){}if(!d||!d.data)return;n=typeof d.nome==="string"?d.nome.slice(0,16):"";document.querySelectorAll('a[href$="#fazer"]').forEach(function(a){a.href="/";a.textContent=n?"Abrir o mapa de "+n:"Abrir o meu mapa"});var f=document.querySelector(".fim"),m=document.querySelector(".abre .mini");if(f){f.querySelector("h2").textContent=n?n+", seu mapa está aqui.":"Seu mapa está aqui.";f.querySelector("p").textContent="Ele abre no seu dia de hoje."}if(m&&/cadastro|perguntas|passos/.test(m.textContent))m.hidden=true})()</script>`;
const CONTA = passo => `<script>(function(){var n=navigator,k="mapaastral-contagem",c,h="",d,o;if(location.hostname!=="mapaastral.live"||n.webdriver||n.globalPrivacyControl||n.doNotTrack==="1")return;try{if(localStorage.getItem("mapaastral-nao-conta"))return}catch(e){}d=new Date().toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"});try{c=JSON.parse(localStorage.getItem(k))}catch(e){}if(!c||!Array.isArray(c.p)){try{h=new URL(document.referrer).hostname}catch(e){}o=!h||h===location.hostname?"direto":/(^|\\.)instagram\\.com$/.test(h)?"ig":/(^|\\.)tiktok\\.com$/.test(h)?"tt":/(^|\\.)(google\\.[a-z.]+|bing\\.com|duckduckgo\\.com|chatgpt\\.com|perplexity\\.ai)$/.test(h)?"seo":/(^|\\.)(whatsapp\\.com|wa\\.me)$/.test(h)?"wa":"outro";c={d:d,p:[],o:o}}if(c.d!==d){c.d=d;c.p=[]}c.f=c.f||d;window.contaPasso=function(q){if(c.p.indexOf(q)>=0)return;c.p.push(q);try{localStorage.setItem(k,JSON.stringify(c))}catch(e){}n.sendBeacon("https://contagem.mapaastral-live.workers.dev/v",c.o+" "+q)};["pessoa","pagina"${passo ? `,"${passo}"` : ''}].forEach(contaPasso)})()</script>`;

/* ---------- pagina ---------- */
function pagina(p, L, dentro) {
  const r = dentro ? '' : '/', u = dentro ? s => s + '.html' : s => `/${s}/`, casa = dentro ? '#inicio' : '/', faz = dentro ? '#fazer' : '/?de=seo#fazer', mudou = p.mudou || MUDOU[p.slug];
  const alt = `Logo do ${MARCA} e a frase: ${p.og.replace(/\u00a0/g, ' ')}`;
  const schema = ld([ORG, SITE, { '@type': p.tipo || 'WebPage', '@id': url(p.slug) + '#pagina', url: url(p.slug), name: p.titulo, headline: p.h1, description: p.descricao, inLanguage: 'pt-BR', dateModified: mudou, isPartOf: { '@id': SITE['@id'] }, publisher: { '@id': ORG['@id'] }, primaryImageOfPage: { '@type': 'ImageObject', url: `${HOST}/og/${p.img || p.slug}.jpg`, width: 1200, height: 630 }, breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Início', item: `${HOST}/` }, { '@type': 'ListItem', position: 2, name: p.nome, item: url(p.slug) }] }, ...(p.sobre && { mainEntity: { '@id': p.sobre['@id'] } }) }, ...(p.sobre ? [{ ...p.sobre, provider: { '@id': ORG['@id'] } }] : [])]);
  // Topo: so o que ajuda a decidir. Rodape: tudo, com contato e quem responde.
  const liga = X => X.map(([s, n]) => `<a href="${s === 'obrigado' ? '/obrigado/' : u(s)}"${s === p.slug ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  const LER = [['mapa-astral', 'Mapa astral'], ['ascendente', 'Ascendente'], ['lua-hoje', 'Lua hoje'], ['calendario-astrologico-pessoal', 'Calendário'], ['metodo', 'Método']], MAIS = [['melhores-dias-do-ano', 'Melhores dias do ano'], ['melhor-data-para-assinar-contrato', 'Data para contrato'], ['sinastria', 'Sinastria'], ['mapa-astral-diario', 'Trânsitos de hoje'], ['proxima-lua', 'Próxima Lua'], [LUNAR, 'Calendário lunar']], MUSE = [['muse', FRA.MUSE_LINK]], ASS = [['planos', 'Planos'], ['obrigado', 'Meu acesso']], SAI = [['cancelamento', 'Cancelamento']], REG = [['termos', 'Termos de uso'], ['privacidade', 'Privacidade']];
  const grupo = (t, X, extra = '') => `<div><b>${t}</b>${liga(X)}${extra}</div>`, acao = p.acao ?? `<a class="bt" href="${faz}">${p.cta}</a>`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${cabeca({ ...p, img: p.img || p.slug, alt })}
${icones(r)}
<link rel="preload" href="${r}fontes/titulo-livre.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}estilo.css">
${schema}
</head>
<body>
<a class="pula" href="#conteudo">Pular para o texto</a>
<header><div class="w"><a class="casa" href="${casa}" aria-label="${MARCA}, início">${assinatura(20)}</a><nav class="largo" aria-label="Páginas">${liga(LER)}${liga([['muse', 'Muse']])}<i></i>${liga(ASS)}</nav><a class="bt s largo" href="${faz}">${FRA.FAZER}</a><a class="lk" href="${u('planos')}"${p.slug === 'planos' ? ' aria-current="page"' : ''}>Planos</a><details class="mn"><summary>Menu</summary><nav aria-label="Menu"><a class="faz" href="${faz}">${FRA.FAZER} grátis</a>${liga(MUSE)}${grupo('Conhecer', [...LER, ...MAIS])}${grupo('Sua assinatura', [...ASS, ...SAI])}</nav></details></div></header>
<main id="conteudo"><div class="w">
<nav class="trilha" aria-label="Onde você está"><a href="${casa}">Início</a> / ${p.nome}</nav>
<div class="abre${p.figura ? '' : ' so'}"><div>${p.selo ? `<p class="selo-t">${p.selo}</p>` : ''}<h1>${p.h1}</h1><p class="r">${p.resposta}</p>${acao}${p.mini ? `<p class="mini">${p.mini}</p>` : ''}</div>
${p.figura.startsWith('<table') ? `<div class="cartao">${p.figura}</div>` : p.figura}</div>${p.corpo.trim()}
</div>
${p.fim ? `<div class="fim"><div class="w"><h2>${p.fim[0]}</h2><p>${p.fim[1]}</p><a class="bt${p.slug === 'planos' ? ' s' : ''}" href="${faz}">${p.cta}</a></div></div>` : ''}</main>
<footer><div class="w"><nav aria-label="Rodapé">${grupo('Conhecer', [...MUSE, ...LER, ...MAIS], `<a href="${casa}">Início</a>`)}${grupo('Sua assinatura', [...ASS, ...SAI])}${grupo('Ajuda e regras', REG, `<a href="mailto:${EMPRESA.email}">${EMPRESA.email}</a>`)}</nav><p>${ASSINA}. Página atualizada em <time datetime="${mudou}">${mudou.split('-').reverse().join('/')}</time>.</p></div></footer>
${dentro ? `<script>document.addEventListener("click",function(e){var a=e.target.closest("a"),h=a&&a.getAttribute("href");if(h==="#fazer"||h==="#inicio"){e.preventDefault();parent.postMessage({site:h.slice(1)},"*")}});parent.postMessage({site:"abriu",slug:"${p.slug}"},"*")</script>` : MEU + CONTA(p.passo)}<script>(function(){var m=document.querySelector(".mn"),s=m.firstElementChild;document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m.open){m.open=false;s.focus()}});document.addEventListener("click",function(e){if(!m.contains(e.target))m.open=false})})()</script>${p.script || p.corpo.includes('class="cob"') ? `<script>${p.script || DATAS}</script>` : ''}
</body>
</html>
`.replace(/\n{2,}/g, '\n');
}

/* ---------- escrita ---------- */
const S = 'dist/site', D = 'dist/publicas'; for (const d of [S, D]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d + '/fontes', { recursive: true }); fs.mkdirSync(d + '/og', { recursive: true }); }
const LS = paginas(s => `/${s}/`, data), LD = paginas(s => s + '.html', data);
for (const p of LS) { fs.mkdirSync(`${S}/${p.slug}`); fs.writeFileSync(`${S}/${p.slug}/index.html`, pagina(p, LS, false)); if (!p.img) fs.copyFileSync(`../marca/link-${p.slug}.jpg`, `${S}/og/${p.slug}.jpg`); }
for (const p of LD) { fs.writeFileSync(`${D}/${p.slug}.html`, pagina(p, LD, true)); if (!p.img) fs.copyFileSync(`../marca/link-${p.slug}.jpg`, `${D}/og/${p.slug}.jpg`); }
for (const d of [S, D]) {
  fs.cpSync('site/sons', d + '/sons', { recursive: true }); // trilhas do Stories, prontas em AAC
  fs.copyFileSync('site/licencas.txt', d + '/licencas.txt'); fs.copyFileSync('site/estilo.css', d + '/estilo.css'); fs.copyFileSync('../marca/link-marca.jpg', d + '/og/inicio.jpg'); fs.copyFileSync('../marca/link-convite.jpg', d + '/og/convite.jpg');
  for (const f of ['titulo-livre', 'texto', 'dado']) fs.copyFileSync(`dados/fontes/${f}.woff2`, `${d}/fontes/${f}.woff2`);
  for (const f of ['favicon.ico', 'favicon.svg', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-android-512.png']) fs.copyFileSync('../marca/' + f, `${d}/${f}`);
}

// Sitemap: so paginas que devem aparecer na busca. lastmod muda quando o texto muda; a diaria muda todo dia.
fs.writeFileSync(`${S}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[['', MUDOU.inicio], ...LS.filter(p => !p.fora).map(p => [p.slug, p.mudou || MUDOU[p.slug]])].map(([s, m]) => `  <url><loc>${url(s)}</loc><lastmod>${m}</lastmod></url>`).join('\n')}\n</urlset>\n`);

fs.writeFileSync(`${S}/${AVISO}.txt`, AVISO);
fs.writeFileSync(`${S}/robots.txt`, `# ${MARCA}
# Busca e assistentes podem ler as paginas publicas. Nenhuma delas tem dado de pessoa.
# /c/ (convite) e o painel nao entram aqui: eles mandam noindex, e o robo precisa abrir para ler esse aviso.

User-agent: *
Allow: /
Disallow: /api/

# Busca dentro de assistentes: ChatGPT, Claude e Perplexity
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
Allow: /
Disallow: /api/

# Treino de modelos. Liberado por escolha: a marca e nova e quer ser conhecida pelo nome certo.
# Para fechar, troque "Allow: /" por "Disallow: /" so neste bloco. A busca acima continua aberta.
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot-Extended
Allow: /
Disallow: /api/

Sitemap: ${HOST}/sitemap.xml
`);

fs.writeFileSync(`${S}/llms.txt`, `# ${MARCA}

> ${DESCRICAO} Funciona no navegador, sem instalar.

- O mapa, uma parte do retrato, o tema do dia com a janela dourada, as marcas do mês no calendário e as 4 próximas datas-chave são grátis e não pedem conta.
- Planos com ${DIAS.teste} dias grátis: depois, ${rs(P.mes)} por mês, com a leitura completa de cada dia, todas as datas-chave, o retrato inteiro e a comparação completa, ou ${rs(P.ano)} por ano, que também inclui o mapa em PDF. Renovam sozinhos até a pessoa cancelar.
- Compra única de ${rs(P.avsin)}, no Pix ou no cartão, sem teste e sem renovação: melhores dias do ano em seis assuntos, retrato inteiro, mapa em PDF e comparação completa com uma pessoa.
- Suporte: ${EMPRESA.email}. Quem vende: ${ASSINA}.
- Aceita quem não sabe a hora em que nasceu. Nesse caso, Ascendente e casas ficam em aberto. O site não estima a hora.
- Cobre cidades do Brasil. O fuso e o horário de verão da época entram no cálculo.
- Lia, usada nos exemplos, é uma pessoa inventada.

## Páginas

- [Início](${HOST}/): fazer o mapa astral grátis
${LS.filter(p => !p.fora).map(p => `- [${p.nome}](${url(p.slug)}): ${p.descricao}`).join('\n')}

## Conexão com o Muse

- O que é: servidor MCP somente leitura, para a pessoa ler o próprio céu dentro do Muse, o assistente da Meta. Aberto para qualquer pessoa com 18 anos ou mais. ${FRA.SEM_META}.
- Endereço: ${CONEXAO}
- Entrada: OAuth com PKCE ou chave. A pessoa autoriza no mapaastral.live e desliga quando quiser, em Ajustes.
- Ferramentas: ceu_do_dia, meu_ceu, meu_dia e minhas_datas. Nenhuma escreve ou muda dado.
- Conectar é grátis. O dia pessoal fica aberto por ${DIAS.muse} dias, com o tema, as áreas marcadas, a janela dourada e as 4 próximas datas-chave. A continuidade e a leitura completa fazem parte do plano.
- Data, hora e cidade de nascimento não são enviadas.
- Todo pedido precisa do cabeçalho User-Agent com um nome próprio, como mapaastral-conector/1.0. Sem ele, a rede do servidor pode recusar com erro 403.
- Como conectar: ${url('muse')}

## Canais oficiais

- [Instagram](${PERFIS[0]}): @mapaastral.live
- [TikTok](${PERFIS[1]}): @mapaastral.live
`);

// Enderecos curtos: o que vai nos posts antigos, no convite e nos perfis. Levam para o inicio com o canal, sem guardar quem postou.
const ponte = (para, img, titulo, texto, conv) => `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${titulo}</title><meta name="description" content="${texto}"><meta name="robots" content="noindex"><meta name="theme-color" content="#051B18">
<meta property="og:type" content="website"><meta property="og:site_name" content="${MARCA}"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${titulo}"><meta property="og:description" content="${texto}"><meta property="og:image" content="${HOST}/og/${img}.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">${icones('/')}
<script>location.replace("${para}"${conv ? '+(location.hash.length>1?"#c="+location.hash.slice(1):"")' : ''})</script><noscript><meta http-equiv="refresh" content="0;url=${para}"></noscript><style>body{background:#051B18;color:#F1EADB;font:18px/1.5 system-ui,sans-serif;padding:32px}a{color:#FF9A78}</style></head><body><p><a href="${para}">Abrir o ${MARCA}</a></p></body></html>
`;
const T0 = [FRA.TITULO+'.', 'Mapa astral grátis em '+FRA.PASSOS+'. Sem criar conta.'];
for (const [d, para, img, t, x, c] of [['ceu', '/?de=card', 'inicio', ...T0], ['ig', '/?de=ig', 'inicio', ...T0], ['tt', '/?de=tt', 'inicio', ...T0], ['zap', '/?de=wa', 'inicio', ...T0], ['c', '/?de=wa', 'convite', FRA.CONVITE, 'Três passos. O mapa fica com você.', true]]) { fs.mkdirSync(`${S}/${d}`); fs.writeFileSync(`${S}/${d}/index.html`, ponte(para, img, t, x, c)); }
// Quem digita /precos chega em Planos.
fs.mkdirSync(`${S}/precos`); fs.writeFileSync(`${S}/precos/index.html`, ponte('/planos/', 'inicio', `Planos e preços do ${MARCA}`, 'Mapa astral grátis e planos para ler cada dia.').replace('</title>', `</title><link rel="canonical" href="${url('planos')}">`).replace(`Abrir o ${MARCA}`, 'Ver planos e preços'));
fs.writeFileSync(`${S}/404.html`, ponte('/', 'inicio', 'Página não encontrada', 'Volte para o início e faça o seu mapa.').replace(/<script>[\s\S]*?<\/noscript>/, '').replace('<p><a', '<h1>Esta página não existe.</h1><p><a').replace('</p></body>', '</p><p><a href="/planos/">Planos e preços</a></p><p><a href="/obrigado/">Meu acesso</a></p><p><a href="/cancelamento/">Cancelamento</a></p></body>'));

// Cabecalho da pagina inicial: vai no HTML que o servidor entrega em /, nao so no JavaScript.
fs.writeFileSync('dist/cabecalho-inicio.html', `${cabeca({ ...INICIO, slug: '', img: 'inicio', alt: `Logo do ${MARCA} e a frase: ${FRA.TITULO}.` })}\n${icones('/')}\n${ld([ORG, SITE, APP])}\n`);
fs.writeFileSync('src/busca.json', JSON.stringify([{ slug: '', nome: 'Início', titulo: INICIO.titulo, descricao: INICIO.descricao, img: 'inicio' }, ...LS.filter(p => !p.fora).map(p => ({ slug: p.slug, nome: p.nome, titulo: p.titulo, descricao: p.descricao, img: p.img || p.slug }))]));
console.log(`${LS.length} páginas para ${data}. ${fs.readdirSync(S).length} itens em ${S}`); const falta = Object.keys(EMPRESA).filter(k => !EMPRESA[k]); if (falta.length) console.log(`AVISO: falta informar em site/dados.mjs: ${falta.join(', ')}.`);
