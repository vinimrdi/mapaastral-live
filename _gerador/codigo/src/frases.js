// Textos e prazos que aparecem em mais de um lugar. Fonte unica: mude aqui, nunca na tela nem na pagina.
// Usado pelo painel (src/), pelas paginas publicas (site/) e pela conexao com o Muse (../conexao). Precos e links: precos.js. Empresa: site/dados.mjs.
// Em src/pagina.html, que nao e codigo, a marca /*FRA.NOME*/ recebe o texto na montagem.

// Prazos, em dias. Cada um e uma regra diferente: mudar um nao muda os outros.
export const DIAS = {
  teste: 3,    // teste gratis dos planos por mes e por ano. Tem de ser igual ao da Stripe
  muse: 3,     // dia pessoal gratis na conexao com o Muse
  devolve: 7,  // direito de desistir da compra, por lei. Nao acompanha o teste
};
const ORDEM = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo'];
export const ordem = n => ORDEM[n];

export const FRA = {
  // Primeiro contato
  TITULO: 'Seu mapa astral diário',
  SUBTITULO: 'Sol, Lua e Ascendente, com a leitura de cada dia e um calendário com os dias em que o céu toca o seu mapa.',
  CONVITE: 'Falta o seu mapa astral aqui.',
  FAZER: 'Fazer meu mapa',
  PASSOS: 'três passos',
  CHAMAR: 'Como quer que a gente te chame?',
  // Titulo do retrato. O nome nao diz o genero: depois dele, so "voce" e verbo, nunca "esse", "essa" nem artigo.
  RETRATO: n => n ? `${n}, você se reconhece aqui?` : 'Você se reconhece aqui?',
  SO_BRASIL: 'Por enquanto, só cidades do Brasil.',
  // Planos e compra
  PLANO: 'Escolha como ler o seu mapa astral.',
  ABRE: 'O plano abre a leitura completa de todos os dias.',
  AVULSO: 'Os melhores dias do seu ano, o retrato inteiro, o mapa em PDF e a comparação completa com uma pessoa.',
  JA_COMPREI: 'Já comprei, abrir o meu acesso',
  CONFIRMANDO: 'enquanto confirmamos a compra com a Stripe',
  PIX_ESPERA: 'O pagamento ainda não foi confirmado. O Pix pode levar alguns minutos.',
  RECIBO: 'O recibo vem da Stripe, no e-mail da compra.',
  PEDIR_SAIDA: 'Pedir o cancelamento por e-mail',
  VALE_ENVIO: 'Vale a data em que você enviar',
  NADA_MAIS: 'e nada mais é cobrado',
  CANCELE_ANTES: 'Cancele antes e não pague nada.',
  // Muse
  MUSE: 'Seu mapa no seu Muse',
  MUSE_LINK: 'Seu mapa astral no Muse',
  MUSE_PERGUNTE: 'Pergunte ao Muse, o assistente da Meta, como está o seu dia.',
  MUSE_SELO: 'Grátis para conectar',
  MUSE_CONECTAR: 'Conectar o meu Muse',
  MUSE_SITE: 'https://muse.ai/',
  MUSE_ESTIMA: 'Com o signo e as datas, dá para estimar o dia em que você nasceu.',
  MUSE_FECHADA: 'A conexão está fechada agora.',
  SEM_META: 'O mapaastral.live não tem parceria com a Meta',
  // Metodo e privacidade
  CALCULO: 'Posições calculadas pela Astronomy Engine e conferidas com o Swiss Ephemeris.',
  CASAS: 'Signo inteiro, não Placidus. A casa 1 é o signo do Ascendente, e cada casa ocupa um signo.',
  TRADICAO: 'A tradição não dá um número único',
  LUA_PERTO: 'Lua nova ou cheia perto de um ponto seu',
  NO_APARELHO: 'O cálculo é feito no seu aparelho.',
  SEM_CICLO: 'A data do ciclo não vai.',
  // Avisos e contato
  MUITAS: 'Foram muitas tentativas. Espere um minuto e tente de novo.',
  CORREIO: 'contato@mapaastral.live',
};
