// Contas do ceu para as paginas publicas. Nada aqui usa dado de visitante. Lia e uma pessoa inventada, a mesma do prototipo.
import * as A from 'astronomy-engine';
import { readFileSync } from 'fs';
import { longitude, angulos, nascimento, calendario, luaDoDia, casaDe, sinastria, nomeFase, SIGNOS, AREAS } from '../src/metodo/calendario.js';
import { exata, FASES_LUA, TROCAS_LUA } from '../src/metodo/luas.js';
import { lerDia, porqueFavor, lerLivre, distribui, NOME_AREA } from '../src/metodo/leituras.js';
import { maisFortes, razao } from '../src/melhores.js';
import { LUA_SIGNO } from '../src/metodo/textos.js';

export const TZ = 'America/Sao_Paulo';
export const PLANETAS = ['Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno', 'Plutão'];
const DIA = 864e5, fmt = o => new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, ...o });
export const mod = x => ((x % 360) + 360) % 360, dif = (a, b) => { const x = mod(a - b); return x > 180 ? x - 360 : x; };
export const signo = l => SIGNOS[Math.floor(mod(l) / 30)], grau = l => Math.floor(mod(l) % 30);
export const iso = d => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
export const hora = d => fmt({ hour: '2-digit', minute: '2-digit' }).format(d);
export const diaMes = d => fmt({ day: 'numeric', month: 'long' }).format(d).replace(/^1 /, '1º ');
export const extenso = d => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
export const semanaCurta = d => fmt({ weekday: 'short' }).format(d).replace('.', '');
export const meioDia = data => new Date(data + 'T12:00:00-03:00'); // o Brasil nao adianta o relogio desde 2019
export const somaDias = (data, n) => new Date(Date.parse(data + 'T00:00Z') + n * DIA).toISOString().slice(0, 10);

export const posicoes = d => PLANETAS.map(n => ({ n, l: longitude(n, d), retro: !['Sol', 'Lua'].includes(n) && dif(longitude(n, new Date(+d + DIA / 2)), longitude(n, new Date(+d - DIA / 2))) < 0 }));

// A biblioteca marca cada fase cerca de 33 s depois das efemerides suicas (54 fases conferidas, 2026 a 2029). O mesmo ajuste esta em src/ceu.js.
const LUA_AJ = 33e3, certa = d => new Date(exata(+d - LUA_AJ, FASES_LUA)); // os segundos que sobram vem da tabela de src/metodo/luas.js
const FASES = ['Lua nova', 'quarto crescente', 'Lua cheia', 'quarto minguante'];
const fraseFase = f => nomeFase(f).replace(/^quarto/, 'no quarto'); // cabe em "a Lua está ..."
export function lua(data) {
  const de = new Date(data + 'T00:00:00-03:00'), ate = new Date(+de + DIA), s0 = Math.floor(longitude('Lua', de) / 30), s1 = Math.floor(longitude('Lua', ate) / 30);
  let troca = null;
  if (s0 !== s1) { let a = +de, b = +ate; for (let k = 0; k < 20; k++) { const c = (a + b) / 2; Math.floor(longitude('Lua', new Date(c)) / 30) === s0 ? a = c : b = c; } troca = new Date(exata(b, TROCAS_LUA)); }
  const m = meioDia(data), q = A.SearchMoonQuarter(de), prox = q.time.date < ate ? A.NextMoonQuarter(q) : q;
  return { de: SIGNOS[s0], para: SIGNOS[s1], troca, meio: signo(longitude('Lua', m)), fase: fraseFase(A.MoonPhase(m)), luz: Math.round(A.Illumination(A.Body.Moon, m).phase_fraction * 100),
    hoje: q.time.date < ate ? { nome: FASES[q.quarter], d: certa(q.time.date) } : null, prox: { nome: FASES[prox.quarter], d: certa(prox.time.date), signo: signo(longitude('Lua', prox.time.date)) },
    leitura: LUA_SIGNO[Math.floor(longitude('Lua', m) / 30)][(Date.parse(data) / DIA) % 3] };
}
// As quatro fases, em ordem, a partir de uma data. Aceita data passada: serve para a ultima fase e para o calendario do ano.
export function fases(desde, ate) {
  const r = [];
  for (let q = A.SearchMoonQuarter(desde); q.time.date < ate; q = A.NextMoonQuarter(q)) r.push({ q: q.quarter, d: certa(q.time.date), nome: FASES[q.quarter], signo: signo(longitude('Lua', q.time.date)) });
  return r;
}
export const faseDe = data => { const m = +meioDia(data), T = fases(new Date(m - 32 * DIA), new Date(m + 40 * DIA)), F = T.filter(f => +f.d > m - 9 * DIA), nova = T.filter(f => f.q === 0 && iso(f.d) <= data).pop(); return { ultima: F.filter(f => iso(f.d) <= data).pop(), vem: F.filter(f => iso(f.d) > data), angulo: A.MoonPhase(meioDia(data)), idade: Math.max(0, Math.floor((m - nova.d) / DIA)) }; };

