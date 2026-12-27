// Texto das paginas publicas. Cada pagina responde a busca no primeiro paragrafo e nunca pede dado de nascimento.
import { SIG, AST } from '../src/glifos.js';
import * as C from './ceu.mjs';
import { ANO, EMPRESA, FRASE, MUDOU } from './dados.mjs';
import { P as PRECO, rs, LINKS, PEDIDO, pedido } from '../src/precos.js';
// So o que ja foi informado. O que falta fica de fora, sem lugar vazio na pagina.
const QUEM = `${[EMPRESA.razao || EMPRESA.nome, EMPRESA.cnpj && `CNPJ ${EMPRESA.cnpj}`, EMPRESA.cidade].filter(Boolean).join(', ')}.${EMPRESA.email ? ` <a href="mailto:${EMPRESA.email}">${EMPRESA.email}</a>.` : ''}`;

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

// Precos: numeros e links vem de src/precos.js, os mesmos do painel. O teste tem no maximo 7 dias, igual ao que a Stripe mostra.
const MAIL = `<a href="mailto:${EMPRESA.email}">${EMPRESA.email}</a>`, SAI = Math.round(PRECO.ano / 12 * 100) / 100;
const oferta = (u, nivel = 'h2') => `<p style="margin:0 0 32px;max-width:60ch"><b>Nos dois planos, hoje você paga R$ 0.</b> <span class="cob">A primeira cobrança é 7 dias depois de você começar.</span> Depois, renova sozinho no cartão, pelo mesmo valor. <a href="${u('cancelamento')}">Cancele quando quiser</a>: antes da primeira cobrança, você não paga nada.</p><div class="ofs">
<div class="of um"><p class="rec">Recomendado: menor preço por mês</p><${nivel}>Por ano</${nivel}><p class="vl">${rs(PRECO.ano)} <small>por ano</small></p><p>Sai a ${rs(SAI)} por mês e inclui o seu mapa em PDF.</p><a class="bt" href="${esc(LINKS.ano)}" target="_blank" rel="noopener">7 dias grátis, depois ${rs(PRECO.ano)} por ano</a></div>
<div class="of"><${nivel}>Por mês</${nivel}><p class="vl">${rs(PRECO.mes)} <small>por mês</small></p><p>O mesmo plano, sem o PDF.</p><a class="bt s" href="${esc(LINKS.mes)}" target="_blank" rel="noopener">7 dias grátis, depois ${rs(PRECO.mes)} por mês</a></div>
<div class="of"><${nivel}>Uma vez só</${nivel}><p class="vl">${rs(PRECO.avsin)} <small>uma vez</small></p><p>PDF do mapa e a comparação completa com uma pessoa. Não inclui a leitura dos dias.</p><a class="bt s" href="${esc(LINKS.avulso)}" target="_blank" rel="noopener">Comprar por ${rs(PRECO.avsin)}</a><p class="q">Pix ou cartão, sem renovação.</p></div>
</div><p class="q" style="margin-top:24px">Ao comprar, você aceita os <a href="${u('termos')}">termos de uso</a> e a <a href="${u('privacidade')}">política de privacidade</a>. O pagamento é na página da Stripe.</p><p><a href="/obrigado/">Já comprei, abrir o meu acesso</a></p>`;
const precos = u => `<section id="precos"><div class="tx"><h2>Quanto custa</h2><p>O mapa, o retrato, a leitura de hoje e as datas dos seus dias marcados são grátis, sem prazo. O plano abre a leitura de cada dia por 12 meses, com o motivo, e a comparação completa com outras pessoas.</p></div>${oferta(u, 'h3')}</section>`;

// Troca "7 dias depois" pela data, no relogio de quem le. Sem JavaScript, a frase continua certa.
export const DATAS = `(function(){var d=new Date(),m="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" ");d.setDate(d.getDate()+7);var t="Começando hoje, a primeira cobrança é em "+d.getDate()+(d.getDate()===1?"º":"")+" de "+m[d.getMonth()]+" de "+d.getFullYear()+".";document.querySelectorAll(".cob").forEach(function(e){e.textContent=t});
var R="mapaastral-pedido",foi=0;function ref(){try{var g=JSON.parse(localStorage.getItem(R));if(g&&/^[a-f0-9]{32}$/.test(g.r)&&Date.now()-g.em<1728e5)return g.r;var b=crypto.getRandomValues(new Uint8Array(16)),r="";for(var i=0;i<16;i++)r+=("0"+b[i].toString(16)).slice(-2);localStorage.setItem(R,JSON.stringify({r:r,em:Date.now()}));return r}catch(e){return""}}
document.querySelectorAll('a[href^="https://buy.stripe.com/"]').forEach(function(a){a.addEventListener("click",function(){var r=ref();if(r&&a.href.indexOf("client_reference_id")<0)a.href+="&client_reference_id="+r;foi=1})});
document.addEventListener("visibilitychange",function(){if(document.hidden||!foi)return;var r=ref();if(!r)return;fetch("https://acesso.mapaastral-live.workers.dev/liberar",{method:"POST",body:JSON.stringify({r:r,ver:1})}).then(function(w){if(w.ok)location.href="/obrigado/"}).catch(function(){})})})()`;

/* ---------- planos ---------- */
const planos = u => ({
  slug: 'planos', nome: 'Planos', og: 'Descubra o\u00a0seu\u00a0céu.', img: 'inicio', acao: '',
  titulo: 'Planos e preços do mapaastral.live: 7 dias grátis',
  descricao: `Leia cada dia do seu calendário astrológico. 7 dias grátis, depois ${rs(PRECO.mes)} por mês ou ${rs(PRECO.ano)} por ano. Ou ${rs(PRECO.avsin)} uma vez, pelo seu mapa em PDF e uma leitura a dois.`,
  h1: 'Calendário do seu céu',
  resposta: 'O mapa, o retrato e a leitura de hoje são grátis. O plano abre a leitura de cada dia por 12 meses, com o motivo, e a comparação completa com outras pessoas.',
  figura: '',
  corpo: `
<section id="ofertas" style="border:0;padding-top:0">${oferta(u)}</section>
<section><h2>O que vem em cada um</h2>${tabela(['O que você tem', 'Grátis', 'Por mês', 'Por ano', 'Uma vez só'], [
    ['Mapa astral e retrato', 'Sim', 'Sim', 'Sim', 'Sim'],
    ['Leitura de hoje', 'Sim', 'Sim', 'Sim', 'Sim'],
    ['Calendário de 12 meses', 'Só as datas', 'Datas e leitura', 'Datas e leitura', 'Só as datas'],
    ['Comparação com outras pessoas', 'O primeiro contato', 'Sem limite', 'Sem limite', 'Uma pessoa'],
    ['Mapa em PDF', 'Não', 'Não', 'Sim', 'Sim']])}</section>
<section><div class="tx"><h2>Perguntas comuns</h2><dl class="f"><div><dt>Como cancelo?</dt><dd>No aplicativo, abra Conta e toque em Cancelar assinatura. Se preferir, use a <a href="${u('cancelamento')}">página de cancelamento</a>, com o pedido já escrito. Você usa até o fim do teste ou do período pago. Depois, o que é grátis continua aberto.</dd></div><div><dt>E se eu me arrepender?</dt><dd>Você tem 7 dias para pedir tudo de volta: contados da primeira cobrança, nos planos, ou da compra, na compra única. O pedido pronto está na <a href="${u('cancelamento')}#devolucao">página de cancelamento</a>.</dd></div><div><dt>Como recebo o que comprei?</dt><dd>Volte para esta página depois de pagar: o acesso abre sozinho. Se não abrir, <a href="/obrigado/">use o e-mail da compra</a>. Os dias, a comparação e o PDF ficam no próprio site. Nada chega pelo correio.</dd></div><div><dt>Funciona em outro aparelho?</dt><dd>Sim, em até cinco. Abra o acesso com o mesmo e-mail. O seu mapa fica guardado em cada aparelho, então faça o mapa de novo no aparelho novo.</dd></div></dl></div></section>`,
  cta: 'Fazer meu mapa grátis', mini: '',
  script: DATAS,
  fim: ['Ainda não fez o seu mapa?', 'Comece por ele. São três perguntas, é grátis e não pede cartão.'],
});

