// Precos aprovados em 26/12/2026. Fonte unica: o painel (main.js) e as paginas publicas (site/paginas.mjs) leem daqui.
export const P = { mes: 29, ano: 179, avano: 59.9, avsin: 39, avpdf: 39 };
export const rs = v => 'R$\u00a0' + (v % 1 ? v.toFixed(2).replace('.', ',') : String(v));