const ASP = [[0, 'conjunção', 'juntos no mesmo ponto'], [60, 'sextil', 'ângulo que a tradição lê como fácil'], [90, 'quadratura', 'ângulo que a tradição lê como desafiador'], [120, 'trígono', 'ângulo que a tradição lê como fácil'], [180, 'oposição', 'um de frente para o outro']];
export function encontros(data) {
  const P = posicoes(meioDia(data)).filter(p => p.n !== 'Lua'), r = [];
  P.forEach((a, i) => P.slice(i + 1).forEach(b => { for (const [g, nome, diz] of ASP) { const o = Math.abs(Math.abs(dif(a.l, b.l)) - g); if (o < 1) r.push({ a: a.n, b: b.n, nome, diz, g, o }); } }));
  return r.sort((x, y) => x.o - y.o);
}

// ---------- o ano, igual para todo mundo ----------
export function lunacoes(ano) {
  const r = [], fim = Date.UTC(ano + 1, 0, 1, 3);
  for (let q = A.SearchMoonQuarter(new Date(Date.UTC(ano, 0, 1, 3))); q.time.date < fim; q = A.NextMoonQuarter(q)) if (q.quarter % 2 === 0) r.push({ d: certa(q.time.date), nome: FASES[q.quarter], signo: signo(longitude('Lua', q.time.date)), eclipse: null });
  const marca = (d, texto) => { const x = r.find(l => Math.abs(l.d - d) < 2 * DIA); if (x) x.eclipse = texto; };
  const T = { total: 'total', annular: 'anular', partial: 'parcial', penumbral: 'penumbral', hybrid: 'híbrido' };
  for (let e = A.SearchGlobalSolarEclipse(new Date(Date.UTC(ano, 0, 1))); e.peak.date < fim; e = A.NextGlobalSolarEclipse(e.peak)) marca(e.peak.date, `Eclipse solar ${T[e.kind]}, ${noBrasil(e.peak.date)}`);
  for (let e = A.SearchLunarEclipse(new Date(Date.UTC(ano, 0, 1))); e.peak.date < fim; e = A.NextLunarEclipse(e.peak)) marca(e.peak.date, `Eclipse lunar ${T[e.kind]}`);
  return r;
}
// Testa o eclipse solar em um de cada dez municipios. So conta se o Sol estiver acima do horizonte no maximo local.
function noBrasil(pico) {
  const L = readFileSync(new URL('../dados/cidades.txt', import.meta.url), 'utf8').split('\n').slice(1).filter((_, i) => i % 10 === 0).map(l => l.split('|')), ve = L.filter(([, , la, lo]) => { const e = A.SearchLocalSolarEclipse(new Date(+pico - DIA), new A.Observer(+la, +lo, 0)); return Math.abs(e.peak.time.date - pico) < DIA / 2 && e.peak.altitude > 0 && e.obscuration > .01; });
  return !ve.length ? 'sem aparecer no Brasil' : ve.length === L.length ? 'parcial em todo o Brasil' : 'parcial em parte do Brasil';
}
export function retrogrados(ano, nomes = ['Mercúrio', 'Vênus', 'Marte']) {
  const v = (n, t) => dif(longitude(n, new Date(t + 36e5)), longitude(n, new Date(t - 36e5))), r = [];
  for (const n of nomes) { let ini = null; for (let t = Date.UTC(ano - 1, 8, 1); t < Date.UTC(ano + 1, 4, 1); t += DIA) { const a = v(n, t), b = v(n, t + DIA); if (a * b > 0) continue; let x = t, y = t + DIA; for (let k = 0; k < 20; k++) { const c = (x + y) / 2; v(n, c) * a > 0 ? x = c : y = c; } if (a > 0) ini = new Date(x); else if (ini) { const fim = new Date(x); if (+iso(fim).slice(0, 4) === ano || +iso(ini).slice(0, 4) === ano) r.push({ n, ini, fim, signo: signo(longitude(n, ini)), ate: signo(longitude(n, fim)) }); ini = null; } } }
  return r.sort((a, b) => a.ini - b.ini);
}

