// Texto das paginas publicas. Cada pagina responde a busca no primeiro paragrafo e nunca pede dado de nascimento.
import { SIG, AST } from '../src/glifos.js';
import * as C from './ceu.mjs';
import { ANO, EMPRESA, FRASE } from './dados.mjs';
import { P as PRECO, rs } from '../src/precos.js';
// So o que ja foi informado. O que falta fica de fora, sem lugar vazio na pagina.
const QUEM = `${[EMPRESA.nome, EMPRESA.razao, EMPRESA.cnpj && `CNPJ ${EMPRESA.cnpj}`, EMPRESA.cidade].filter(Boolean).join(', ')}.${EMPRESA.email ? ` <a href="mailto:${EMPRESA.email}">${EMPRESA.email}</a>.` : ''}`;

const { grau, signo, hora, diaMes } = C, esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const luz = { Sol: '#ff9a45', Lua: '#e6e0d2', Mercúrio: '#c9bfb0', Vênus: '#f2c3a4', Marte: '#e8734a', Júpiter: '#eabb84', Saturno: '#e6cc8c', Urano: '#86d6ca', Netuno: '#7a9be8', Plutão: '#a79f98' };

/* ---------- roda ---------- */
// Roda plana com os doze signos. asc: grau que fica na esquerda. Os nomes se afastam quando os planetas estao juntos.
function roda(P, asc, titulo) {
  const R = 310, a0 = asc ?? 0, pt = (l, r) => { const a = (180 + l - a0) * Math.PI / 180; return [320 + Math.cos(a) * r, 320 - Math.sin(a) * r]; }, f = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  let s = `<circle cx="320" cy="320" r="${R}" fill="none" stroke="#F1EADB" stroke-opacity=".5"/><circle cx="320" cy="320" r="252" fill="none" stroke="#F1EADB" stroke-opacity=".5"/><circle cx="320" cy="320" r="112" fill="none" stroke="#F1EADB" stroke-opacity=".18"/>`;
  for (let i = 0; i < 12; i++) {
    const [x, y] = pt(i * 30 + 15, 281); s += `<path d="M${f(pt(i * 30, 252))}L${f(pt(i * 30, R))}" stroke="#F1EADB" stroke-opacity=".5"/><g transform="translate(${(x - 17).toFixed(1)} ${(y - 17).toFixed(1)}) scale(1.42)" fill="none" stroke="#F1EADB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${SIG[i]}"/></g>`;
    for (let g = 5; g < 30; g += 5) s += `<path d="M${f(pt(i * 30 + g, 252))}L${f(pt(i * 30 + g, 258))}" stroke="#F1EADB" stroke-opacity=".45"/>`;
  }
  const L = P.map(p => ({ ...p, q: p.l })).sort((a, b) => a.l - b.l);
  for (let k = 0; k < 200; k++) L.forEach((p, i) => { const n = L[(i + 1) % L.length], g = C.mod(n.q - p.q), d = g > 300 ? g - 360 : g; if (d < 15) { p.q -= (15 - d) / 2; n.q += (15 - d) / 2; } });
  for (const p of L) { const [x, y] = pt(p.q, 196); s += `<path d="M${f(pt(p.l, 252))}L${f(pt(p.l, 240))}L${f(pt(p.q, 222))}" fill="none" stroke="${luz[p.n]}"/><g transform="translate(${(x - 17).toFixed(1)} ${(y - 17).toFixed(1)}) scale(1.42)" fill="none" stroke="${luz[p.n]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${AST[p.n]}"/></g>`; const [u, v] = pt(p.q, 156); s += `<text x="${u.toFixed(1)}" y="${(v + 7).toFixed(1)}" text-anchor="middle" font-family="Dado,monospace" font-size="20" fill="#F1EADB">${grau(p.l)}°</text>`; }
  if (asc != null) s += `<path d="M10 320H68" stroke="#FF6B3D" stroke-width="4"/>`;
  return `<svg viewBox="0 0 640 640" role="img" aria-label="${esc(titulo)}">${s}</svg>`;
}
const tabela = (cab, linhas, legenda, pilha = true) => `<table${pilha ? ' class="pilha"' : ''}>${legenda ? `<caption>${legenda}</caption>` : ''}<thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr>${l.map((x, i) => i ? `<td data-l="${cab[i].replace('?', '')}">${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const sg = t => `<i class="sg ${t}" aria-hidden="true"></i>`;
const NAO = 'Astrologia é linguagem simbólica. O cálculo do céu é astronomia. A leitura é interpretação e não prevê o que vai acontecer.';

// Precos: os numeros vem de src/precos.js, os mesmos do painel. A venda esta fechada, e isso vem escrito antes da tabela. Quando abrir, muda aqui e em fechadaH (src/main.js).
const FECHADA = 'A venda ainda não abriu. Hoje ninguém é cobrado e não pedimos cartão nem <span style="white-space:nowrap">e-mail</span>.';
const precos = `<section id="precos"><div class="tx"><h2>Quanto custa</h2><p><b>${FECHADA}</b> Até abrir, os próximos 30 dias do seu calendário ficam livres, de graça. Os preços vão ser estes.</p></div>${tabela(['Plano', 'Preço', 'O que inclui'], [
    ['Grátis', 'R$\u00a00', 'Mapa, retrato, cards, céu da semana e as datas dos seus dias marcados. Sem prazo.'],
    ['Por\u00a0mês', `<b>${rs(PRECO.mes)}</b> por\u00a0mês`, 'A leitura e o motivo de cada dia, pelos próximos 12 meses. Mensagem diária. A comparação completa com outras pessoas.'],
    ['Por\u00a0ano', `<b>${rs(PRECO.ano)}</b> por\u00a012\u00a0meses`, `Tudo do mensal, mais o seu mapa em PDF. Sai a ${rs(Math.round(PRECO.ano / 12 * 100) / 100)} por mês.`],
    ['Uma\u00a0vez\u00a0só', `<b>${rs(PRECO.avsin)}</b> cada`, 'A leitura completa de você e outra pessoa, ou o seu mapa em PDF. Não renova.']])}<p class="q" style="margin-top:16px">No cartão, os planos renovam, com aviso antes: 3 dias no mensal e 10 no anual. O anual no Pix não renova.</p></section>`;

/* ---------- mapa astral ---------- */
const mapaAstral = u => ({
  slug: 'mapa-astral', nome: 'Mapa astral', og: 'Seu mapa astral.',
  titulo: 'Mapa astral grátis: o que é, como ler e como fazer',
  descricao: 'Veja o que é um mapa astral, um exemplo explicado, o que muda quando você não sabe a hora em que nasceu e como fazer o seu grátis, sem criar conta.',
  h1: 'Mapa astral: o\u00a0céu da hora em que você nasceu',
  resposta: 'Mapa astral é o desenho de onde estavam o Sol, a Lua e os planetas na hora e no lugar em que uma pessoa nasceu. Também se chama mapa natal. As posições vêm da astronomia e dá para conferir. O significado vem da tradição da astrologia.',
  cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta. Se não souber a hora, também dá.',
  figura: `<figure>${roda(C.liaMapa, C.LIA.asc, 'Mapa astral de Lia, pessoa inventada, com Sol em Peixes, Lua em Áries e Ascendente em Áries')}<figcaption>Mapa de Lia, pessoa que inventamos para o exemplo. O traço laranja marca o Ascendente.</figcaption></figure>`,
  corpo: `
<section><div class="lado"><div class="tx"><h2>Como ler um mapa astral</h2><p>Comece por três pontos: Sol, Lua e Ascendente. Depois olhe os planetas, um de cada vez. O planeta diz o assunto, o signo diz o jeito e a casa diz a parte da vida.</p><p>No mapa de Lia, o Sol está em ${signo(C.LIA.astros.Sol)} e a Lua em ${signo(C.LIA.astros.Lua)}. Na leitura simbólica, Peixes fala de imaginação e Áries fala de reação rápida. Um mapa quase sempre junta sinais diferentes. Por isso o signo sozinho conta pouco.</p></div>
<div>${tabela(['Ponto', 'Signo e grau', 'Casa'], [...C.liaMapa.map(p => [p.n, `${signo(p.l)}, <span class="n">${grau(p.l)}°</span>`, p.casa]), ['Ascendente', `${signo(C.LIA.asc)}, <span class="n">${grau(C.LIA.asc)}°</span>`, 1]], 'O mapa de Lia, linha por linha', false)}</div></div></section>
<section><h2>O que cada parte mostra</h2>${tabela(['Parte', 'O que é no céu', 'Do que fala na astrologia', 'Precisa da hora?'], [
    ['Sol', 'A posição do Sol. É o que todo mundo chama de signo.', 'Identidade e direção.', 'Quase nunca'],
    ['Lua', 'A posição da Lua, que troca de signo a cada dois ou três dias.', 'Emoção e o que dá segurança.', 'Às vezes'],
    ['Ascendente', 'O signo que nascia no horizonte leste naquela hora.', 'O jeito de chegar e começar.', 'Sempre'],
    ['Planetas', 'As posições de Mercúrio a Plutão.', 'Conversa, afeto, ação, trabalho e outros temas.', 'Quase nunca'],
    ['Casas', 'Doze partes do céu contadas a partir do Ascendente.', 'Áreas da vida.', 'Sempre'],
    ['Aspectos', 'Os ângulos entre os planetas.', 'Como um tema combina ou briga com outro.', 'Só os da Lua e do Ascendente']])}</section>
<section><div class="tx"><h2>Não sei a hora em que nasci. Dá para fazer?</h2><p>Dá. O Sol e os planetas quase não mudam em um dia, então quase tudo aparece. O Ascendente e as casas ficam em aberto, porque dependem da hora. Ninguém descobre sua hora olhando seu jeito de ser.</p><p>A Lua pede atenção. Contamos os 18.263 dias de 1960 a 2009, no horário de São Paulo: em 8.021 deles, a Lua trocou de signo. São 44% dos dias. Em mais da metade das datas, o signo da Lua é certo mesmo sem a hora.</p><h3 style="margin-top:32px">Onde achar a hora</h3><ul class="l"><li>Na certidão de nascimento. A <a href="https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm" rel="noopener">Lei de Registros Públicos</a> manda anotar a hora certa, quando dá para saber, ou a aproximada.</li><li>Se a sua certidão curta não traz a hora, peça a de inteiro teor no cartório onde você foi registrado.</li><li>Com a família. Saber se foi de manhã ou de noite já ajuda.</li></ul></div></section>
<section><div class="tx"><h2>Por que uma hora de diferença muda o mapa</h2><p>Os doze signos passam pelo horizonte em um dia. Em São Paulo, cada um leva de 1h31 a 2h16. Um erro de uma hora troca o Ascendente em metade dos casos.</p><p>O horário de verão causa esse erro. O Brasil adiantou o relógio em vários verões, e a regra mudava de um estado para outro. Nós usamos o fuso que valia na sua cidade, no dia em que você nasceu.</p></div></section>
${precos}
<section><div class="tx"><h2>Mapa astral ou horóscopo?</h2><p>O horóscopo do jornal usa só o signo do Sol e serve para todo mundo daquele signo. O mapa astral usa a sua data, a sua cidade e a sua hora. O mapa não muda com o tempo. O que muda é o céu de cada dia, e é disso que trata o <a href="${u('mapa-astral-diario')}">mapa astral diário</a>.</p><p class="q">${NAO} Veja o <a href="${u('metodo')}">método e os limites</a>.</p></div></section>`,
  fim: ['Agora veja o seu.', 'São três perguntas: dia, cidade e hora. A conta é feita no seu aparelho.'],
});

/* ---------- mapa astral diario ---------- */
const diario = (u, data) => {
  const P = C.posicoes(C.meioDia(data)), l = C.lua(data), E = C.encontros(data), hoje = C.extenso(C.meioDia(data)), ex = C.liaDia(data), ret = P.filter(p => p.retro).map(p => p.n);
  const dizLua = l.troca ? `A Lua sai de ${l.de} e entra em ${l.para} às ${hora(l.troca)}` : `A Lua passa o dia em ${l.de}`;
  return {
    slug: 'mapa-astral-diario', nome: 'Mapa astral diário', og: 'Seu\u00a0céu, dia\u00a0por\u00a0dia.', mudou: data, diaria: true,
    titulo: 'Mapa astral diário: seu céu, dia por dia',
    descricao: `${FRASE} Veja o signo e a fase da Lua, a posição dos planetas e como eles tocam o seu mapa astral. Atualizado todo dia, no horário de Brasília.`,
    h1: 'Mapa astral diário: seu\u00a0céu, dia\u00a0por\u00a0dia',
    resposta: 'Seu mapa astral não muda. O que muda é o céu, todo dia. Mapa astral diário é a comparação entre os dois: ele mostra quais planetas de hoje passam perto dos pontos do dia em que você nasceu.',
    cta: 'Ver o hoje do meu mapa', mini: 'Grátis e sem criar conta.',
    figura: `<figure>${roda(P, null, `Posição dos planetas em ${hoje}`)}<figcaption>O céu de ${hoje}, ao meio-dia de Brasília. É o mesmo para todo mundo.</figcaption></figure>`,
    corpo: `
<section><div class="lado"><div class="tx"><h2>O céu em <time datetime="${data}">${diaMes(C.meioDia(data))}</time></h2><p>${dizLua}. Ela está ${l.fase}, com ${l.luz}% do disco iluminado. ${l.hoje ? `Hoje tem ${l.hoje.nome}, às ${hora(l.hoje.d)}. ` : ''}O próximo momento é ${l.prox.nome}, em ${diaMes(l.prox.d)}, às ${hora(l.prox.d)}.</p>${E.length ? `<p>${E.slice(0, 3).map(e => `${e.a} e ${e.b} ${e.diz} (${e.nome}).`).join(' ')}</p>` : '<p>Nenhum planeta está a menos de 1 grau de um ângulo exato com outro hoje.</p>'}<p>${ret.length ? `Em movimento retrógrado, que é o planeta parecendo andar para trás visto da Terra: ${ret.join(', ').replace(/, ([^,]*)$/, ' e $1')}.` : 'Nenhum planeta está retrógrado hoje.'}</p><div class="dia"><h3>${l.leitura}</h3><p class="q">Sugestão para a Lua em ${l.meio}. Vale para qualquer pessoa. A sua, feita do seu mapa, pode ser outra.</p></div></div>
<div>${tabela(['Planeta', 'Signo', 'Grau'], P.map(p => [p.n, signo(p.l) + (p.retro ? ', retrógrado' : ''), `<span class="n">${grau(p.l)}°</span>`]), 'Posições ao meio-dia de Brasília', false)}</div></div></section>
<section><h2>Os próximos sete dias</h2>${tabela(['Dia', 'Lua', 'No céu'], [...Array(7)].map((_, i) => { const d = C.somaDias(data, i + 1), x = C.lua(d), e = C.encontros(d)[0]; return [`${C.semanaCurta(C.meioDia(d))}, <span class="n">${d.slice(8)}/${d.slice(5, 7)}</span>`, x.troca ? `${x.de}, depois ${x.para} às ${hora(x.troca)}` : x.de, x.hoje ? `${x.hoje.nome.replace(/^./, c => c.toUpperCase())}, às ${hora(x.hoje.d)}` : e ? `${e.a} e ${e.b}, ${e.nome}` : 'Sem contato exato']; }))}</section>
<section><div class="lado"><div class="tx"><h2>Como o céu do dia vira a sua leitura</h2><p>Primeiro, calculamos o céu do dia. Depois, vemos se algum planeta chega a menos de 1 grau de um ponto do seu mapa. Se chega, o dia ganha uma marca na área daquele ponto. Se nada chega perto, quem dá o tom é a Lua.</p><p>A leitura sempre mostra o motivo. Você vê a conta que levou àquele texto e decide se ele serve.</p></div>
<div><h3>Hoje, no mapa de Lia</h3><div class="dia"><h3>${ex.titulo}</h3><p>${ex.livre ? ex.porque : ex.uso}</p>${ex.livre ? '' : `<p class="q">${sg(ex.t)}${ex.area}, ${ex.tom.toLowerCase()}. ${ex.porque[0]}</p>`}</div><p class="q" style="margin-top:16px">Lia é uma pessoa inventada. O <a href="${u('mapa-astral')}">mapa dela está aqui</a>.</p></div></div></section>
<section><h2>Mapa astral diário, horóscopo e mapa astral</h2>${tabela(['Tipo', 'Usa o quê', 'Muda quando'], [['Mapa astral', 'Dia, cidade e hora em que você nasceu', 'Nunca'], ['Horóscopo do dia', 'Só o signo do Sol', 'Todo dia, igual para o signo inteiro'], ['Mapa astral diário', 'O seu mapa e o céu do dia', 'Todo dia, diferente para cada pessoa']])}</section>
<section><div class="tx"><h2>Perguntas comuns</h2><dl class="f"><div><dt>Preciso saber a hora em que nasci?</dt><dd>Não. Sem a hora, a leitura usa os planetas e deixa de fora o Ascendente e as casas. O calendário marca menos dias.</dd></div><div><dt>Dá para receber todo dia?</dt><dd>Ainda não por e-mail nem por WhatsApp. Por enquanto, você põe um lembrete na sua agenda, na hora que escolher, e lê aqui.</dd></div><div><dt>Quanto custa?</dt><dd>A leitura de hoje é grátis. Para todos os dias, ${rs(PRECO.mes)} por mês ou ${rs(PRECO.ano)} por ano. ${FECHADA} <a href="${u('calendario-astrologico-pessoal')}#precos">Veja o que cada um inclui</a>.</dd></div><div><dt>É previsão?</dt><dd>Não. ${NAO}</dd></div></dl><p style="margin-top:24px">Para ver os dias que vêm, abra o <a href="${u('calendario-astrologico-pessoal')}">calendário astrológico pessoal</a>.</p></div></section>`,
    fim: ['E no seu mapa, o que passa hoje?', 'Responda dia, cidade e hora. A leitura de hoje abre logo depois do mapa.'],
  };
};

/* ---------- calendario ---------- */
const calendario = u => {
  const MES = 3, MM = String(MES).padStart(2, '0'), nomeMes = 'março', M = C.liaMes(ANO, MES), vazio = new Date(`${ANO}-${MM}-01T12:00:00-03:00`).getUTCDay(), marc = M.filter(d => d.marcas.length), L = C.lunacoes(ANO), ecl = L.filter(l => l.eclipse), R = C.retrogrados(ANO), nv = marc.length;
  const dizMarca = d => d.marcas.map(m => `${m.area}, ${m.tom.toLowerCase()}`).join('; ');
  const AREA = [['Trabalho', 'Saturno e Sol', 10], ['Dinheiro', 'Júpiter', 2], ['Amor', 'Vênus', 7], ['Corpo', 'Marte', 6], ['Conversa', 'Mercúrio', 3], ['Descanso', 'Lua', 12]];
  return {
    slug: 'calendario-astrologico-pessoal', nome: 'Calendário pessoal', og: `Seu\u00a0${ANO}, dia\u00a0por\u00a0dia.`,
    titulo: `Calendário astrológico pessoal ${ANO}, dia por dia`,
    descricao: `Os dias marcados do seu ${ANO}, com o motivo. Um calendário feito do seu mapa astral: dias a favor e dias com cuidado em seis áreas, com o motivo de cada um. E as Luas, os eclipses e os retrógrados de ${ANO}.`,
    h1: `Calendário astrológico pessoal: seu ${ANO}, dia por dia`,
    resposta: 'Calendário astrológico pessoal é um calendário feito do seu mapa astral. Ele marca os dias em que um planeta passa perto de um ponto do seu mapa e diz em que área: trabalho, dinheiro, amor, corpo, conversa ou descanso. Duas pessoas têm calendários diferentes.',
    cta: 'Fazer meu mapa e ver meus dias', mini: 'O mapa é grátis. Os próximos 30 dias do calendário também, até a venda abrir. <a href="#precos">Ver os preços</a>.',
    figura: `<figure><h2>Março de ${ANO}, no mapa de Lia</h2><ol class="mes">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(s => `<li class="s" aria-hidden="true">${s}</li>`).join('')}${'<li class="s" aria-hidden="true"></li>'.repeat(vazio)}${M.map((d, i) => `<li>${i + 1}${d.marcas[0] ? sg(d.marcas[0].t) : ''}</li>`).join('')}</ol><div class="leg"><span>${sg('favor')}A favor</span><span>${sg('foco')}Em foco</span><span>${sg('cuidado')}Com cuidado</span></div><figcaption>Lia é uma pessoa inventada. Março dela tem ${nv} dias marcados. Os outros ficam sem marca. Se o dia tem duas áreas, o quadro mostra a mais forte.</figcaption></figure>`,
    corpo: `
<section><div class="lado"><div class="tx"><h2>O que cada dia diz</h2><p>Um dia marcado traz a área, uma ação curta e o motivo. “A favor” é quando a tradição vê facilidade. “Com cuidado” pede calma e revisão. “Em foco” é quando o assunto aparece sem pender para um lado.</p><p>Nenhuma marca diz o que vai acontecer. Ela serve para escolher onde pôr atenção.</p></div><div>${tabela(['Dia', 'Área e tom'], marc.map(d => [`<span class="n">${d.data.slice(8)}/${MM}</span>`, dizMarca(d)]), `Os dias marcados de Lia em ${nomeMes} de ${ANO}`, false)}</div></div></section>
<section><h2>Quando um dia ganha marca</h2><div class="tx"><p>Quando um planeta chega a menos de 1 grau de um ponto do seu mapa, e a soma dos contatos daquela área passa do nosso corte. Cada área olha os seus pontos. A hora em que você nasceu abre a segunda coluna.</p></div>${tabela(['Área', 'Planeta que conta sempre', 'Com a hora, conta também'], AREA.map(([a, p, c]) => a === 'Descanso' ? [a, 'Nenhum', `A Lua e o planeta que cuida da sua casa ${c}`] : [a, p, `O planeta que cuida da sua casa ${c}`]))}<p class="q" style="margin-top:16px">Os pesos e os cortes são escolha nossa. A tradição não dá um número único. A conta inteira está no <a href="${u('metodo')}">método</a>.</p></section>
<section><h2>O céu de ${ANO}, igual para todo mundo</h2><div class="tx"><p>As Luas, os eclipses e os planetas retrógrados caem no mesmo dia para todos. O que muda é onde cada data toca o seu mapa. ${ANO} tem ${L.length} Luas novas e cheias e ${ecl.length} eclipses. Os horários são de Brasília.</p></div>${tabela(['Data', 'Hora', 'Lua'], L.map(l => [`<time datetime="${C.iso(l.d)}">${diaMes(l.d)}</time>`, `<span class="n">${hora(l.d)}</span>`, `${l.nome} em ${l.signo}${l.eclipse ? `<br><b>${l.eclipse}</b>` : ''}`]), `Luas novas e cheias de ${ANO}`, false)}
${tabela(['Planeta', 'Começa', 'Termina', 'Signos'], R.map(r => [r.n, diaMes(r.ini), diaMes(r.fim) + (C.iso(r.fim).startsWith(String(ANO)) ? '' : ` de ${C.iso(r.fim).slice(0, 4)}`), r.signo === r.ate ? r.signo : `${r.signo} e ${r.ate}`]), `Mercúrio, Vênus e Marte retrógrados em ${ANO}`)}${R.some(r => r.n === 'Vênus') ? '' : `<p class="q" style="margin-top:16px">Vênus não fica retrógrado em ${ANO}.</p>`}</section>
${precos}
<section><div class="tx"><h2>Perguntas comuns</h2><dl class="f"><div><dt>Qual a diferença para um calendário astrológico comum?</dt><dd>O comum lista o céu do ano, igual para todo mundo, como as tabelas acima. O pessoal cruza esse céu com o seu mapa e mostra só os dias que tocam você.</dd></div><div><dt>Funciona sem a hora de nascimento?</dt><dd>Funciona, com menos dias marcados. Ascendente, casas e a área Descanso ficam de fora, e as datas podem variar um dia.</dd></div><div><dt>Serve para decidir sobre saúde ou dinheiro?</dt><dd>Não. Corpo fala de ritmo e disposição. Dinheiro fala de organização. Para decidir sobre saúde ou investimento, procure um profissional.</dd></div></dl><p style="margin-top:24px">Quer só o dia de hoje? Veja o <a href="${u('mapa-astral-diario')}">mapa astral diário</a>. Para entender os pontos, comece pelo <a href="${u('mapa-astral')}">mapa astral</a>.</p></div></section>`,
    fim: ['Quais são os seus dias?', `${FRASE} Faça o mapa primeiro. O calendário sai dele.`],
  };
};

/* ---------- metodo ---------- */
const metodo = u => ({
  slug: 'metodo', nome: 'Método', og: 'A\u00a0conta fica\u00a0aberta.', tipo: 'AboutPage',
  titulo: 'Método e limites: como calculamos seu mapa astral',
  descricao: 'Como o mapaastral.live calcula o mapa astral e o calendário, o que é astronomia, o que é interpretação, o que fica de fora e o que acontece com seus dados.',
  h1: 'Método e limites: a conta fica aberta',
  resposta: 'O mapaastral.live é um painel pessoal do céu, em português do Brasil, que abre no navegador. O cálculo do céu é astronomia. O que ele quer dizer é interpretação. Um cálculo exato não transforma a leitura em ciência.',
  cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta.',
  figura: tabela(['Conta', 'Margem'], [['Marcar um dia', '<span class="n">1°</span>'], ['Curva do ano', '<span class="n">3°</span>'], ['Duas pessoas', '<span class="n">3°</span>'], ['Linhas do mapa', '<span class="n">4°</span>']], 'Até que distância um contato conta', false),
  corpo: `
<section><h2>Como a conta é feita</h2><dl class="f tx"><div><dt>Posição dos planetas</dt><dd>Usamos a biblioteca aberta <a href="https://github.com/cosinekitty/astronomy" rel="noopener">Astronomy Engine</a>. Conferimos 7.353 contatos com as efemérides suíças, referência da área. Nenhum faltou ou sobrou.</dd></div><div><dt>Fuso e horário de verão</dt><dd>Vale o fuso que a sua cidade usava no dia em que você nasceu. Conferimos os horários de verão com a tabela do Observatório Nacional.</dd></div><div><dt>Casas</dt><dd>Signo inteiro: a casa 1 é o signo do Ascendente. Em outro sistema, como Placidus, parte dos planetas muda de casa.</dd></div><div><dt>Ângulos</dt><dd>0°, 60°, 90°, 120° e 180°. Mais nenhum.</dd></div><div><dt>Pesos do calendário</dt><dd>São escolha nossa. A tradição não dá um número único.</dd></div></dl></section>
<section><div class="tx"><h2>O que não fazemos</h2><ul class="l"><li>Não prevemos o que vai acontecer.</li><li>Não prometemos amor, dinheiro, saúde nem destino.</li><li>Não descobrimos a hora em que você nasceu.</li><li>Não damos nota para você nem para um casal.</li></ul></div></section>
${precos}
<section><div class="tx"><h2>Seus dados de nascimento</h2><p>Estas páginas não pedem nem guardam dado de nascimento. Quando você faz o mapa, a conta roda no seu aparelho. O card que você compartilha mostra só signos, nunca data, hora ou cidade.</p></div></section>
<section><div class="tx"><h2>Fatos rápidos</h2><dl class="f"><div><dt>O que é</dt><dd>Mapa astral, leitura do dia, calendário pessoal e comparação entre duas pessoas, com convite.</dd></div><div><dt>Onde funciona</dt><dd>No navegador do celular ou do computador. Não precisa instalar.</dd></div><div><dt>Quais cidades</dt><dd>Os 5.571 municípios do Brasil. Por enquanto, só o Brasil.</dd></div><div><dt>O que é grátis</dt><dd>O mapa, o retrato, o card, a leitura de hoje e os próximos 30 dias do calendário. A assinatura ainda não abriu.</dd></div><div><dt>Quanto custa</dt><dd>${rs(PRECO.mes)} por mês, ${rs(PRECO.ano)} por ano ou ${rs(PRECO.avsin)} por uma leitura avulsa. <a href="#precos">Veja o que cada um inclui</a>.</dd></div><div><dt>Canal oficial</dt><dd><a href="https://www.instagram.com/mapaastral.live/" rel="noopener">@mapaastral.live</a> no Instagram.</dd></div><div><dt>Quem responde pelo site</dt><dd>${QUEM}</dd></div></dl><p style="margin-top:24px">Leia também: <a href="${u('mapa-astral')}">o que é mapa astral</a>, <a href="${u('mapa-astral-diario')}">mapa astral diário</a> e <a href="${u('calendario-astrologico-pessoal')}">calendário astrológico pessoal</a>.</p></div></section>`,
  fim: ['Confira no seu próprio mapa.', 'Toda leitura abre a conta que a trouxe.'],
});

/* ---------- privacidade ---------- */
// So descreve o que o site faz hoje. Mudou o site, muda aqui no mesmo dia.
const privacidade = u => ({
  slug: 'privacidade', nome: 'Privacidade', og: 'Seu nascimento fica com\u00a0você.', img: 'inicio',
  titulo: 'Privacidade: o que acontece com seus dados de nascimento',
  descricao: 'O mapa é calculado no seu aparelho. Não recebemos sua data, sua hora nem sua cidade. Veja o que fica guardado, onde e como apagar.',
  h1: 'Seu nascimento fica com\u00a0você',
  resposta: 'O mapa é calculado no seu aparelho. Data, hora e cidade de nascimento não são enviadas para nós. Também não pedimos conta, e-mail, telefone nem cartão.',
  cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta.',
  figura: tabela(['Dado', 'Onde fica'], [['Data, hora e cidade', 'Só no seu aparelho'], ['Respostas e anotações', 'Só no seu aparelho'], ['Nomes de quem você chama', 'Só no seu aparelho'], ['Origem e passo da visita', 'Contagem sem nome'], ['Cartão e pagamento', 'Não pedimos']], 'O que o site guarda hoje', false),
  corpo: `
<section><div class="tx"><h2>Como apagar</h2><p>Abra Conta e toque em Apagar tudo. Some o mapa, a agenda, as anotações e as pessoas. Limpar os dados do navegador faz o mesmo. Como nada disso chega a nós, não temos cópia para devolver.</p></div></section>
<section><div class="tx"><h2>O que sai do seu aparelho</h2><ul class="l"><li>Quando você abre o site, o serviço que o hospeda, o GitHub Pages, recebe o seu endereço IP, como acontece em qualquer site. Veja a <a href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">política do GitHub</a>.</li><li>Quando você posta o card ou manda um convite, vai o que está escrito nele: signos, nome se você quiser, e o link. O card não leva data, hora nem cidade.</li><li>O link do convite leva o seu nome, para a pessoa saber quem chamou. Ele fica na parte do endereço que o navegador não manda para o servidor.</li><li>Uma contagem anônima diz de onde a visita veio, como Instagram, TikTok ou busca, e até que passo do site ela chegou, como “abriu” ou “viu o mapa”. Ela é nossa e roda na Cloudflare, que também recebe o seu IP para entregar o aviso. Guardamos só dia, origem, passo e quantidade. Não guardamos IP, aparelho, nome, signo, resposta nem dado de nascimento.</li><li>O lembrete diário vai para a agenda que você escolher, como a do Google. Ele não leva dado de nascimento.</li></ul></div></section>
<section><div class="tx"><h2>O que não usamos</h2><p>Não há cookie de propaganda, código de rede social nem ferramenta que siga você em outros sites. A contagem usa um registro no seu aparelho para não contar o mesmo passo duas vezes no dia. Se o seu navegador pede para não ser rastreado, não contamos nada.</p><p>Se você tem menos de 18 anos, use com alguém responsável por você. Convites são só para maiores de 18.</p></div></section>
<section><div class="tx"><h2>Falar com a gente</h2><p>Quem responde pelo site é a ${QUEM} O canal de hoje é o Instagram, <a href="https://www.instagram.com/mapaastral.live/" rel="noopener">@mapaastral.live</a>. Não mande sua data de nascimento por lá. Leia também o <a href="${u('metodo')}">método e os limites</a>.</p></div></section>`,
  fim: ['Faça o seu com calma.', 'Dá para apagar tudo em dois toques.'],
});

export const paginas = (u, data) => [mapaAstral(u), diario(u, data), calendario(u), metodo(u), privacidade(u)];
export const INICIO = { titulo: 'Mapa astral grátis e calendário do seu céu', descricao: `${FRASE} Faça seu mapa astral grátis, direto no navegador, sem criar conta. Se não souber a hora em que nasceu, também dá.` };
