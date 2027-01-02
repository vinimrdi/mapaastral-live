// O que cada plano abre. Fonte unica da tela de Planos (main.js) e da pagina /planos/ (site/paginas.mjs). Precos em precos.js, prazos em frases.js.
import {P,rs} from './precos.js';import {DIAS} from './frases.js';
export const ECO=P.mes*12-P.ano,PORMES=Math.round(P.ano/12*100)/100;
// Um assunto por linha: icone, nome, detalhe. so: em quais escolhas a linha aparece. nao: linha do que fica de fora.
export const ABRE=[
 {ic:'hoje',t:'A leitura completa de todos os dias',x:'O que fazer em cada área, com horários e motivo.',so:'ano mes'},
 {ic:'cal',t:'O calendário dos próximos 12 meses',x:'Cada dia marcado, com todas as datas-chave.',so:'ano mes'},
 {ic:'melhor',t:'Os melhores dias do seu ano',x:'Trabalho, dinheiro, amor, corpo, conversa e descanso.',so:'ano mes avulso'},
 {ic:'retrato',t:'O seu retrato inteiro',x:'Os dez planetas e as ligações entre eles.',so:'ano mes avulso'},
 {ic:'nos',t:'A comparação com quem você quiser',x:'Sem limite de pessoas.',so:'ano mes'},
 {ic:'nos',t:'A comparação com uma pessoa',x:'Você escolhe quem depois da compra.',so:'avulso'},
 {ic:'muse',t:'A leitura completa no seu Muse',x:'Pergunte como está o seu dia e ele responde pelo seu mapa.',so:'ano mes',muse:1},
 {ic:'pdf',t:'O seu mapa em PDF',x:'Para guardar ou imprimir.',so:'ano avulso'},
 {ic:'menos',t:'Sem o mapa em PDF',x:'Ele vem no plano por ano e na compra única.',so:'mes',nao:1},
 {ic:'menos',t:'Sem a leitura de todos os dias',x:'Ela vem nos planos por ano e por mês.',so:'avulso',nao:1},
];
// Comparacao: [nome, gratis, plano, uma vez so]. true e um visto, false e um traco.
export const COMPARA=[
 ['Todo dia',[['Leitura do dia','Tema e janela dourada','Completa, com horários','Tema e janela dourada'],['Calendário','O mês atual','12 meses, com motivo','O mês atual'],['No seu Muse',`Seu dia, por ${DIAS.muse} dias`,'Leitura completa',`Seu dia, por ${DIAS.muse} dias`]]],
 ['No ano',[['Datas-chave','As 4 próximas','Todas','Todas, no PDF'],['Melhores dias','O próximo de cada assunto','Todos, com motivo','Todos, com motivo']]],
 ['Sobre você',[['Mapa em 3D',true,true,true],['Retrato','Uma parte','Inteiro','Inteiro'],['Comparação','Um contato','Sem limite','Uma pessoa'],['Mapa em PDF',false,'No plano por ano',true]]],
];
// As tres escolhas: nome, apoio, valor, selo.
export const ESCOLHA={
 ano:{n:'Por ano',x:`${rs(PORMES)} por mês, com PDF`,v:rs(P.ano),s:`Economize ${rs(ECO)}`},
 mes:{n:'Por mês',x:'O mesmo plano, sem PDF',v:rs(P.mes)},
 avulso:{n:'Uma vez só',x:'Melhores dias, retrato, PDF e uma comparação',v:rs(P.avsin),s:'Pix ou cartão'},
};
export const GRUPO=[['Para ler todo dia',`${DIAS.teste} dias grátis`,['ano','mes']],['Para ler uma vez','sem assinatura',['avulso']]];
// Montagem igual nos dois lugares. svg e UI entram de fora.
export const opcoes=(nome,marcada,quais=['ano','mes','avulso'])=>GRUPO.map(([t,x,L])=>{const l=L.filter(k=>quais.includes(k));return l.length?`<fieldset class="mpg"><legend><b>${t}</b><span class="vh">, </span><span>${x}</span></legend>${l.map(k=>{const o=ESCOLHA[k];return`<label><input type="radio" name="${nome}" value="${k}"${k===marcada?' checked':''}><span><b>${o.n}</b>${o.s?` <em>${o.s}</em>`:''}<small>${o.x}</small></span><span class="vlr">${o.v}</span></label>`}).join('')}</fieldset>`:''}).join('');
export const listaAbre=(svg,UI,muse='')=>`<ul class="abl">${ABRE.map(a=>`<li data-p="${a.so}"${a.nao?' class="nao"':''}>${svg(UI[a.ic],22)}<span><b>${a.t}</b><span>${a.x}${a.muse&&muse?` ${muse}`:''}</span></span></li>`).join('')}</ul>`;
export const tabCompara=(svg,UI)=>{const c=['Grátis','Plano','Uma vez só'],cel=x=>x===true?`${svg(UI.ok,20,2)}<span class="vh">Sim</span>`:x===false?'<span aria-hidden="true">–</span><span class="vh">Não</span>':x;return`<table class="cmp3"><thead><tr><th scope="col"><span class="vh">Item</span></th>${c.map((x,i)=>`<th scope="col"${i===1?' class="pl1"':''}>${x}</th>`).join('')}</tr></thead>${COMPARA.map(([g,L])=>`<tbody><tr class="gr"><th scope="rowgroup" colspan="4">${g}</th></tr>${L.map(([n,...v])=>`<tr><th scope="row">${n}</th>${v.map((x,i)=>`<td${i===1?' class="pl1"':''}>${cel(x)}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table>`};