/* ---------- termos ---------- */
// So promete o que o site entrega hoje. Mudou a oferta em src/precos.js, revise aqui.
const termos = u => ({
  slug: 'termos', nome: 'Termos de uso', og: 'Descubra o\u00a0seu\u00a0céu.', img: 'inicio', acao: '',
  titulo: 'Termos de uso do mapaastral.live',
  descricao: 'O que é grátis, o que é pago, como funcionam os 7 dias grátis, a renovação, o cancelamento e a devolução no mapaastral.live.',
  h1: 'Termos de uso',
  resposta: 'Aqui está o combinado entre você e o mapaastral.live, em português claro. Ao usar o site ou comprar, você concorda com estes termos.',
  figura: '', cta: 'Fazer meu mapa grátis', mini: '',
  corpo: `
<section><div class="tx"><h2>1. Quem somos</h2><p>O mapaastral.live é um serviço da ${QUEM}</p></div></section>
<section><div class="tx"><h2>2. O que o site oferece</h2><p>Mapa astral, retrato, leitura do dia, calendário pessoal, comparação entre duas pessoas e mapa em PDF. Tudo funciona no navegador, sem instalar.</p><p>A posição dos planetas vem de cálculo astronômico. As leituras são textos escritos dentro da tradição astrológica.</p></div></section>
<section><h2>3. Preços e o que está incluído</h2>${tabela(['Opção', 'Preço', 'O que inclui'], [['Grátis', rs(0), 'Mapa, retrato, leitura de hoje, datas dos dias marcados e o primeiro contato na comparação com outra pessoa.'], ['Por mês', `${rs(PRECO.mes)} por mês, depois de 7 dias grátis`, 'A leitura e o motivo de cada dia do calendário, por 12 meses à frente, e a comparação completa com outras pessoas.'], ['Por ano', `${rs(PRECO.ano)} por ano, depois de 7 dias grátis`, 'Tudo do plano por mês, mais o mapa em PDF.'], ['Uma vez só', `${rs(PRECO.avsin)}, uma vez`, 'O mapa em PDF e a leitura completa de você com uma pessoa. Sem teste e sem renovação.']])}<p class="q" style="margin-top:16px">Se um preço mudar, o novo valor só vale para quem já assina depois de um aviso por e-mail, com pelo menos 30 dias. Quem não quiser pode cancelar antes.</p></section>
<section><div class="tx"><h2>4. Os 7 dias grátis</h2><p>Os planos por mês e por ano começam com 7 dias grátis. A Stripe pede o cartão no começo e não cobra nada nesse prazo. No fim do sétimo dia, ela cobra o plano escolhido: ${rs(PRECO.mes)} no mensal ou ${rs(PRECO.ano)} no anual. A data exata aparece na página de pagamento, antes de você confirmar.</p><p>Se cancelar antes dessa data, nada é cobrado. O teste vale uma vez por pessoa.</p></div></section>
<section><div class="tx"><h2>5. Renovação</h2><p>O plano por mês renova todo mês e o plano por ano renova todo ano, sempre no cartão e pelo preço do plano, contando da data da primeira cobrança. A renovação é automática e segue até você cancelar. A compra única não renova.</p></div></section>
<section><div class="tx"><h2>6. Cancelamento</h2><p>Você cancela quando quiser, sem multa e sem precisar explicar:</p><ul class="l"><li>no aplicativo, em Conta, no botão Cancelar assinatura;</li><li>pela <a href="${u('cancelamento')}">página de cancelamento</a>, com o pedido já escrito;</li><li>ou por e-mail, para ${MAIL}, do mesmo endereço usado na compra. Vale a data em que você enviar.</li></ul><p style="margin-top:16px">Depois de cancelar, você usa até o fim do teste ou do período já pago. Apagar o mapa do aparelho não cancela a assinatura.</p></div></section>
<section><div class="tx"><h2>7. Arrependimento e devolução</h2><p>O <a href="https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm" rel="noopener">Código de Defesa do Consumidor</a> dá 7 dias para desistir de compras pela internet. Aqui, esse prazo conta da primeira cobrança, nos planos, e da compra, na compra única. Peça por ${MAIL} e devolvemos o valor inteiro, pelo mesmo meio de pagamento. O banco ou o cartão pode levar alguns dias para mostrar a devolução.</p><p>Se algo que você comprou não funcionar, escreva. Consertamos ou devolvemos o valor. Estes termos não tiram nenhum direito que a lei garante a você.</p></div></section>
<section><div class="tx"><h2>8. Como você recebe</h2><p>O acesso abre no próprio site, logo depois da confirmação do pagamento, <a href="/obrigado/">nesta página</a>, com o e-mail usado na compra. Vale em até cinco aparelhos. O PDF é montado no seu aparelho e você baixa quantas vezes quiser. Não enviamos nada pelo correio.</p><p>O acesso é pessoal. Não revenda nem publique o acesso ou as leituras completas.</p></div></section>
<section><div class="tx"><h2>9. Pagamento</h2><p>O pagamento é processado pela Stripe, na página dela. Nós não vemos nem guardamos o número do seu cartão. Fora do Brasil, a Stripe pode mostrar o valor convertido para a moeda do país.</p></div></section>
<section><div class="tx"><h2>10. Idade e dados de outras pessoas</h2><p>A compra e a comparação entre duas pessoas são para maiores de 18 anos. Quem tem menos de 18 usa a parte grátis com alguém responsável. Só escreva os dados de nascimento de outra pessoa se ela souber e concordar.</p></div></section>
<section><div class="tx"><h2>11. Seus dados</h2><p>Dia, hora e cidade de nascimento ficam só no seu aparelho. Veja o que mais acontece na <a href="${u('privacidade')}">política de privacidade</a>.</p></div></section>
<section><div class="tx"><h2>12. Mudanças e contato</h2><p>Se estes termos mudarem, a data no fim da página muda junto. Uma mudança que afete quem já paga é avisada por e-mail antes. Valem as leis do Brasil, e você pode recorrer à Justiça da cidade onde mora.</p><p>Dúvida ou reclamação: ${MAIL}.</p></div></section>`,
  fim: ['Ficou alguma dúvida?', `Escreva para ${MAIL}. Se quiser, comece pelo mapa, que é grátis.`],
});

