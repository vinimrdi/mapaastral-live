// Melhores dias: os dias "a favor" de um assunto, do mais forte ao mais fraco. A mesma conta na pagina publica, no aplicativo e no PDF.
export const TETO_MD = 12;
// L: [{data, m, ...}] so com dias a favor. Ficam os n mais fortes, em ordem de data. Empate: o que vem antes.
// Com dias de sobra, uma escolha nao fica a menos de 7 dias da outra: um planeta lento acende uma semana inteira, e a lista serve para planejar o ano.
const PERTO = 7 * 864e5;
export const maisFortes = (L, n = TETO_MD) => {
  const O = L.slice().sort((a, b) => b.m - a.m || (a.data < b.data ? -1 : 1)), F = [];
  for (const x of O) if (F.length < n && (L.length <= n || F.every(y => Math.abs(Date.parse(x.data) - Date.parse(y.data)) >= PERTO))) F.push(x);
  return F.sort((a, b) => a.data < b.data ? -1 : 1);
};
// O motivo fala de uma data que nao e hoje: sai a palavra hoje.
export const razao = p => p.replace(' hoje', '');
// O quiz da pagina guarda so o assunto e o prazo, neste aparelho, por dois dias.
export const KQ = 'mapaastral-quero', PRAZOS = [[30, '30 dias'], [90, '3 meses'], [365, '12 meses']];
export const QUERO = { trabalho: 'aumento, projeto novo', dinheiro: 'negociar um valor', amor: 'encontro a dois', corpo: 'treino, rotina nova', conversa: 'contrato, reunião', descanso: 'viagem, folga' };
