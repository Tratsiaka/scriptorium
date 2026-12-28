// Разбор таблиц в связанную базу. Всё остальное в проекте читает только этот модуль.
import places from './places.js'; import factions, { legions } from './factions.js'; import e1 from './events1.js'; import e2 from './events2.js'; import e3 from './events3.js'; import e4 from './events4.js';
import wars from './wars.js'; import sectors, { segmenta, storms, rift } from './sectors.js'; import territory from './territory.js'; import persons, { vessels } from './persons.js';
import eras, { NOW, START, END } from './eras.js'; import routes from './routes.js'; import tours from './tours.js'; import { join } from './ext/index.js';

const rows = (t) => t.trim().split('\n').filter((l) => l && !l.startsWith('//')).map((l) => l.split('|').map((c) => c.trim()));
const list = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
const num = (s) => (s === '' || s == null ? null : +s);
const span = (s) => { const approx = s.startsWith('~'), [a, b] = s.replace('~', '').split('..'); return { y: +a, y2: b ? +b : +a, approx }; };
export const problems = [];
const bad = (m) => problems.push(m);

export const F = {}, P = {}, E = {}, W = {}, C = {}, S = {}, T = {}, R = [];
for (const [id, name, color, glyph, parent, from, to, seat, text] of [...rows(factions), ...rows(join('factions'))]) F[id] = { kind: 'faction', id, name, color, glyph, parent, from: num(from), to: num(to), seat, text };
for (const [id, no, name, color, side, primarch, home, , text] of rows(legions)) F[id] = { kind: 'faction', id, no, name, color, glyph: side === 'l' ? 'shield' : 'torn', parent: side === 'l' ? 'sm' : 'ch', side, primarch, seat: home, from: 29720, to: null, text, legion: true };
F.bt = { kind: 'faction', id: 'bt', name: 'Чёрные храмовники', color: '#d8d3c8', glyph: 'sword', parent: 'sm', from: 30021, to: null, seat: '', text: 'Орден Сигизмунда, который не строит крепостей, не считает бойцов и десять тысяч лет не прекращает крестовый поход.' };
for (const [id, name, latin, type, x, y, weight, prec, seg, states, text] of [...rows(places), ...rows(join('places'))]) P[id] = { kind: 'place', id, name, latin, type, x: +x, y: +y, weight: +weight, prec, seg, text, states: list(states).map((s) => { const [yr, st] = s.split(':'); return { y: +yr, st }; }), events: [], persons: [] };
for (const [id, name, from, to, loc, sides, result, text] of [...rows(wars), ...rows(join('wars'))]) { const [a, b] = sides.split(':'); W[id] = { kind: 'war', id, name, from: +from, to: num(to), loc, a: list(a), b: list(b), result, text, events: [] }; }
for (const r of [...rows(e1), ...rows(e2), ...rows(e3), ...rows(e4), ...rows(join('events'))]) {
  if (r.length !== 11) { bad('поля события ' + r[1]); continue; }
  const [year, id, loc, weight, fac, per, war, cause, name, text, src] = r;
  if (E[id]) bad('повтор события ' + id);
  const all = loc === '*'; const locs = all ? [] : loc.split(/,(?!-?\d)/).map((l) => { if (l.startsWith('@')) { const [x, y] = l.slice(1).split(':').map(Number); return { x, y }; } if (!P[l]) bad(`событие ${id}: нет места ${l}`); return { place: l, x: P[l]?.x, y: P[l]?.y }; });
  E[id] = { kind: 'event', id, ...span(year), all, locs, weight: +weight, factions: list(fac), persons: list(per), war, causes: list(cause), leads: [], name, text, src };
}
const person = (kindOf) => ([id, name, latin, fac, role, from, to, weight, track, text]) => { C[id] = { kind: 'person', vessel: kindOf === 'v', id, name, latin, factions: list(fac), role, from: num(from), to: num(to), weight: +weight, text, events: [], track: track.split(';').map((t) => { const [y, p] = t.split('@'); return { y: +y, place: p }; }).sort((a, b) => a.y - b.y) }; };
[...rows(persons), ...rows(join('persons'))].forEach(person('p')); rows(vessels).forEach(person('v'));
for (const [id, name, latin, x, y, seat, text] of rows(segmenta)) S[id] = { kind: 'segment', id, name, latin, x: +x, y: +y, seat, text };
for (const [id, name, x, y, r, from, to, seat, text] of rows(sectors)) S[id] = { kind: 'sector', id, name, x: +x, y: +y, r: +r, from: num(from), to: num(to), seat, text };
for (const [id, name, text, ev] of rows(tours)) T[id] = { kind: 'tour', id, name, text, events: list(ev) };
for (const [id, fac, from, to, name, pts] of rows(routes)) R.push({ id, faction: fac, from: +from, to: +to, name, pts: pts.split(',').map((p) => { if (p.includes(':')) { const [x, y] = p.split(':').map(Number); return [x, y]; } if (!P[p]) { bad(`путь ${id}: нет места ${p}`); return [0, 0]; } return [P[p].x, P[p].y]; }) });