/* ---------- cancelamento ---------- */
// Sem armadilha: o botao de cancelar vem primeiro, nao ha oferta para ficar e nada pede motivo.
// O caminho por e-mail e o padrao. Quando o servico de acesso devolve o link do portal (variavel PORTAL), a pagina troca sozinha.
const cancelamento = u => ({
  slug: 'cancelamento', nome: 'Cancelamento', og: 'Descubra o\u00a0seu\u00a0céu.', img: 'inicio',
  titulo: 'Cancelar a assinatura do mapaastral.live',
  descricao: 'Como cancelar no teste grátis, no plano por mês ou por ano, até quando você usa e como pedir o dinheiro de volta em 7 dias. Sem multa e sem explicar o motivo.',
  h1: 'Cancelar é simples', resposta: 'Você cancela quando quiser, sem multa e sem explicar o motivo. Leva cerca de um minuto.', mini: '', cta: '', figura: '',
  acao: `<p class="q" id="meu" hidden></p>
<div id="via-e"><a class="bt" id="sair" href="${esc(pedido('sair'))}">Pedir o cancelamento por e-mail</a><p class="q">O seu e-mail abre com o pedido escrito. Falta só completar e enviar.</p></div>
<div id="via-p" hidden><a class="bt" id="porta" href="#passos" target="_blank" rel="noopener">Cancelar na página da Stripe</a><p class="q">Entre com o e-mail da compra e confirme lá. Vale na hora.</p></div>
<p id="foi" role="status" hidden></p>`,
  corpo: `
<section id="passos"><div class="tx"><h2>O passo a passo</h2>
<div id="pas-e"><ol class="ps"><li><b>Toque em “Pedir o cancelamento por e-mail”.</b> O pedido já vai escrito para ${EMPRESA.email}.</li><li><b>Complete duas coisas.</b> O e-mail que você usou na compra e o plano, por mês ou por ano.</li><li><b>Envie.</b> Vale a data em que você enviar, mesmo que a nossa resposta venha depois.</li><li><b>Pronto.</b> Nós cancelamos na Stripe e respondemos com a data até quando o acesso fica aberto.</li></ol>
<h3 style="margin-top:32px">O e-mail não abriu?</h3><p>Copie o pedido e mande para ${MAIL}.</p><blockquote id="txt">${esc(PEDIDO.sair[1]()).replace(/\n/g, '<br>')}</blockquote><button class="bt s" id="cop" type="button" hidden>Copiar o pedido</button><p class="q" id="cop-r" role="status"></p></div>
<div id="pas-p" hidden><ol class="ps"><li><b>Toque em “Cancelar na página da Stripe”.</b> Ela abre em outra aba.</li><li><b>Escreva o e-mail da compra.</b> A Stripe manda um link para você entrar.</li><li><b>Escolha cancelar e confirme.</b> A página mostra até quando o acesso fica aberto.</li></ol><p>Se algo não funcionar, <a href="${esc(pedido('sair'))}">peça por e-mail</a>. Vale a data em que você enviar.</p></div></div></section>
<section><h2>O que muda em cada caso</h2>${tabela(['Você está', 'O que fazer', 'O que é cobrado', 'Até quando você usa'], [
    ['Nos 7 dias grátis', 'Cancele antes da data da primeira cobrança', 'Nada', 'Até o fim dos 7 dias'],
    ['No plano por mês', 'Cancele quando quiser', 'Nenhum mês novo', 'Até o fim do mês já pago'],
    ['No plano por ano', 'Cancele quando quiser', 'Nenhum ano novo', 'Até o fim do ano já pago'],
    ['Com a compra única', 'Não precisa cancelar, ela não renova', 'Nada além da compra', 'O acesso continua']])}<p class="q" style="margin-top:16px">A data da primeira cobrança aparece na página da Stripe, no dia em que você começa, e em Conta, no aplicativo, depois que confirmamos a compra.</p></section>
<section id="devolucao"><div class="tx"><h2>Quero o dinheiro de volta</h2><p>Você tem 7 dias para desistir e receber o valor inteiro. O prazo conta da primeira cobrança, nos planos, e da compra, na compra única. A devolução vai pelo mesmo meio de pagamento, e o banco pode levar alguns dias para mostrar.</p><p><a class="bt s" id="volta" href="${esc(pedido('volta'))}">Pedir a devolução por e-mail</a></p><p class="q">Também não precisa explicar o motivo.</p></div></section>
<section><div class="tx"><h2>Depois de cancelar</h2><dl class="f"><div><dt>O que continua aberto</dt><dd>O seu mapa, o retrato, a leitura de hoje e as datas dos seus dias marcados. São grátis e não têm prazo.</dd></div><div><dt>Como sei que deu certo</dt><dd>Você recebe uma resposta nossa com a data final. Guarde o e-mail que você enviou: ele mostra o dia do pedido. Se uma cobrança passar depois dele, devolvemos o valor.</dd></div><div><dt>Apagar o mapa cancela a assinatura?</dt><dd>Não. O mapa fica no seu aparelho, e a assinatura fica na Stripe. Para parar a cobrança, use esta página.</dd></div><div><dt>Não lembro o e-mail da compra</dt><dd>Procure um recibo da Stripe nas suas caixas de entrada. Se não achar, escreva para ${MAIL} com o dia da compra e o valor. Não mande o número do cartão.</dd></div><div><dt>Posso voltar depois?</dt><dd>Pode, pela <a href="${u('planos')}">página de planos</a>.</dd></div></dl><p class="q" style="margin-top:24px">As regras completas estão nos <a href="${u('termos')}">termos de uso</a>, itens 6 e 7.</p></div></section>`,
  fim: null,
  script: `(function(){var $=function(i){return document.getElementById(i)},K="mapaastral-acesso",M="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),L=${JSON.stringify(Object.fromEntries(['mes', 'ano'].map(t => [t, [pedido('sair', t), pedido('volta', t), PEDIDO.sair[1](t)]])))},g={},c,t=${JSON.stringify(PEDIDO.sair[1]())};
try{g=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
function dia(x){var d=new Date(x);return d.getDate()+(d.getDate()===1?"º":"")+" de "+M[d.getMonth()]+" de "+d.getFullYear()}
function porta(l){if(!/^https:\\/\\/billing\\.stripe\\.com\\//.test(l||""))return;$("porta").href=l;$("via-e").hidden=$("pas-e").hidden=true;$("via-p").hidden=$("pas-p").hidden=false;$("foi").hidden=true}
c=(Array.isArray(g.lista)?g.lista:[]).filter(function(p){return p&&L[p.tipo]&&p.ate>Date.now()})[0];
if(c){$("sair").href=L[c.tipo][0];$("volta").href=L[c.tipo][1];t=L[c.tipo][2];$("txt").innerText=t;var n=c.tipo==="ano"?"Plano por ano":"Plano por mês";$("meu").textContent="Neste aparelho: "+n+(c.estado==="teste"?". A primeira cobrança é em "+dia(c.ate)+". Cancele antes e não pague nada.":c.estado==="cancelado"?", já cancelado. Você usa até "+dia(c.ate)+", e nada mais é cobrado.":c.estado==="ativo"?". Renova em "+dia(c.ate)+".":".");$("meu").hidden=false}
porta(g.portal);fetch("https://acesso.mapaastral-live.workers.dev/estado",{method:"POST",body:'{"t":[]}'}).then(function(r){return r.json()}).then(function(d){porta(d.portal)}).catch(function(){});
function foi(x){$("foi").textContent=x;$("foi").hidden=false}
$("sair").addEventListener("click",function(){foi("Agora complete e envie a mensagem no seu e-mail. O pedido vale a partir do envio. Se nada abriu, copie o texto logo abaixo.")});
$("porta").addEventListener("click",function(){foi("A página da Stripe abriu em outra aba. Quando ela mostrar a data final, está cancelado.")});
if(navigator.clipboard){$("cop").hidden=false;$("cop").addEventListener("click",function(){navigator.clipboard.writeText(t).then(function(){$("cop-r").textContent="Copiado. Cole em um e-mail novo e mande para ${EMPRESA.email}."},function(){$("cop-r").textContent="Não deu para copiar. Selecione o texto acima."})})}})()`,
});

