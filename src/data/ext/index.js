// Все расширения базы. Порядок важен только для событий одного года.
import * as ancient from './ancient.js';
import * as crusade from './crusade.js';
import * as heresy from './heresy.js';
import * as m31 from './m31.js';
import * as m36 from './m36.js';
import * as m41early from './m41early.js';
import * as m41late from './m41late.js';
import * as m42 from './m42.js';
import * as xenos from './xenos.js';
import * as orders from './orders.js';
export const EXT = { ancient, crusade, heresy, m31, m36, m41early, m41late, m42, xenos, orders };
export const join = (k) => Object.values(EXT).map((m) => m[k] || '').join('\n');
