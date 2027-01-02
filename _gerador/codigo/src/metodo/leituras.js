// Texto do calendário. Não calcula nada: recebe o que calendario.js devolve.
import { SIGNOS } from './calendario.js';
import { VARIACOES, LUA_CASA, LUA_SIGNO } from './textos.js';
export const NOME_AREA = { trabalho: 'Trabalho', dinheiro: 'Dinheiro', amor: 'Amor', corpo: 'Corpo', conversa: 'Conversa', descanso: 'Descanso' };
export const NOME_TOM = { favor: 'A favor', foco: 'Em foco', cuidado: 'Com cuidado' };
// Dá a cada marca uma variação de texto. A mesma área e tom só repete depois de usar todas.
// Chame uma vez, com o calendário começando em 1º de janeiro, para o texto de um dia nunca mudar.
// chave: um código fixo da pessoa. Não use nome nem data de nascimento.
export function distribui(cal, chave = '') {
  let h = +cal.inicio.slice(0, 4) * 3; for (const x of String(chave)) h = (h * 31 + x.charCodeAt(0)) >>> 0;
  const n = {};
  for (const d of cal.dias) for (const a in d.areas) { const t = d.areas[a].tom, l = VARIACOES[a][t], k = a + t; d.areas[a].variacao = (h + (n[k] = (n[k] ?? -1) + 1)) % l.length; }
  return cal;
}
const FEM = ['Lua', 'Vênus'], seu = n => (FEM.includes(n) ? 'sua ' : 'seu ') + n, doSeu = n => 'd' + (FEM.includes(n) ? 'a sua ' : 'o seu ') + n;
const LIGA = { 60: 'conversa bem com', 90: 'faz um ângulo desafiador com', 120: 'faz um ângulo fácil com', 180: 'fica de frente para' };
// "Por que este dia": astronomia na primeira frase, técnica entre parênteses.
export function porque(c, area) {
  const quando = c.toque ? 'hoje' : 'nesta fase';
  const pl = c.planeta === 'Sol' ? 'O Sol' : c.planeta;
  const passa = c.grau === 0 && c.planeta === c.ponto ? `${pl} volta ${quando} ao ponto em que estava quando você nasceu` : c.grau === 0 ? `${pl} passa pelo mesmo ponto ${doSeu(c.ponto)}`   : `${pl} ${LIGA[c.grau]} ${seu(c.ponto)}`;
  const A = NOME_AREA[area], mesmo = c.grau === 0 && c.planeta === c.ponto;
  const razao = c.porque === 'ângulo' ? `${seu(c.ponto)} é um dos pontos de ${A}`
    : c.porque === 'regente' ? `${seu(c.ponto)} cuida de ${A} no seu mapa, porque rege ${SIGNOS[c.signo]}, sua casa ${c.casa}`
      : c.porque === 'planeta e regente' ? `${seu(c.ponto)} cuida de ${A} em qualquer mapa, e no seu também rege a casa ${c.casa}`
        : `${c.ponto} é o planeta de ${A} em qualquer mapa`.replace(/^(Sol|Lua) é o planeta/, (_, n) => `${FEM.includes(n) ? 'A' : 'O'} ${n} é um dos sinais`);
  return `${passa}${mesmo ? '' : ' ' + quando} (${c.aspecto}). ${razao[0].toUpperCase() + razao.slice(1)}.`;
}
export const lerDia = (dia, area) => { const a = dia.areas[area]; if (!a) return null; const [titulo, uso] = VARIACOES[area][a.tom][a.variacao ?? 0]; return { area: NOME_AREA[area], tom: NOME_TOM[a.tom], forte: a.nivel === 2, titulo, uso, porque: a.contatos.slice(0, 2).map(c => porque(c, area)) }; };
// Dia a favor: o motivo e o contato que ajuda, o mais forte deles, mesmo quando outro contato do dia pesa mais.
export const porqueFavor = (dia, area) => { const c = dia.areas[area]?.contatos.filter(x => x.tom === 'favor').sort((a, b) => b.valor - a.valor)[0]; return c ? porque(c, area) : ''; };
// Dia sem marca. lua = luaDoDia(m, data, fuso). Dias seguidos nunca têm o mesmo texto.
export function lerLivre(data, lua) {
  const { signo, casa } = lua.meioDia, k = (Date.parse(data) / 864e5) % 3;
  return { titulo: (casa ? LUA_CASA[casa - 1] : LUA_SIGNO[signo])[k], porque: casa ? `Dia sem marca. A Lua passa por ${SIGNOS[signo]}, sua casa ${casa}.` : `Dia sem marca. A Lua passa por ${SIGNOS[signo]}, para todo mundo.` };
}
export const AVISO = {
  semHora: 'Sem a hora, seu calendário usa só os planetas. Ascendente, casas e a área Descanso ficam de fora. As datas podem variar um dia.',
  aproximadaFirme: 'Com a hora aproximada, seu Ascendente não muda. O grau exato dele pode mudar, então não usamos esse ponto nos dias.',
  aproximadaAberta: 'Nesse intervalo seu Ascendente pode ser mais de um signo. Mostramos quais são e deixamos em aberto.',
  horaRepetida: 'Nesse dia o relógio voltou uma hora e esse horário aconteceu duas vezes. Foi antes ou depois da mudança?',
  horaInexistente: 'Nesse dia o relógio pulou uma hora e esse horário não existiu. Confira na certidão.',
};
// Reserva, caso a Lua do dia não esteja calculada.
export const DIA_LIVRE = ['Dia sem marca.', 'Nenhum planeta chega perto dos seus pontos hoje. Siga o plano que já existe.'];