/* ---------- mapa astral ---------- */
const mapaAstral = u => ({
  slug: 'mapa-astral', nome: 'Mapa astral', og: 'Seu mapa astral.',
  titulo: 'Mapa astral grátis: o que é, como ler e como fazer',
  descricao: 'Veja o que é um mapa astral, um exemplo explicado, o que muda quando você não sabe a hora em que nasceu e como fazer o seu grátis, sem criar conta.',
  h1: 'Mapa astral: o\u00a0céu da hora em que você nasceu',
  resposta: 'Mapa astral é o desenho de onde estavam o Sol, a Lua e os planetas na hora e no lugar em que uma pessoa nasceu. Também se chama mapa natal. As posições são calculadas, e dá para conferir cada uma.',
  cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta. Se não souber a hora, também dá.',
  figura: `<figure>${roda(C.liaMapa, C.LIA.asc, 'Mapa astral de Lia, pessoa inventada, com Sol em Peixes, Lua em Áries e Ascendente em Áries')}<figcaption>Mapa de Lia, pessoa que inventamos para o exemplo. O traço laranja marca o Ascendente.</figcaption></figure>`,
  corpo: `
<section><div class="lado"><div class="tx"><h2>Como ler um mapa astral</h2><p>Comece por três pontos: Sol, Lua e Ascendente. Depois olhe os planetas, um de cada vez. O planeta diz o assunto, o signo diz o jeito e a casa diz a parte da vida.</p><p>No mapa de Lia, o Sol está em ${signo(C.LIA.astros.Sol)} e a Lua em ${signo(C.LIA.astros.Lua)}. Peixes é o signo da imaginação, e Áries, o da reação rápida. Lia tem os dois. Quase todo mapa junta signos assim, e o do Sol é só uma parte.</p></div>
<div>${tabela(['Ponto', 'Signo e grau', 'Casa'], [...C.liaMapa.map(p => [p.n, `${signo(p.l)}, <span class="n">${grau(p.l)}°</span>`, p.casa]), ['Ascendente', `${signo(C.LIA.asc)}, <span class="n">${grau(C.LIA.asc)}°</span>`, 1]], 'O mapa de Lia, linha por linha', false)}</div></div></section>
<section><h2>O que cada parte mostra</h2>${tabela(['Parte', 'O que é no céu', 'O que mostra na astrologia', 'Precisa da hora?'], [
    ['Sol', 'A posição do Sol. É o que todo mundo chama de signo.', 'Identidade e direção.', 'Quase nunca'],
    ['Lua', 'A posição da Lua, que troca de signo a cada dois ou três dias.', 'Emoção e o que dá segurança.', 'Às vezes'],
    ['Ascendente', 'O signo que nascia no horizonte leste naquela hora.', 'O jeito de chegar e começar.', 'Sempre'],
    ['Planetas', 'As posições de Mercúrio a Plutão.', 'Conversa, afeto, ação, trabalho e outros temas.', 'Quase nunca'],
    ['Casas', 'Doze partes do céu contadas a partir do Ascendente.', 'Áreas da vida.', 'Sempre'],
    ['Aspectos', 'Os ângulos entre os planetas.', 'Como um tema combina com o outro ou disputa espaço.', 'Só os da Lua e do Ascendente']])}</section>
<section><div class="tx"><h2>Não sei a hora em que nasci. Dá para fazer?</h2><p>Dá. O Sol e os planetas quase não mudam em um dia, então quase tudo aparece. O Ascendente e as casas ficam em aberto, porque dependem da hora. Quando você descobrir a hora, é só completar.</p><p>A Lua é a exceção, porque anda rápido. Contamos os 18.263 dias de 1960 a 2009, no horário de São Paulo: em 8.021 deles, a Lua trocou de signo. São 44% dos dias. Em mais da metade das datas, o signo da Lua é certo mesmo sem a hora.</p><h3 style="margin-top:32px">Onde achar a hora</h3><ul class="l"><li>Na certidão de nascimento. A <a href="https://www.planalto.gov.br/ccivil_03/leis/l6015compilada.htm" rel="noopener">Lei de Registros Públicos</a> manda anotar a hora certa, quando dá para saber, ou a aproximada.</li><li>Se a sua certidão curta não traz a hora, peça a de inteiro teor no cartório onde você foi registrado.</li><li>Com a família. Saber se foi de manhã ou de noite já ajuda.</li></ul></div></section>
<section><div class="tx"><h2>Por que uma hora de diferença muda o mapa</h2><p>Os doze signos passam pelo horizonte em um dia. Em São Paulo, cada um leva de 1h31 a 2h16. Um erro de uma hora troca o Ascendente em metade dos casos.</p><p>O horário de verão causa esse erro. O Brasil adiantou o relógio em vários verões, e a regra mudava de um estado para outro. Nós usamos o fuso que valia na sua cidade, no dia em que você nasceu.</p></div></section>
${precos(u)}
<section><div class="tx"><h2>Mapa astral ou horóscopo?</h2><p>O horóscopo do jornal usa só o signo do Sol e serve para todo mundo daquele signo. O mapa astral usa a sua data, a sua cidade e a sua hora. O seu mapa é um só, para a vida toda. O <a href="${u('mapa-astral-diario')}">mapa astral diário</a> compara esse mapa com o céu de cada dia.</p><p class="q">Veja <a href="${u('metodo')}">como calculamos</a>.</p></div></section>`,
  fim: ['Agora veja o seu.', 'São três perguntas: dia, cidade e hora. O cálculo é feito no seu aparelho.'],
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
    resposta: 'O mapa astral diário compara o céu de cada dia com o céu do dia em que você nasceu. Ele mostra quais planetas estão passando perto dos pontos do seu mapa.',
    cta: 'Ver o hoje do meu mapa', mini: 'Grátis e sem criar conta.',
    figura: `<figure>${roda(P, null, `Posição dos planetas em ${hoje}`)}<figcaption>O céu de ${hoje}, ao meio-dia de Brasília. É o mesmo para todo mundo.</figcaption></figure>`,
    corpo: `
<section><div class="lado"><div class="tx"><h2>O céu em <time datetime="${data}">${diaMes(C.meioDia(data))}</time></h2><p>${dizLua}. Ela está ${l.fase}, com ${l.luz}% do disco iluminado. ${l.hoje ? `Hoje tem ${l.hoje.nome}, às ${hora(l.hoje.d)}. ` : ''}A próxima fase é ${l.prox.nome.startsWith('Lua') ? 'a' : 'o'} ${l.prox.nome}, em ${diaMes(l.prox.d)}, às ${hora(l.prox.d)}. Veja o tema e o ritual da <a href="${u('proxima-lua')}">próxima Lua nova ou cheia</a>.</p>${E.length ? `<p>${E.slice(0, 3).map(e => `${e.a} e ${e.b} estão em ${e.nome}, ${e.diz}.`).join(' ')}</p>` : '<p>Nenhum planeta está a menos de 1 grau de um ângulo exato com outro hoje.</p>'}<p>${ret.length ? ret.length > 1 ? `${ret.join(', ').replace(/, ([^,]*)$/, ' e $1')} estão retrógrados: vistos da Terra, parecem andar para trás.` : `${ret[0]} está em movimento retrógrado: visto da Terra, parece andar para trás.` : 'Nenhum planeta está retrógrado hoje.'}</p><div class="dia"><h3>${l.leitura}</h3><p class="q">Sugestão para a Lua em ${l.meio}. Serve para todo mundo. No seu mapa, a sugestão pode ser outra.</p></div></div>
<div>${tabela(['Planeta', 'Signo', 'Grau'], P.map(p => [p.n, signo(p.l) + (p.retro ? ', retrógrado' : ''), `<span class="n">${grau(p.l)}°</span>`]), 'Posições ao meio-dia de Brasília', false)}</div></div></section>
<section><h2>Os próximos sete dias</h2>${tabela(['Dia', 'Lua', 'No céu'], [...Array(7)].map((_, i) => { const d = C.somaDias(data, i + 1), x = C.lua(d), e = C.encontros(d)[0]; return [`${C.semanaCurta(C.meioDia(d))}, <span class="n">${d.slice(8)}/${d.slice(5, 7)}</span>`, x.troca ? `${x.de}, depois ${x.para} às ${hora(x.troca)}` : x.de, x.hoje ? `${x.hoje.nome.replace(/^./, c => c.toUpperCase())}, às ${hora(x.hoje.d)}` : e ? `${e.a} e ${e.b}, ${e.nome}` : 'Sem contato exato']; }))}</section>
<section><div class="lado"><div class="tx"><h2>Como o céu do dia vira a sua leitura</h2><p>Primeiro, calculamos o céu do dia. Depois, vemos se algum planeta chega a menos de 1 grau de um ponto do seu mapa. Se chega, marcamos o dia na área daquele ponto. Se nenhum chega, a leitura usa o signo em que a Lua está.</p><p>Toda leitura mostra o motivo, para você conferir e decidir se ela serve.</p></div>
<div><h3>Hoje, no mapa de Lia</h3><div class="dia"><h3>${ex.titulo}</h3><p>${ex.livre ? ex.porque : ex.uso}</p>${ex.livre ? '' : `<p class="q">${sg(ex.t)}${ex.area}, ${ex.tom.toLowerCase()}. ${ex.porque[0]}</p>`}</div><p class="q" style="margin-top:16px">Lia é uma pessoa inventada. O <a href="${u('mapa-astral')}">mapa dela está aqui</a>.</p></div></div></section>
<section><h2>Mapa astral diário, horóscopo e mapa astral</h2>${tabela(['Tipo', 'Usa o quê', 'Muda quando'], [['Mapa astral', 'Dia, cidade e hora em que você nasceu', 'Nunca'], ['Horóscopo do dia', 'Só o signo do Sol', 'Todo dia, igual para o signo inteiro'], ['Mapa astral diário', 'O seu mapa e o céu do dia', 'Todo dia, diferente para cada pessoa']])}</section>
<section><div class="tx"><h2>Perguntas comuns</h2><dl class="f"><div><dt>Preciso saber a hora em que nasci?</dt><dd>Não. Sem a hora, a leitura usa os planetas e deixa de fora o Ascendente e as casas. O calendário marca menos dias.</dd></div><div><dt>Dá para receber todo dia?</dt><dd>Você põe um lembrete na sua agenda, na hora que escolher, e lê aqui. É grátis.</dd></div><div><dt>Quanto custa?</dt><dd>A leitura de hoje é grátis. Para todos os dias, são 7 dias grátis e, depois, ${rs(PRECO.mes)} por mês ou ${rs(PRECO.ano)} por ano. <a href="${u('planos')}">Veja os planos</a>.</dd></div></dl><p style="margin-top:24px">Para ver os dias que vêm, abra o <a href="${u('calendario-astrologico-pessoal')}">calendário astrológico pessoal</a>.</p></div></section>`,
    fim: ['E no seu mapa, o que passa hoje?', 'Responda dia, cidade e hora. A leitura de hoje abre logo depois do mapa.'],
  };
};

