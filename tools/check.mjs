// Проверка базы: node tools/check.mjs — битые ссылки, следствия раньше причин, счётчики.
import * as D from '../src/data/index.js';
const n = (o) => Object.keys(o).length;
console.log(`события ${n(D.E)}, миры ${n(D.P)}, лица и корабли ${n(D.C)}, силы ${n(D.F)}, войны ${n(D.W)}, области ${n(D.S)}, пути ${D.R.length}, сказания ${n(D.T)}`);
const lonely = Object.values(D.P).filter((p) => !p.events.length && !p.persons.length).map((p) => p.id); if (lonely.length) console.log('миры без событий:', lonely.join(' '));
const idle = Object.values(D.C).filter((c) => !c.events.length).map((c) => c.id); if (idle.length) console.log('лица без событий:', idle.join(' '));
for (const y of [-65000000, 0, 15000, 29798, 30014, 30014.5, 40999, 41017]) { const u = D.yearToU(y), b = D.uToYear(u); if (Math.abs(b - y) > Math.max(1, Math.abs(y) * 1e-6)) D.problems.push(`шкала ${y} → ${b}`); }
if (D.problems.length) { console.log('ОШИБКИ:\n' + D.problems.join('\n')); process.exit(1); } console.log('ошибок нет');
