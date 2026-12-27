// Calendário pessoal do mapaastral.live. Cálculo separado do texto. Depende só de astronomy-engine (MIT).
// Regras e fontes: documento "Método do calendário pessoal".
import * as A from 'astronomy-engine';
import { exata, TROCAS_LUA } from './luas.js';

export const AREAS = ['trabalho', 'dinheiro', 'amor', 'corpo', 'conversa', 'descanso'];
// Padrão único de distância, em graus. Todo contato vale a menos deste número. Página Método, aplicativo e textos leem daqui.
export const ORBE = { dia: 1, curva: 3, pessoas: 3, mapa: 4 };
export const REGRA = {
  orbe: ORBE.dia,         // contato que marca o dia
  orbeCurva: ORBE.curva,  // aproximação dos planetas lentos na curva do ano
  peso: { Júpiter: 2, Saturno: 2, Urano: 2, Netuno: 2, Plutão: 2, Marte: 1.3, Sol: 1, Vênus: 1, Mercúrio: 0.8 },
  aspecto: { 0: 1, 180: 0.9, 90: 0.85, 120: 0.8, 60: 0.6 },
  regenteDoAno: 1.5, // contato que envolve o planeta do ano pesa 50% mais
  fundo: 0.6,        // contato lento em andamento na mesma área reforça o toque do dia
  marca: 1.15,       // soma mínima para o dia ganhar marca
  forte: 2.2,        // soma mínima para marca forte
};
// Planetas da área (valem sempre) e casa da área (só com hora de nascimento).
export const AREA_DE = {
  trabalho: { planetas: ['Saturno', 'Sol'], casa: 10, ponto: 'Meio do Céu', peso: { Sol: 0.7, 'Meio do Céu': 0.8 } },
  dinheiro: { planetas: ['Júpiter'], casa: 2 },
  amor: { planetas: ['Vênus'], casa: 7 },
  corpo: { planetas: ['Marte'], casa: 6, ponto: 'Ascendente', peso: { Ascendente: 0.8 } },
  conversa: { planetas: ['Mercúrio'], casa: 3 },
  descanso: { planetas: ['Lua'], casa: 12 },
};
export const REGENTE = ['Marte', 'Vênus', 'Mercúrio', 'Lua', 'Sol', 'Mercúrio', 'Vênus', 'Marte', 'Júpiter', 'Saturno', 'Saturno', 'Júpiter'];
export const SIGNOS = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes'];
const CORPO = { Sol: 'Sun', Lua: 'Moon', Mercúrio: 'Mercury', Vênus: 'Venus', Marte: 'Mars', Júpiter: 'Jupiter', Saturno: 'Saturn', Urano: 'Uranus', Netuno: 'Neptune', Plutão: 'Pluto' };
const LENTOS = ['Júpiter', 'Saturno', 'Urano', 'Netuno', 'Plutão'];
const NOME = { 0: 'conjunção', 60: 'sextil', 90: 'quadratura', 120: 'trígono', 180: 'oposição' };
const DIA = 864e5, R = Math.PI / 180;
export const mod = x => ((x % 360) + 360) % 360;
const dif = (a, b) => { const x = mod(a - b); return x > 180 ? x - 360 : x; };
const sig = l => Math.floor(mod(l) / 30);
// Os oito nomes da fase, pelo ângulo entre a Lua e o Sol. Nova, quartos e cheia valem a até 8 graus do ponto exato.
export const nomeFase = f => f < 8 || f > 352 ? 'nova' : f < 82 ? 'crescente' : f < 98 ? 'quarto crescente' : f < 172 ? 'crescente gibosa' : f < 188 ? 'cheia' : f < 262 ? 'minguante gibosa' : f < 278 ? 'quarto minguante' : 'minguante';
// A posição do site fica a até 21 segundos de grau do Swiss Ephemeris. Mais perto que isso da troca de signo, os dois signos são possíveis.
export const FOLGA = 0.006;
export const naVirada = l => { const a = sig(l - FOLGA), b = sig(l + FOLGA); return a === b ? null : [a, b]; };