/* ---------- proxima lua ---------- */
// Serie fixa: a cada Lua nova ou cheia a pagina vira para a seguinte, sozinha. O texto e por signo e serve para todo mundo; a casa so aparece no mapa da pessoa.
const TEMA = {
  Áries: ['começo, coragem e iniciativa', 'O que você quer começar, mesmo que pequeno?'], Touro: ['conforto, constância e prazer simples', 'O que faz bem e cabe na sua semana?'], Gêmeos: ['conversa, curiosidade e troca', 'Com quem você quer retomar uma conversa boa?'], Câncer: ['casa, família e acolhimento', 'O que deixa a sua casa com mais cara de casa?'],
  Leão: ['alegria, criação e generosidade', 'O que você faz bem e quer mostrar a alguém?'], Virgem: ['cuidado, ofício e rotina', 'Que detalhe da rotina você quer deixar mais leve?'], Libra: ['parceria, beleza e equilíbrio', 'Que combinado com alguém merece capricho?'], Escorpião: ['profundidade, confiança e renovação', 'O que você quer conhecer mais a fundo?'],
  Sagitário: ['viagem, estudo e horizonte', 'O que você quer aprender ou visitar?'], Capricórnio: ['meta, paciência e construção', 'Que projeto merece um passo por semana?'], Aquário: ['amizade, ideia e grupo', 'Com que turma você quer fazer algo junto?'], Peixes: ['imaginação, descanso e sensibilidade', 'O que ajuda você a descansar de verdade?'] };
