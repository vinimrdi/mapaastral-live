// Destaque do Muse, igual no inicio, em /planos/ e em /muse/. "Muse" entra so como nome, na nossa letra: a Meta nao licencia o logo para terceiros sem autorizacao.
// O exemplo e o dia 6 de janeiro de 2027 no mapa da Lia, copiado da tela Hoje. confere-conversa.mjs refaz a conta. Nao imita a tela do Muse.
export const EXEMPLO = { data: '2027-01-06', dia: '6 de janeiro', tema: 'Conte no que você está trabalhando.', de: '16h06', ate: '18h06', area: 'trabalho', uso: 'Adiante a próxima tarefa.' };
const X = EXEMPLO;
export const SELO = 'Em teste, por convite';
export const conversa = `<figure class="cv"><p class="cvp"><span>Você pergunta</span>Como está o meu dia?</p><p class="cvr"><span>O Muse lê o seu mapa astral</span><b>${X.tema}</b> Sua janela dourada vai das ${X.de} às ${X.ate}, em ${X.area}. ${X.uso}</p><figcaption>Exemplo ilustrativo com o mapa fictício da Lia, em ${X.dia}. O Muse pode contar com outras palavras.</figcaption></figure>`;
// t: nivel do titulo. extra: frase propria de cada pagina.
export const faixaMuse = ({ href = '/muse/', extra = '' } = {}) => `<div class="fxm"><div><p class="selo-t">${SELO}</p><h2>Seu mapa no seu Muse.</h2><p>Pergunte ao Muse, o assistente da Meta, como está o seu dia. Ele responde com o seu mapa astral diário.</p><p>Conectar é grátis, com 7 dias do seu dia pessoal. Depois, a continuidade faz parte do plano.${extra ? ' ' + extra : ''}</p><a class="bt s" href="${href}">Ver como funciona</a><p class="mini">Conexão feita pelo mapaastral.live, sem parceria com a Meta.</p></div>${conversa}</div>`;