// Обратные связи
for (const e of Object.values(E)) {
  for (const f of e.factions) if (!F[f]) bad(`событие ${e.id}: нет силы ${f}`);
  e.persons = e.persons.filter((p) => { if (!C[p]) { bad(`событие ${e.id}: нет лица ${p}`); return false; } C[p].events.push(e.id); return true; });
  for (const l of e.locs) if (l.place && P[l.place]) P[l.place].events.push(e.id);
  if (e.war) { if (W[e.war]) W[e.war].events.push(e.id); else bad(`событие ${e.id}: нет войны ${e.war}`); }
  e.causes = e.causes.filter((c) => { if (!E[c]) { bad(`событие ${e.id}: нет причины ${c}`); return false; } if (E[c].y > e.y2) bad(`событие ${e.id}: причина ${c} позже следствия`); E[c].leads.push(e.id); return true; });
}
for (const c of Object.values(C)) { for (const t of c.track) if (t.place && !P[t.place]) bad(`лицо ${c.id}: нет места ${t.place}`); for (const f of c.factions) if (!F[f]) bad(`лицо ${c.id}: нет силы ${f}`); for (const t of c.track) if (t.place && P[t.place] && !P[t.place].persons.includes(c.id)) P[t.place].persons.push(c.id); }
for (const w of Object.values(W)) { if (!P[w.loc]) bad(`война ${w.id}: нет места ${w.loc}`); for (const f of [...w.a, ...w.b]) if (!F[f]) bad(`война ${w.id}: нет силы ${f}`);  }
for (const f of Object.values(F)) { if (f.seat && !P[f.seat]) bad(`сила ${f.id}: нет места ${f.seat}`); if (f.primarch && !C[f.primarch]) bad(`легион ${f.id}: нет примарха ${f.primarch}`); }
for (const s of Object.values(S)) if (!P[s.seat]) bad(`область ${s.id}: нет места ${s.seat}`);
for (const t of Object.values(T)) t.events = t.events.filter((x) => { if (!E[x]) bad(`сказание ${t.id}: нет события ${x}`); return !!E[x]; });
for (const z of territory) if (!F[z[0]]) bad('владение: нет силы ' + z[0]);

// Внутри одного года события идут по порядку записи: t — точка на ленте, y — год для подписи
const sameYear = {}; for (const e of Object.values(E)) (sameYear[e.y] ||= []).push(e);
for (const l of Object.values(sameYear)) l.forEach((e, i) => { e.t = e.y > 29000 ? e.y + (i / l.length) * .95 : e.y; });
export const events = Object.values(E).sort((a, b) => a.t - b.t);
rift.from = E['great-rift'].t; const tie = (p, i, e) => { P[p].states[i].y = E[e].t; };
tie('cadia', 0, 'cadia-falls'); tie('bieltan', 1, 'ynnead'); tie('caliban', 0, 'caliban-breaks'); tie('sortiarius', 1, 'prospero-returns'); tie('midgardia', 0, 'fenris-siege'); tie('altansar', 2, 'great-rift');
for (const w of Object.values(W)) w.events.sort((a, b) => E[a].t - E[b].t);
for (const o of [...Object.values(P), ...Object.values(C)]) o.events.sort((a, b) => E[a].t - E[b].t);
export { eras, NOW, START, END, storms, rift, territory };
export const byKind = { event: E, place: P, person: C, faction: F, war: W, sector: S, segment: S, tour: T };
export const get = (ref) => { const [k, id] = ref.split(':'); return byKind[k]?.[id]; };

// Состояние мира, место лица, текущие войны
export const placeState = (p, y) => { let st = null; for (const s of p.states) if (y >= s.y) st = s.st; if (p.states[0] && ['built'].includes(p.states[0].st) && y < p.states[0].y) st = 'unborn'; return st; };
export const whereIs = (c, y) => { if (c.from != null && y < c.from) return null; if (c.to != null && y > c.to + 1) return null; let at = null; for (const t of c.track) if (y >= t.y) at = t; return at && at.place ? { place: at.place, since: at.y } : null; };
export const activeWars = (y) => Object.values(W).filter((w) => y >= w.from && y <= (w.to ?? END) + (w.to === w.from ? 1 : 0));

// Шкала времени: год ↔ доля 0..1. Внутри древних эпох счёт идёт линейно, поэтому «шаг» ленты везде читаемый.
let acc = 0; const total = eras.reduce((s, e) => s + e[4], 0);
export const scale = eras.map(([id, name, a, b, w, text]) => { const o = { id, name, a, b, u0: acc / total, u1: (acc + w) / total, text }; acc += w; return o; });
export const yearToU = (y) => { const s = scale.find((q) => y < q.b) || scale[scale.length - 1]; return s.u0 + Math.max(0, Math.min(1, (y - s.a) / (s.b - s.a))) * (s.u1 - s.u0); };
export const uToYear = (u) => { const s = scale.find((q) => u < q.u1) || scale[scale.length - 1]; return s.a + Math.max(0, Math.min(1, (u - s.u0) / (s.u1 - s.u0))) * (s.b - s.a); };
export const eraAt = (y) => scale.find((q) => y < q.b) || scale[scale.length - 1];

// Запись дат
const sp = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
export const imperial = (y) => { const m = Math.floor(y / 1000) + 1, r = Math.floor(y) % 1000; return `${String(r).padStart(3, '0')}.M${m}`; };
export const fmtYear = (y) => { if (y < -100000) return `${(Math.abs(y) / 1e6).toFixed(Math.abs(y) > 1e7 ? 0 : 1).replace('.', ',')} млн лет до н. э.`; if (y < 0) return `${sp(-y)} год до н. э.`; if (y < 15000) return `${sp(y)} год`; return imperial(y); };
export const fmtSpan = (e) => { const a = (e.approx ? 'ок. ' : '') + fmtYear(e.y); return e.y2 > e.y ? `${a} — ${fmtYear(e.y2)}` : a; };