const proximaLua = (u, data) => {
  const ano = +data.slice(0, 4), T = [...C.lunacoes(ano), ...C.lunacoes(ano + 1)], i = T.findIndex(l => C.iso(l.d) >= data), L = T.slice(i, i + 7), l = L[0], nova = l.nome === 'Lua nova', [tema, perg] = TEMA[l.signo], quando = `${diaMes(l.d)} de ${C.iso(l.d).slice(0, 4)}`, antes = i ? C.iso(T[i - 1].d) : MUDOU['proxima-lua'], volta = L[1];
  return {
    slug: 'proxima-lua', nome: 'Próxima Lua', og: 'Descubra o\u00a0seu\u00a0céu.', img: 'inicio', mudou: antes > MUDOU['proxima-lua'] ? antes : MUDOU['proxima-lua'],
    titulo: `Próxima Lua: ${l.nome} em ${l.signo}, ${diaMes(l.d)}`,
    descricao: `A próxima é a ${l.nome} em ${l.signo}, em ${quando}, às ${hora(l.d)} de Brasília. Veja o tema, um ritual de cinco minutos e as datas das próximas Luas novas e cheias.`,
    h1: `Próxima Lua: ${nova ? 'nova' : 'cheia'} em\u00a0${l.signo}`,
    resposta: `É em <time datetime="${C.iso(l.d)}">${quando}</time>, às ${hora(l.d)}, no horário de Brasília.${l.eclipse ? ` No mesmo dia, ${l.eclipse[0].toLowerCase() + l.eclipse.slice(1)}.` : ''}`,
    cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta. Com o Ascendente, você acha a casa desta Lua.', figura: '',
    corpo: `
<section><div class="tx"><h2>O tema desta Lua</h2><p>${nova ? 'Na tradição, a Lua nova é hora de começar: o Sol e a Lua se encontram no mesmo signo.' : 'Na tradição, a Lua cheia é hora de ver o que cresceu: ela fica de frente para o Sol e aparece inteira.'} ${l.signo} é o signo que a astrologia liga a ${tema}.</p></div></section>
<section><div class="tx"><h2>Um ritual de cinco minutos</h2><ol class="ps">${(nova ? [['Escreva uma resposta.', perg], ['Escolha um passo pequeno.', 'Alguma coisa que dá para fazer ainda esta semana.'], ['Marque a volta.', `Releia na ${volta.nome} em ${volta.signo}, em ${diaMes(volta.d)}.`]] : [['Olhe para trás.', 'Lembre o que você começou nas últimas duas semanas.'], ['Escreva uma resposta.', perg], ['Comemore uma coisa.', `Pode ser pequena. A próxima é a ${volta.nome} em ${volta.signo}, em ${diaMes(volta.d)}.`]]).map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ol></div></section>
<section><div class="tx"><h2>E no seu mapa?</h2><p>A Lua é a mesma para todo mundo. O que muda é a casa do seu mapa em que ela cai, e cada casa fala de uma parte da vida. Para achar a casa, conte os signos a partir do seu Ascendente: ele é a casa 1, o seguinte é a casa 2, e assim por diante, até chegar a ${l.signo}.</p><p>O Ascendente aparece no mapa, que é grátis, quando você sabe a hora em que nasceu. O <a href="${u('calendario-astrologico-pessoal')}">calendário pessoal</a> mostra os dias em que o céu toca o seu mapa.</p></div></section>
<section><h2>As próximas Luas</h2>${tabela(['Data', 'Hora de Brasília', 'Lua'], L.slice(1).map(x => [`<time datetime="${C.iso(x.d)}">${diaMes(x.d)}</time>`, `<span class="n">${hora(x.d)}</span>`, `${x.nome} em ${x.signo}${x.eclipse ? `<br><b>${x.eclipse}</b>` : ''}`]), '', false)}<p class="q" style="margin-top:16px">Todas as Luas de ${ANO} estão no <a href="${u('calendario-astrologico-pessoal')}">calendário</a>.</p></section>`,
    fim: ['Qual é o seu Ascendente?', 'Responda dia, cidade e hora. É grátis e não pede cadastro.'],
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
    cta: 'Fazer meu mapa e ver meus dias', mini: 'O mapa e as datas marcadas são grátis. <a href="#precos">Ver os preços</a>.',
    figura: `<figure><h2>Março de ${ANO}, no mapa de Lia</h2><ol class="mes">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(s => `<li class="s" aria-hidden="true">${s}</li>`).join('')}${'<li class="s" aria-hidden="true"></li>'.repeat(vazio)}${M.map((d, i) => `<li>${i + 1}${d.marcas[0] ? sg(d.marcas[0].t) : ''}</li>`).join('')}</ol><div class="leg"><span>${sg('favor')}A favor</span><span>${sg('foco')}Em foco</span><span>${sg('cuidado')}Com cuidado</span></div><figcaption>Lia é uma pessoa inventada. No mapa dela, março tem ${nv} dias marcados. Os outros ficam sem marca. Se o dia tem duas áreas, o quadro mostra a mais forte.</figcaption></figure>`,
    corpo: `
<section><div class="lado"><div class="tx"><h2>O que cada dia diz</h2><p>Um dia marcado traz a área, uma ação curta e o motivo. “A favor” é quando a tradição vê facilidade. “Com cuidado” pede calma e revisão. “Em foco” é quando o assunto ganha destaque, sem facilidade nem dificuldade.</p><p>A marca ajuda você a escolher onde pôr atenção.</p></div><div>${tabela(['Dia', 'Área e tom'], marc.map(d => [`<span class="n">${d.data.slice(8)}/${MM}</span>`, dizMarca(d)]), `Os dias marcados de Lia em ${nomeMes} de ${ANO}`, false)}</div></div></section>
<section><h2>Quando um dia ganha marca</h2><div class="tx"><p>Marcamos o dia quando um planeta chega a menos de 1 grau de um ponto do seu mapa e a área recebe força suficiente. A tabela mostra que pontos cada área usa. A última coluna só entra se você souber a hora em que nasceu.</p></div>${tabela(['Área', 'Planeta que conta sempre', 'Com a hora, conta também'], AREA.map(([a, p, c]) => a === 'Descanso' ? [a, 'Nenhum', `A Lua e o planeta que rege a sua casa ${c}`] : [a, p, `O planeta que rege a sua casa ${c}`]))}<p class="q" style="margin-top:16px">A tradição não dá um número único, então o limite é escolha nossa. O cálculo está no <a href="${u('metodo')}">método</a>.</p></section>
<section><h2>O céu de ${ANO}, igual para todo mundo</h2><div class="tx"><p>As Luas, os eclipses e os planetas retrógrados caem no mesmo dia para todos. Cada data toca um ponto diferente em cada mapa. ${ANO} tem ${L.length} Luas novas e cheias e ${ecl.length} eclipses. Os horários são de Brasília.</p></div>${tabela(['Data', 'Hora', 'Lua'], L.map(l => [`<time datetime="${C.iso(l.d)}">${diaMes(l.d)}</time>`, `<span class="n">${hora(l.d)}</span>`, `${l.nome} em ${l.signo}${l.eclipse ? `<br><b>${l.eclipse}</b>` : ''}`]), `Luas novas e cheias de ${ANO}`, false)}
${tabela(['Planeta', 'Começa', 'Termina', 'Signos'], R.map(r => [r.n, diaMes(r.ini), diaMes(r.fim) + (C.iso(r.fim).startsWith(String(ANO)) ? '' : ` de ${C.iso(r.fim).slice(0, 4)}`), r.signo === r.ate ? r.signo : `${r.signo} e ${r.ate}`]), `Mercúrio, Vênus e Marte retrógrados em ${ANO}`)}${R.some(r => r.n === 'Vênus') ? '' : `<p class="q" style="margin-top:16px">Vênus não fica retrógrada em ${ANO}.</p>`}</section>
${precos(u)}
<section><div class="tx"><h2>Perguntas comuns</h2><dl class="f"><div><dt>Qual a diferença para um calendário astrológico comum?</dt><dd>O comum lista o céu do ano, igual para todo mundo, como as tabelas acima. O pessoal cruza esse céu com o seu mapa e mostra só os dias que tocam você.</dd></div><div><dt>Funciona sem a hora de nascimento?</dt><dd>Funciona, com menos dias marcados. Ascendente, casas e a área Descanso ficam de fora, e as datas podem variar um dia.</dd></div></dl><p style="margin-top:24px">Quer só o dia de hoje? Veja o <a href="${u('mapa-astral-diario')}">mapa astral diário</a>. Para entender os pontos, comece pelo <a href="${u('mapa-astral')}">mapa astral</a>.</p></div></section>`,
    fim: ['Quais são os seus dias?', `${FRASE} Faça o mapa primeiro. O calendário sai dele.`],
  };
};

/* ---------- metodo ---------- */
const metodo = u => ({
  slug: 'metodo', nome: 'Método', og: 'Veja\u00a0como a\u00a0gente calcula.', tipo: 'AboutPage',
  titulo: 'Método: como calculamos seu mapa astral',
  descricao: 'Como o mapaastral.live calcula o mapa astral e o calendário, quais pontos entram na conta, a que distância e o que acontece com seus dados.',
  h1: 'Método: como calculamos o seu mapa',
  resposta: 'O mapaastral.live faz o seu mapa astral e um calendário pessoal, em português, direto no navegador. Aqui estão as contas: de onde vem a posição de cada planeta e quando um dia ganha marca.',
  cta: 'Fazer meu mapa grátis', mini: 'Sem criar conta.',
  figura: tabela(['Uso', 'Distância máxima'], [['Marcar um dia', '<span class="n">1°</span>'], ['Curva do ano', '<span class="n">3°</span>'], ['Duas pessoas', '<span class="n">3°</span>'], ['Linhas do mapa', '<span class="n">4°</span>']], 'A que distância um planeta entra no cálculo', false),
  corpo: `
<section><h2>Como calculamos</h2><dl class="f tx"><div><dt>Posição dos planetas</dt><dd>Usamos a biblioteca aberta <a href="https://github.com/cosinekitty/astronomy" rel="noopener">Astronomy Engine</a>. Conferimos 7.353 contatos entre planetas com as efemérides suíças, referência da área, e todos bateram.</dd></div><div><dt>Fuso e horário de verão</dt><dd>Vale o fuso que a sua cidade usava no dia em que você nasceu. Conferimos os horários de verão com a tabela do Observatório Nacional.</dd></div><div><dt>Casas</dt><dd>Signo inteiro: a casa 1 é o signo do Ascendente. Em outro sistema, como Placidus, parte dos planetas muda de casa.</dd></div><div><dt>Ângulos</dt><dd>Usamos só cinco: 0°, 60°, 90°, 120° e 180°.</dd></div><div><dt>Pesos do calendário</dt><dd>São escolha nossa. A tradição não dá um número único.</dd></div><div><dt>Sem a hora de nascimento</dt><dd>O Ascendente e as casas ficam em aberto. O resto do mapa é calculado.</dd></div></dl></section>
<section><div class="tx"><h2>Seus dados de nascimento</h2><p>Estas páginas não pedem nem guardam dado de nascimento. Quando você faz o mapa, o cálculo roda no seu aparelho.</p></div></section>
<section><div class="tx"><h2>Fatos rápidos</h2><dl class="f"><div><dt>O que é</dt><dd>Mapa astral, leitura do dia, calendário pessoal e comparação entre duas pessoas.</dd></div><div><dt>Onde funciona</dt><dd>No navegador do celular ou do computador. Não precisa instalar.</dd></div><div><dt>Quais cidades</dt><dd>Os 5.571 municípios do Brasil. Por enquanto, só o Brasil.</dd></div><div><dt>O que é grátis</dt><dd>O mapa, o retrato, a leitura de hoje e as datas dos seus dias marcados.</dd></div><div><dt>Quanto custa</dt><dd>${rs(PRECO.mes)} por mês ou ${rs(PRECO.ano)} por ano, com 7 dias grátis, ou ${rs(PRECO.avsin)} uma vez só. <a href="${u('planos')}">Veja o que cada um inclui</a>.</dd></div><div><dt>Canal oficial</dt><dd><a href="https://www.instagram.com/mapaastral.live/" rel="noopener">@mapaastral.live</a> no Instagram.</dd></div><div><dt>Suporte</dt><dd><a href="mailto:${EMPRESA.email}">${EMPRESA.email}</a></dd></div><div><dt>Quem responde pelo site</dt><dd>${QUEM}</dd></div></dl><p style="margin-top:24px">Leia também: <a href="${u('mapa-astral')}">o que é mapa astral</a>, <a href="${u('mapa-astral-diario')}">mapa astral diário</a> e <a href="${u('calendario-astrologico-pessoal')}">calendário astrológico pessoal</a>.</p></div></section>`,
  fim: ['Confira no seu próprio mapa.', 'Toda leitura mostra de onde veio.'],
});