// ---------- exemplo ----------
const SP = { nome: 'São Paulo', uf: 'SP', lat: -23.5329, lon: -46.6395, fuso: TZ };
export const LIA = nascimento({ data: '1994-03-14', hora: '07:20', cidade: SP });
export const liaMapa = PLANETAS.map(n => ({ n, l: LIA.astros[n], casa: casaDe(LIA, LIA.astros[n]) }));
export function liaMes(ano, mes) { // mes de 1 a 12
  const c = distribui(calendario(LIA, `${ano}-01-01`, 365), 'exemplo'), p = `${ano}-${String(mes).padStart(2, '0')}`;
  return c.dias.filter(d => d.data.startsWith(p)).map(d => ({ data: d.data, marcas: AREAS.filter(a => d.areas[a]).map(a => ({ id: a, ...lerDia(d, a), t: d.areas[a].tom, total: d.areas[a].total })).sort((x, y) => y.total - x.total) }));
}
// Melhores dias de Lia: os dias a favor de cada assunto no ano, com o motivo. A mesma escolha do aplicativo.
export function liaMelhores(ano, n) {
  const D = distribui(calendario(LIA, `${ano}-01-01`, 365), 'exemplo').dias;
  return AREAS.map(a => { const L = D.filter(d => d.areas[a]?.tom === 'favor').map(d => { const x = lerDia(d, a); return { data: d.data, m: d.areas[a].total, forte: x.forte, porque: razao(porqueFavor(d, a)) }; }), F = maisFortes(L, n); return { id: a, nome: NOME_AREA[a], total: L.length, dias: F, topo: F.length ? F.reduce((x, y) => y.m > x.m ? y : x).data : '' }; });
}
export function liaDia(data) {
  const ano = +data.slice(0, 4), d = liaMes(ano, +data.slice(5, 7)).find(x => x.data === data), lu = luaDoDia(LIA, data);
  return d.marcas.length ? { ...d.marcas[0], area: d.marcas[0].area, livre: false } : { ...lerLivre(data, lu), livre: true };
}
// Teo tambem e inventado. Serve de exemplo na pagina de sinastria.
export const TEO = nascimento({ data: '1992-09-21', hora: '21:10', cidade: { nome: 'Recife', uf: 'PE', lat: -8.05, lon: -34.88, fuso: 'America/Recife' } });
export const liaTeo = sinastria(LIA, TEO);

// Ascendente em Sao Paulo, sem horario de verao, com o Sol no meio de cada signo. Conferido contra 19.998 nascimentos sorteados (1960 a 2009, todo o Brasil): acerta o signo em 54% e fica no signo certo ou no vizinho em 98%.
export const HORAS_ASC = [0, 3, 6, 9, 12, 15, 18, 21];
export const tabelaAsc = SIGNOS.map((s, i) => { const dia = A.SearchSunLongitude(i * 30 + 15, new Date(Date.UTC(2001, 0, 1)), 370).date.toISOString().slice(0, 10); return { s, H: HORAS_ASC.map(h => signo(angulos(new Date(`${dia}T${String(h).padStart(2, '0')}:00:00-03:00`), SP.lat, SP.lon).asc)) }; });
export { AREAS, NOME_AREA, SIGNOS };
