// Precos aprovados em 26/12/2026. Fonte unica: o painel (main.js) e as paginas publicas (site/paginas.mjs) leem daqui.
import { FRA } from './frases.js';
export const P = { mes: 29, ano: 179, avano: 59.9, avsin: 39, avpdf: 39 };
export const rs = v => 'R$\u00a0' + (v % 1 ? v.toFixed(2).replace('.', ',') : String(v));
// Links de pagamento da Stripe, ao vivo. Unico lugar em que aparecem.
export const LINKS = {
  mes: 'https://buy.stripe.com/28E28t8ZD22AbCbg3Z5Ne03?locale=pt-BR',
  ano: 'https://buy.stripe.com/28EaEZ5Nr4aI21BdVR5Ne04?locale=pt-BR',
  avulso: 'https://buy.stripe.com/5kQ6oJfo16iQfSr9FB5Ne02?locale=pt-BR',
};

// Pedidos por e-mail, ja escritos. So pedem o e-mail da compra e o plano. Usados no aplicativo e em /cancelamento/.
const NOME={mes:'por mês',ano:'por ano'};
export const PEDIDO={sair:['Cancelar minha assinatura',t=>`Quero cancelar a minha assinatura do mapaastral.live.\n\nE-mail da compra: \nPlano (por mês ou por ano): ${NOME[t]||''}`],volta:['Devolução da minha compra',t=>`Quero desistir da compra e receber o valor de volta.\n\nE-mail da compra: \nO que comprei (por mês, por ano ou uma vez só): ${NOME[t]||''}`]};
export const pedido=(q,t)=>`mailto:${FRA.CORREIO}?subject=${encodeURIComponent(PEDIDO[q][0])}&body=${encodeURIComponent(PEDIDO[q][1](t))}`;