/* ---------- privacidade ---------- */
/* ---------- depois da compra ---------- */
// A Stripe manda para ca com ?session_id= e ?plano=. Fora da busca. O script guarda o passe na mesma chave do aplicativo (src/acesso.js).
const obrigado = u => ({
  slug: 'obrigado', nome: 'Meu acesso', og: 'Descubra o\u00a0seu\u00a0céu.', img: 'inicio', fora: true, mudou: MUDOU.planos,
  titulo: 'Abrir o meu acesso | mapaastral.live', descricao: 'Comprou no mapaastral.live? Abra o seu acesso com o e-mail da compra.',
  h1: 'Abra o seu acesso', resposta: 'Pagamento feito na Stripe? Escreva o e-mail que você usou lá.', mini: '', cta: '', figura: '',
  acao: `<div id="ab"><form id="fa" novalidate><label for="fa-e">E-mail da compra</label><input id="fa-e" name="e" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="voce@exemplo.com"><fieldset><legend>O que você comprou</legend><label><input type="radio" name="p" value="ano"> Por ano</label><label><input type="radio" name="p" value="mes"> Por mês</label><label><input type="radio" name="p" value="avulso"> Uma vez só</label></fieldset><p class="erro" id="fa-r" role="alert"></p><button class="bt" id="fa-b">Abrir o meu acesso</button></form>
<div id="ok" hidden><p id="ok-t"></p><p class="q" id="ok-q"></p><a class="bt" href="/">Abrir o meu céu</a></div><noscript><p>Esta página precisa de JavaScript. Se não der para ligar, escreva para ${MAIL}.</p></noscript></div>`,
  corpo: `
<section id="depois"><div class="tx"><h2>O que acontece agora</h2><dl class="f"><div><dt>Você abre o seu céu</dt><dd>Se ainda não fez o mapa, comece por ele. São três perguntas. Depois, os dias, a comparação e o PDF ficam no próprio site.</dd></div><div><dt>A primeira cobrança</dt><dd>Nos planos, ela vem 7 dias depois de você começar: ${rs(PRECO.mes)} no mensal ou ${rs(PRECO.ano)} no anual. Depois, o plano renova sozinho até você cancelar. A compra única não renova.</dd></div><div><dt>Para cancelar</dt><dd>No aplicativo, abra Conta e toque em Cancelar assinatura. Ou use a <a href="${u('cancelamento')}">página de cancelamento</a>. Cancelando antes da primeira cobrança, você não paga nada.</dd></div><div><dt>Para abrir em outro aparelho</dt><dd>Volte a esta página e use o mesmo e-mail. Vale em até cinco aparelhos.</dd></div></dl></div></section>
<section><div class="tx"><h2>Precisa de ajuda?</h2><p>Escreva para ${MAIL}, do e-mail que você usou na compra. Ainda não comprou? <a href="${u('planos')}">Veja os planos</a>.</p><p class="q">Leia os <a href="${u('termos')}">termos de uso</a> e a <a href="${u('privacidade')}">política de privacidade</a>.</p></div></section>`,
  fim: null,
  script: `(function(){var K="mapaastral-acesso",R="mapaastral-pedido",S="https://acesso.mapaastral-live.workers.dev/liberar",T=["mes","ano","avulso"],N={mes:"Calendário do seu céu, por mês",ano:"Calendário do seu céu, por ano",avulso:"Compra única"},M="janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "),q=new URLSearchParams(location.search),s=q.get("session_id")||"",p=q.get("plano"),$=function(i){return document.getElementById(i)},f=$("fa"),b=$("fa-b"),r=$("fa-r"),h=document.querySelector("h1"),x=document.querySelector(".abre .r");
if(!/^cs_live_[A-Za-z0-9]{10,120}$/.test(s))s="";if(T.indexOf(p)<0)p="";if(p)f.p.value=p;
function dia(t){var d=new Date(t);return d.getDate()+(d.getDate()===1?"º":"")+" de "+M[d.getMonth()]+" de "+d.getFullYear()}
function le(){try{var g=JSON.parse(localStorage.getItem(K));return g&&Array.isArray(g.lista)?g:{lista:[]}}catch(e){return{lista:[]}}}
var E={nada:"Não achamos uma compra com esse e-mail. Confira se é o mesmo que você usou na Stripe.",aguardando:"O pagamento ainda não foi confirmado. O Pix pode levar alguns minutos. Tente de novo daqui a pouco.",fim:"Essa compra já terminou ou foi devolvida. Se não era para ter terminado, escreva para a gente.",espera:"O prazo para confirmar essa compra passou. Escreva para contato@mapaastral.live, do e-mail da compra, e a gente resolve.",muitas:"Foram muitas tentativas seguidas. Espere um minuto e tente de novo.",email:"Confira o e-mail. Falta alguma parte, como em voce@exemplo.com.",tipo:"Escolha o que você comprou."};
function erro(c,k){r.textContent=E[c]||"Não deu para conferir agora. Tente de novo daqui a pouco ou escreva para contato@mapaastral.live.";f.hidden=false;f.e.removeAttribute("aria-invalid");if(k){k.setAttribute("aria-invalid","true");k.setAttribute("aria-describedby","fa-r");k.focus()}}
function abriu(c){var g=le(),n=c.lista,o=n.slice().sort(function(a,z){return(z.tipo!=="avulso")-(a.tipo!=="avulso")})[0],t;g.lista=n.concat(g.lista.filter(function(a){return!n.some(function(z){return z.tipo===a.tipo})})).slice(0,6);g.visto=Date.now();g.portal=c.portal||g.portal||null;try{localStorage.removeItem(R);localStorage.setItem(K,JSON.stringify(g));if(!localStorage.getItem(K))throw 0}catch(e){return erro("guarda")}
f.hidden=true;h.textContent="Pronto, está aberto.";x.textContent=N[o.tipo]+" neste aparelho.";t=o.estado==="espera"?"Seu acesso já funciona. Ele vale até "+dia(o.ate)+", enquanto confirmamos a compra com a Stripe. Se você concluiu o pagamento, não precisa fazer mais nada.":o.estado==="teste"?"Seus 7 dias grátis vão até "+dia(o.ate)+". Nesse dia, a Stripe faz a primeira cobrança: "+(o.tipo==="ano"?"${rs(PRECO.ano)}, que renova todo ano":"${rs(PRECO.mes)}, que renova todo mês")+".":o.estado==="cancelado"?"A assinatura está cancelada. Você usa até "+dia(o.ate)+", e nada mais é cobrado.":o.tipo==="avulso"?"O seu mapa em PDF está em Conta. Para a leitura a dois, abra Nós e escolha a pessoa.":"Todos os seus dias estão abertos.";$("ok-t").textContent=t;$("ok-q").textContent="O recibo vem da Stripe, no e-mail da compra.";$("ok").hidden=false;h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0);if(s)history.replaceState(null,"",location.pathname)}
function pede(d){b.disabled=true;b.textContent="Conferindo…";r.textContent="";return fetch(S,{method:"POST",body:JSON.stringify(d)}).then(function(w){return w.json().then(function(c){b.disabled=false;b.textContent="Abrir o meu acesso";if(w.ok&&c.lista&&c.lista.length)abriu(c);else erro(c.erro,c.erro==="email"?f.e:null)})}).catch(function(){b.disabled=false;b.textContent="Abrir o meu acesso";erro("fora")})}
f.addEventListener("submit",function(e){e.preventDefault();var v=f.e.value.trim(),t=f.p.value;if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(v))return erro("email",f.e);if(!t)return erro("tipo",f.p[0]);pede({e:v,tipo:t})});
function ref(){try{var g=JSON.parse(localStorage.getItem(R));return g&&/^[a-f0-9]{32}$/.test(g.r)&&Date.now()-g.em<1728e5?g.r:""}catch(e){return""}}
if(!s&&ref()){x.textContent="Procurando a sua compra.";fetch(S,{method:"POST",body:JSON.stringify({r:ref()})}).then(function(w){return w.json().then(function(c){if(w.ok&&c.lista&&c.lista.length)abriu(c);else{x.textContent="Escreva o e-mail que você usou na Stripe.";if(c.erro==="aguardando")r.textContent=E.aguardando}})}).catch(function(){x.textContent="Escreva o e-mail que você usou na Stripe."})}
if(s){x.textContent="Conferindo a sua compra.";pede({s:s,tipo:p||"mes"}).then(function(){if(!f.hidden)x.textContent="Escreva o e-mail que você usou na Stripe."})}})()`,
});

