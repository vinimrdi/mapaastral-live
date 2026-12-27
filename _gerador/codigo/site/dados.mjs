// Fatos da marca usados nas paginas publicas, no schema e no llms.txt. Fonte unica: mude aqui, nunca na pagina.
export const HOST = 'https://mapaastral.live';
export const MARCA = 'mapaastral.live';
// Frase publica do produto. A mesma em toda pagina que a usa.
export const FRASE = 'Seu céu, dia por dia, com o motivo de cada um.';
export const DESCRICAO = 'Mapa astral, leitura do dia e calendário pessoal em português do Brasil, feitos do mapa de cada pessoa.';
// Perfis oficiais. So entra endereco que existe e e da marca.
export const PERFIS = ['https://www.instagram.com/mapaastral.live/', 'https://www.tiktok.com/@mapaastral.live'];
// Quem responde pelo site: aparece em /metodo/ e /privacidade/. Campo null ainda nao foi informado: nao inventar. So o que esta preenchido vai para a pagina.
// CNPJ e cidade entram nas paginas quando preenchidos.
export const EMPRESA = { nome: 'Planner Inteligência Digital Ltda', razao: 'Planner Inteligência Digital Ltda', cnpj: null, cidade: null, email: 'contato@mapaastral.live' };
// Dia em que o texto de cada pagina mudou de verdade. Nao mexa se so o visual mudou.
export const MUDOU = { inicio: '2026-12-27', 'mapa-astral': '2026-12-27', ascendente: '2026-12-27', sinastria: '2026-12-27', 'calendario-lunar-2027': '2026-12-27', 'calendario-astrologico-pessoal': '2026-12-27', metodo: '2026-12-27', privacidade: '2026-12-26', planos: '2026-12-26', termos: '2026-12-26', cancelamento: '2026-12-26', 'proxima-lua': '2026-12-27' };
export const ANO = 2027;

export const LUNAR = `calendario-lunar-${ANO}`;
// Chave publica do IndexNow: prova que o aviso de pagina nova sai do dono do dominio. Nao e segredo, fica em /<chave>.txt.
export const AVISO = '7c1e5b0f4a9d4e63b2f8d05a91c6e724';
