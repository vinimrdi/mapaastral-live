import { FRA } from '../src/frases.js';
// Fatos da marca usados nas paginas publicas, no schema e no llms.txt. Fonte unica: mude aqui, nunca na pagina.
export const HOST = 'https://mapaastral.live';
export const MARCA = 'mapaastral.live';
// Frase publica do produto. A mesma em toda pagina que a usa.
export const FRASE = FRA.TITULO+', com o motivo de cada leitura.';
export const DESCRICAO = 'Mapa astral, leitura do dia e calendário pessoal em português do Brasil, feitos do mapa de cada pessoa.';
// Perfis oficiais. So entra endereco que existe e e da marca.
export const PERFIS = ['https://www.instagram.com/mapaastral.live/', 'https://www.tiktok.com/@mapaastral.live'];
// Quem responde pelo site: aparece em /metodo/ e /privacidade/. Campo null ainda nao foi informado: nao inventar. So o que esta preenchido vai para a pagina.
// Dados mandados por ele em 28/12/2026.
export const EMPRESA = { nome: 'Planner Inteligência Digital Ltda', razao: 'Planner Inteligência Digital Ltda', cnpj: '63.228.958/0001-54', cidade: 'Niterói', uf: 'RJ', pais: 'BR', email: FRA.CORREIO };
// A mesma linha em todo rodape, no aplicativo e no llms.txt. Sem rua nem telefone, por ordem do Vinicius.
export const ASSINA = `${EMPRESA.razao}, CNPJ ${EMPRESA.cnpj}, ${EMPRESA.cidade}/${EMPRESA.uf}`;
// Dia em que o texto de cada pagina mudou de verdade. Nao mexa se so o visual mudou.
export const MUDOU = { 'melhor-data-para-assinar-contrato': '2027-01-02', 'melhores-dias-do-ano': '2027-01-02', muse: '2027-01-02', inicio: '2027-01-02', 'mapa-astral': '2027-01-02', ascendente: '2026-12-27', sinastria: '2027-01-02', 'calendario-lunar-2027': '2026-12-28', 'calendario-astrologico-pessoal': '2027-01-02', metodo: '2027-01-02', privacidade: '2027-01-02', planos: '2027-01-02', termos: '2027-01-02', cancelamento: '2027-01-02', 'proxima-lua': '2026-12-28' };
// Servico somente leitura que liga o mapa a assistentes. Codigo em conexao/. Aberto a todos desde 02/01/2027 (LIGADO=sim).
export const CONEXAO = 'https://conexao.mapaastral-live.workers.dev/mcp';
export const ANO = 2027;

export const LUNAR = `calendario-lunar-${ANO}`;
// Chave publica do IndexNow: prova que o aviso de pagina nova sai do dono do dominio. Nao e segredo, fica em /<chave>.txt.
export const AVISO = '7c1e5b0f4a9d4e63b2f8d05a91c6e724';