// So descreve o que o site faz hoje. Mudou o site, muda aqui no mesmo dia.
const privacidade = u => ({
  slug: 'privacidade', nome: 'Privacidade', og: 'Seu nascimento fica com\u00a0você.', img: 'inicio', acao: '',
  titulo: 'Privacidade: o que acontece com seus dados de nascimento',
  descricao: 'O mapa é calculado no seu aparelho. Não recebemos a data, a hora nem a cidade em que você nasceu. Veja o que guardamos na compra, por quê e como apagar.',
  h1: 'Seu nascimento fica com\u00a0você',
  resposta: 'O mapa é calculado no seu aparelho. Data, hora e cidade de nascimento não são enviadas para nós. Se você comprar, usamos só o necessário para cobrar e abrir o seu acesso.',
  cta: 'Fazer meu mapa grátis', mini: '',
  figura: tabela(['Dado', 'Onde fica'], [['Data, hora e cidade', 'Só no seu aparelho'], ['Respostas e anotações', 'Só no seu aparelho'], ['Nome e nascimento de quem você compara', 'Só no seu aparelho'], ['De onde veio a visita e até onde ela foi', 'Contagem anônima, sem nome'], ['E-mail e pagamento, se você comprar', 'Na Stripe'], ['O que você comprou e até quando vale', 'No nosso serviço de acesso']], 'O que o site guarda', false),
  corpo: `
<section><div class="tx"><h2>Quando você faz o mapa</h2><p>Usamos dia, hora e cidade de nascimento para calcular o mapa, e o cálculo roda no seu navegador. Esses dados ficam no armazenamento do próprio aparelho, para o mapa continuar aqui quando você voltar. O mesmo vale para suas respostas, sua agenda, suas anotações e as pessoas que você compara.</p></div></section>
<section><div class="tx"><h2>Quando você compra</h2><ul class="l"><li>A <b>Stripe</b> processa o pagamento na página dela. Ela recebe o seu e-mail, os dados do cartão ou do Pix e o seu IP. Nós vemos na Stripe o seu nome, o e-mail e a compra, mas nunca o número inteiro do cartão. Veja a <a href="https://stripe.com/br/privacy" rel="noopener">política da Stripe</a>.</li><li>O <b>nosso serviço de acesso</b>, que roda na Cloudflare, recebe o e-mail da compra, o número dela ou um código sorteado quando você abre o acesso. Esse código vai do seu aparelho para a Stripe junto com a compra, para o acesso abrir sozinho, e não diz nada sobre você. Ele guarda o tipo de compra, a situação, as datas e um código do seu aparelho, embaralhado. O e-mail fica ali só enquanto a compra espera confirmação.</li><li>O seu IP é usado na hora, para barrar tentativas em excesso, e não é gravado por esse serviço.</li><li>Se você escrever para ${MAIL}, a mensagem fica na nossa caixa de e-mail, no Google, para podermos responder.</li></ul><p style="margin-top:16px">Usamos esses dados para cumprir o que você comprou, atender pedidos e seguir a lei. Não vendemos dados nem mandamos propaganda por causa da compra.</p></div></section>
<section><div class="tx"><h2>O que mais sai do seu aparelho</h2><ul class="l"><li>Quando você abre o site, o serviço que o hospeda, o GitHub Pages, recebe o seu IP, como acontece em qualquer site. Veja a <a href="https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">política do GitHub</a>.</li><li>Quando você manda um convite, vai o que está escrito nele. O link leva o seu nome, para a pessoa saber quem chamou. Ele fica na parte do endereço que o navegador não manda para o servidor.</li><li>Uma contagem anônima diz de onde a visita veio, como Instagram ou busca, e até que passo do site ela chegou, como “abriu” ou “viu o mapa”. Ela é nossa e roda na Cloudflare, que também recebe o seu IP, porque a contagem passa por ela. Guardamos só dia, origem, passo e quantidade.</li><li>O lembrete diário vai para a agenda que você escolher, como a do Google. Ele não leva dado de nascimento.</li></ul><p style="margin-top:16px">GitHub, Cloudflare, Google e Stripe podem tratar dados fora do Brasil.</p></div></section>
<section><div class="tx"><h2>Cookies</h2><p>O site não usa cookie de propaganda, código de rede social nem ferramenta que siga você em outros sites. A contagem usa um registro no seu aparelho para não contar o mesmo passo duas vezes no dia. Se o seu navegador pede para não ser rastreado, não contamos nada. A página da Stripe usa os cookies dela.</p></div></section>
<section><div class="tx"><h2>Por quanto tempo guardamos</h2><ul class="l"><li>O que está no seu aparelho fica até você apagar.</li><li>O registro de acesso some 90 dias depois que a compra termina. Se ela nunca for confirmada, some em 90 dias.</li><li>Os dados da compra ficam na Stripe pelo prazo que a lei pede para impostos e defesa em processos.</li></ul></div></section>
<section><div class="tx"><h2>Como apagar</h2><p>Abra Conta e toque em Apagar tudo. Saem do aparelho o mapa, a agenda, as anotações e as pessoas, e o acesso deste aparelho sai do nosso serviço. Como o mapa nunca chega a nós, não existe cópia. Depois de apagar, não dá para recuperar. Apagar não cancela a assinatura: para isso, veja <a href="${u('cancelamento')}">como cancelar</a>.</p></div></section>
<section><div class="tx"><h2>Seus direitos</h2><p>Pela <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" rel="noopener">Lei Geral de Proteção de Dados</a>, você pode pedir para ver, corrigir, levar ou apagar os seus dados e saber com quem foram compartilhados. Escreva para ${MAIL}. Se a resposta não resolver, você pode procurar a Autoridade Nacional de Proteção de Dados.</p><p>Se você tem menos de 18 anos, use o site com alguém responsável por você. Compras, convites e comparações são só para maiores de 18.</p></div></section>
<section><div class="tx"><h2>Quem responde</h2><p>${QUEM} Leia também os <a href="${u('termos')}">termos de uso</a> e o <a href="${u('metodo')}">método</a>.</p></div></section>`,
  fim: ['Faça o seu mapa.', 'Se quiser, dá para apagar tudo em dois toques.'],
});

export const paginas = (u, data) => [mapaAstral(u), diario(u, data), proximaLua(u, data), calendario(u), metodo(u), planos(u), termos(u), cancelamento(u), privacidade(u), obrigado(u)];
export const INICIO = { titulo: 'Mapa astral grátis e calendário do seu céu', descricao: `${FRASE} Faça seu mapa astral grátis no navegador, sem criar conta e mesmo sem saber a hora em que nasceu.` };