// ---------- astronomia ----------
export function longitude(planeta, data) {
  const t = A.MakeTime(data), v = A.RotateVector(A.Rotation_EQJ_ECT(t), A.GeoVector(CORPO[planeta], t, true));
  return mod(Math.atan2(v.y, v.x) / R);
}
export function angulos(data, lat, lon) {
  const t = A.MakeTime(data), th = mod(A.SiderealTime(t) * 15 + lon) * R, e = A.e_tilt(t).tobl * R, f = lat * R;
  return {
    asc: mod(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / R),
    mc: mod(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)) / R),
  };
}

// ---------- hora local ----------
const FMT = {};
function desvio(ms, fuso) {
  const f = FMT[fuso] ??= new Intl.DateTimeFormat('en-US', { timeZone: fuso, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}
// Em 1963 a hora adiantada começou em 23/10 só em SP, RJ, MG e ES. PR, SC, RS, GO e DF só em 09/12.
const SO_EM_DEZEMBRO = ['PR', 'SC', 'RS', 'GO', 'DF'];
// Devolve todos os instantes possíveis: 1 no caso normal, 2 quando o relógio voltou, 0 quando a hora foi pulada.
export function instantes(data, hora, fuso, uf) {
  const [y, m, d] = data.split('-').map(Number), [h, i] = hora.split(':').map(Number), local = Date.UTC(y, m - 1, d, h, i);
  if (SO_EM_DEZEMBRO.includes(uf) && data >= '1963-10-23' && data < '1963-12-09') return [new Date(local + 3 * 36e5)];
  const r = new Set();
  for (const o of [desvio(local - DIA, fuso), desvio(local + DIA, fuso), desvio(local, fuso)]) if (desvio(local - o, fuso) === o) r.add(local - o);
  return [...r].sort((a, b) => a - b).map(x => new Date(x));
}
function inicioDoDia(data, fuso) { // primeira hora existente do dia local
  for (const h of ['00:00', '01:00']) { const r = instantes(data, h, fuso); if (r.length) return +r[0]; }
}
const iso = ms => new Date(ms).toISOString().slice(0, 10);
const soma = (data, n) => iso(Date.parse(data + 'T00:00Z') + n * DIA);

// ---------- nascimento ----------
// cidade: { nome, uf, lat, lon, fuso }. margem: null (hora exata), minutos de dúvida, ou hora ausente (desconhecida).
export function nascimento({ data, hora = null, margem = 0, cidade, qual = 0 }) {
  const op = hora ? instantes(data, hora, cidade.fuso, cidade.uf) : [];
  const avisos = [];
  if (hora && !op.length) avisos.push('hora-inexistente');
  if (op.length > 1) avisos.push('hora-repetida');
  const temHora = !!op.length, t = temHora ? op[qual] ?? op[0] : instantes(data, '12:00', cidade.fuso, cidade.uf)[0];
  const astros = Object.fromEntries(Object.keys(CORPO).map(n => [n, longitude(n, t)]));
  const m = { data, hora: temHora ? hora : null, instante: t, instantesPossiveis: op, astros, asc: null, mc: null, ascSigno: null, avisos, certeza: 'desconhecida', signosPossiveis: {} };
  // Sem hora, ou com hora aproximada, testa os signos nos extremos da janela.
  const j = temHora ? margem * 6e4 : null;
  const ini = temHora ? new Date(+t - j) : new Date(inicioDoDia(data, cidade.fuso)), fim = temHora ? new Date(+t + j) : new Date(inicioDoDia(soma(data, 1), cidade.fuso) - 6e4);
  for (const n of Object.keys(CORPO)) { const a = sig(longitude(n, ini)), b = sig(longitude(n, fim)); if (a !== b) m.signosPossiveis[n] = [a, b]; }
  if (temHora) {
    const g = angulos(t, cidade.lat, cidade.lon);
    if (!margem) Object.assign(m, g, { ascSigno: sig(g.asc), certeza: 'exata' });
    else {
      const s = new Set(); for (let k = -margem; k <= margem; k += Math.min(5, margem)) s.add(sig(angulos(new Date(+t + k * 6e4), cidade.lat, cidade.lon).asc));
      s.add(sig(angulos(fim, cidade.lat, cidade.lon).asc));
      m.certeza = 'aproximada'; if (s.size === 1) m.ascSigno = sig(g.asc); else m.signosPossiveis.Ascendente = [...s];
    }
  }
  // A Lua anda até 0,64 grau por hora. Só entra na regra se o erro ficar em até meio grau.
  m.luaServe = temHora && margem <= 45;
  return m;
}
export const casaDe = (m, l) => m.ascSigno == null ? null : (sig(l) - m.ascSigno + 12) % 12 + 1;

// ---------- pontos de cada área ----------
export function pontos(m) {
  const r = [];
  for (const area of AREAS) {
    const d = AREA_DE[area], v = {};
    for (const n of d.planetas) v[n] = { area, ponto: n, l: m.astros[n], peso: d.peso?.[n] ?? 1, porque: 'planeta' };
    if (m.ascSigno != null) { const s = (m.ascSigno + d.casa - 1) % 12, n = REGENTE[s]; v[n] = v[n] ? { ...v[n], peso: 1.3, porque: 'planeta e regente', signo: s, casa: d.casa } : { area, ponto: n, l: m.astros[n], peso: 1, porque: 'regente', signo: s, casa: d.casa }; }
    if (d.ponto && m.asc != null) v[d.ponto] = { area, ponto: d.ponto, l: d.ponto === 'Ascendente' ? m.asc : m.mc, peso: d.peso?.[d.ponto] ?? 1, porque: 'ângulo' };
    for (const p of Object.values(v)) if (p.ponto !== 'Lua' || m.luaServe) r.push(p);
  }
  return r;
}

// ---------- ano pessoal ----------
export function retornoSolar(m, ano) { return A.SearchSunLongitude(m.astros.Sol, new Date(Date.UTC(ano, +m.data.slice(5, 7) - 1, +m.data.slice(8) - 4)), 9)?.date ?? null; }
// Profecção anual: a casa anda uma por aniversário. O planeta que rege o signo dessa casa é o planeta do ano.
export function anoPessoal(m, data) {
  const idade = +data.slice(0, 4) - +m.data.slice(0, 4) - (data.slice(5) < m.data.slice(5) ? 1 : 0), casa = ((idade % 12) + 12) % 12 + 1;
  const s = m.ascSigno == null ? null : (m.ascSigno + casa - 1) % 12;
  return { idade, casa, signo: s, planeta: s == null ? null : REGENTE[s] };
}

// ---------- tom ----------
// Vênus e Júpiter favorecem, Marte e Saturno pedem cuidado, trígono e sextil fluem, quadratura e oposição apertam (Ptolomeu, Tetrabiblos I.5 e I.13).
export function tomDe(planeta, grau) {
  const flui = grau === 60 || grau === 120, tenso = grau === 90 || grau === 180;
  if (flui) return 'favor';
  if (planeta === 'Vênus' || planeta === 'Júpiter') return tenso ? 'foco' : 'favor';
  if (planeta === 'Marte' || planeta === 'Saturno') return 'cuidado';
  return tenso ? 'cuidado' : 'foco';
}

// ---------- calendário ----------
// Um ano (ou n dias) a partir de `inicio`, em dias locais de `fuso`.
export function calendario(m, inicio, n = 365, fuso = 'America/Sao_Paulo', regra = REGRA) {
  const P = pontos(m), datas = [...Array(n + 1)].map((_, i) => soma(inicio, i)), t = datas.map(d => inicioDoDia(d, fuso));
  const unicos = [...new Map(P.map(p => [p.ponto, p])).values()], anos = datas.map(d => anoPessoal(m, d).planeta);
  const dias = datas.slice(0, n).map(data => ({ data, contatos: [], areas: {} }));
  const curva = Object.fromEntries([...AREAS, 'tudo'].map(a => [a, new Array(n).fill(0)]));
  for (const pl of Object.keys(regra.peso)) {
    const L = t.map(x => longitude(pl, new Date(x))), lento = LENTOS.includes(pl);
    for (const p of unicos) for (const g of [0, 60, 90, 120, 180]) for (const alvo of g % 180 ? [mod(p.l + g), mod(p.l - g)] : [mod(p.l + g)]) {
      const D = L.map(l => dif(l, alvo));
      for (let i = 0; i < n; i++) {
        const a = D[i], b = D[i + 1], perto = Math.min(Math.abs(a), Math.abs(b));
        if (perto > (lento ? regra.orbeCurva : 2.2)) continue;
        const cruza = a * b <= 0 && Math.abs(a - b) < 5, ant = i ? Math.abs(D[i - 1]) : Infinity, seg = Math.abs(D[i + 2] ?? Infinity);
        const orbe = cruza ? 0 : perto;
        // toque: exato hoje, ou o planeta para e volta a menos de 1 grau sem chegar ao exato
        const volta = !cruza && i > 0 && i + 2 <= n && Math.abs(b) < regra.orbe && Math.abs(b) <= Math.abs(a) && Math.abs(b) < seg && D[i] * D[i + 2] > 0 && ant > Math.abs(b);
        if (lento) for (const q of P) if (q.ponto === p.ponto) { const w = (1 - Math.min(orbe, 3) / regra.orbeCurva) * regra.aspecto[g] * q.peso; curva[q.area][i] += w; }
        if (lento) curva.tudo[i] += (1 - Math.min(orbe, 3) / regra.orbeCurva) * regra.aspecto[g];
        if (orbe > regra.orbe) continue;
        const c = { planeta: pl, grau: g, aspecto: NOME[g], ponto: p.ponto, orbe, exato: cruza, toque: cruza || volta, lento, tom: tomDe(pl, g), regenteDoAno: anos[i] === pl || anos[i] === p.ponto, forca: regra.peso[pl] * regra.aspecto[g] * (anos[i] === pl || anos[i] === p.ponto ? regra.regenteDoAno : 1) };
        if (cruza) c.quando = new Date(exato(pl, alvo, t[i], t[i + 1]));
        if (c.toque || lento) dias[i].contatos.push(c);
      }
    }
  }
  for (const d of dias) for (const area of AREAS) {
    const meus = P.filter(p => p.area === area), s = { favor: 0, cuidado: 0, foco: 0 }, l = [];
    for (const c of d.contatos) { const p = meus.find(q => q.ponto === c.ponto); if (p) l.push({ ...c, casa: p.casa, signo: p.signo, porque: p.porque, valor: c.forca * p.peso * (c.toque ? 1 : regra.fundo * (1 - c.orbe)) }); }
    if (!l.some(c => c.toque)) continue; // sem toque no dia, não há marca
    for (const c of l) s[c.tom] += c.valor;
    const total = s.favor + s.cuidado + s.foco; if (total < regra.marca) continue;
    // um lado só vence se for o dobro do outro; senão o dia fica "em foco"
    const tom = s.favor > s.foco && s.favor >= 2 * s.cuidado ? 'favor' : s.cuidado > s.foco && s.cuidado >= 2 * s.favor ? 'cuidado' : 'foco';
    d.areas[area] = { tom, nivel: total >= regra.forte ? 2 : 1, total, contatos: l.sort((a, b) => (b.toque - a.toque) || b.valor - a.valor) };
  }
  // Curva: média de 7 dias, comparada só com o pico da própria pessoa no período. Mede movimento, não sorte.
  const pico = {}; for (const k in curva) { const s = curva[k].map((_, i) => { const w = curva[k].slice(Math.max(0, i - 3), i + 4); return w.reduce((a, b) => a + b, 0) / w.length; }), mx = Math.max(...s); pico[k] = mx; curva[k] = s.map(x => mx ? x / mx : 0); }
  return { inicio, fuso, certeza: m.certeza, dias, curva, pico, areasAusentes: AREAS.filter(a => !P.some(p => p.area === a)) };
}
function exato(pl, alvo, a, b) { const f = x => dif(longitude(pl, new Date(x)), alvo), s = f(a); if (!s) return a; for (let k = 0; k < 18; k++) { const c = (a + b) / 2; if (f(c) * s > 0) a = c; else b = c; } return Math.round((a + b) / 2); }

// Lua no dia: só detalhe de hora, nunca cria marca no mês.
export function luaDoDia(m, data, fuso = 'America/Sao_Paulo') {
  const a = inicioDoDia(data, fuso), b = inicioDoDia(soma(data, 1), fuso), r = [], n = 12, L = [...Array(n + 1)].map((_, i) => longitude('Lua', new Date(a + (b - a) * i / n)));
  for (let i = 0; i < n; i++) {
    const cr = v => { const x = dif(L[i], v), y = dif(L[i + 1], v); return x < 0 && y >= 0 && y - x < 5; }, q = v => new Date(exato('Lua', v, a + (b - a) * i / n, a + (b - a) * (i + 1) / n));
    for (let s = 0; s < 12; s++) if (cr(s * 30)) r.push({ tipo: 'signo', signo: s, casa: m.ascSigno == null ? null : (s - m.ascSigno + 12) % 12 + 1, quando: new Date(exata(+q(s * 30), TROCAS_LUA)) });
    for (const p of new Map(pontos(m).map(p => [p.ponto, p])).values()) for (const g of [0, 60, 90, 120, 180]) for (const v of g % 180 ? [mod(p.l + g), mod(p.l - g)] : [mod(p.l + g)]) if (cr(v)) r.push({ tipo: 'toque', ponto: p.ponto, aspecto: NOME[g], grau: g, areas: pontos(m).filter(x => x.ponto === p.ponto).map(x => x.area), quando: q(v) });
  }
  return { signo: sig(L[0]), casa: casaDe(m, L[0]), meioDia: { signo: sig(L[n / 2]), casa: casaDe(m, L[n / 2]) }, eventos: r.sort((x, y) => x.quando - y.quando) };
}

// ---------- duas pessoas ----------
// Contatos entre mapas a menos de 3 graus, só entre pontos pessoais. Sem nota e sem porcentagem.
export function sinastria(a, b) {
  const Q = m => [...['Sol', 'Lua', 'Mercúrio', 'Vênus', 'Marte'].filter(n => n !== 'Lua' || m.luaServe).map(n => [n, m.astros[n]]), ...(m.asc != null ? [['Ascendente', m.asc]] : [])], r = [];
  for (const [x, lx] of Q(a)) for (const [y, ly] of Q(b)) for (const g of [0, 60, 90, 120, 180]) { const o = Math.abs(Math.abs(dif(lx, ly)) - g); if (o < ORBE.pessoas) r.push({ a: x, b: y, aspecto: NOME[g], grau: g, orbe: o, tom: g === 0 ? 'junto' : g % 180 && g !== 90 ? 'flui' : 'aperta' }); }
  return r.sort((x, y) => x.orbe - y.orbe);
}
// Dias em comum: os dois calendários têm marca na mesma área, sem "cuidado" em nenhum.
export const diasEmComum = (ca, cb, areas = ['amor', 'conversa']) => ca.dias.flatMap((d, i) => areas.filter(k => d.areas[k] && cb.dias[i].areas[k] && d.areas[k].tom !== 'cuidado' && cb.dias[i].areas[k].tom !== 'cuidado').map(k => ({ data: d.data, area: k })));
