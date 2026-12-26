// Precos aprovados em 26/12/2026. Fonte unica: o painel (main.js) e as paginas publicas (site/paginas.mjs) leem daqui.
export const P = { mes: 29, ano: 179, avano: 59.9, avsin: 39, avpdf: 39 };
export const rs = v => 'R$\u00a0' + (v % 1 ? v.toFixed(2).replace('.', ',') : String(v));
// Links de pagamento da Stripe, ao vivo. Unico lugar em que aparecem.
export const LINKS = {
  mes: 'https://buy.stripe.com/7sY9AVgs58qY8pZ6tp5Ne00?locale=pt-BR',
  ano: 'https://buy.stripe.com/eVqeVf2Bf36EcGf0515Ne01?locale=pt-BR',
  avulso: 'https://buy.stripe.com/5kQ6oJfo16iQfSr9FB5Ne02?locale=pt-BR',
};
