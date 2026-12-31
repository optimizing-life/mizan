// All data lives in this browser. Nothing here talks to a network.
const KEY = 'mizan.v1';
export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const PRAYER_NAMES = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
export const STATUS = { jamaah: 'In congregation', ontime: 'On time', late: 'Late', qada: 'Made up', missed: 'Missed', excused: 'Not due' };
// Older logs stored a short code for the study subject.
export const AREAS = { '': 'General', job: 'Jobs', research: 'Research' }; // which list a task belongs to
export const MCAT = ['Bio/Biochem', 'Chem/Phys', 'Psych/Soc', 'CARS'];
const OLD_SUBJECTS = { cp: 'Chem/Phys', cars: 'Reading', bb: 'Bio/Biochem', ps: 'Psych/Soc', other: 'Other' };

export const TOPICS = { review: 'Need to review', hard: 'Struggling with', good: 'Doing well in' };

export const pad = n => String(n).padStart(2, '0');
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dateOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const shift = (k, n) => { const d = dateOf(k); d.setDate(d.getDate() + n); return keyOf(d); };
export const today = () => keyOf(new Date());
export const range = (end, n) => Array.from({ length: n }, (_, i) => shift(end, i - n + 1));
export const mins = t => { if (!/^\d\d:\d\d$/.test(t || '')) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const fmtDate = (k, o = { month: 'short', day: 'numeric' }) => dateOf(k).toLocaleDateString(undefined, o);
export const clock = m => new Date(2000, 0, 1, 0, Math.round(m)).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

const blank = () => ({
  v: 1, settings: { sleepGoal: 7.5, studyGoal: 4, method: 'NorthAmerica', madhab: 'Shafi', lat: null, lon: null, theme: '', proteinGoal: 100, waterGoal: 2000, waterIn: 'oz', workoutGoal: 30, prayerPoints: true, currency: '$' },
  stack: [], days: {}, habits: [], weekly: [], todos: [], goals: [], topics: [], wishes: [], queue: [], avoid: [], rewards: [], weeks: {}, removed: [], lastBackup: null,
});

export let db, sample = false, stored = '', trouble = null; // stored is the exact text last read or written; trouble is set when a log can't be read in full
let known = new Set();
// Everything that should stay until it is removed on the site. Each item gets a short code, so removals can be told apart from losses.
export const LISTS = { habits: 'daily habits', weekly: 'weekly habits', avoid: 'things to avoid', stack: 'supplements', goals: 'goals', todos: 'tasks', topics: 'study topics', wishes: 'wants and needs', queue: 'things to look into', rewards: 'rewards' };
const code = (l, x) => { let n = 5381; for (const c of `${l}:${x.id || x.text || x.name}`) n = (n * 33 ^ c.codePointAt(0)) >>> 0; return n.toString(36); };
const codes = o => new Set(Object.keys(LISTS).flatMap(l => o[l].map(x => code(l, x))));
const TEXT = ['win', 'hard', 'fear', 'aim', 'next', 'note', 'made', 'learned', 'apply', 'ask'], size = o => { const len = x => Array.isArray(x) ? x.length : 0, days = Object.values(o.days || {}).filter(Boolean); return [days.length, Object.keys(LISTS).reduce((a, l) => a + len(o[l]), 0), days.reduce((a, d) => a + ['study', 'reads', 'doses', 'workouts', 'habits', 'weekly', 'spent'].reduce((n, l) => n + len(d[l]), 0), 0), days.reduce((a, d) => a + TEXT.reduce((n, l) => n + (typeof d[l] === 'string' ? d[l].length : 0), 0), 0)]; };
export function load() {
  let raw = null; trouble = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked: stay in sample mode */ }
  if (raw) { try { const o = JSON.parse(raw), was = size(o); db = clean(o); sample = false; stored = raw; known = codes(db); if (size(db).some((n, i) => n < was[i])) trouble = { kind: 'part', raw }; return; } catch (e) { console.error('Stored log could not be read', e); trouble = { kind: 'unreadable', raw }; try { localStorage.setItem(KEY + '.unreadable', raw); } catch {} } }
  db = makeSample(); sample = true; stored = '';
}
export function save() {
  if (sample) return true;
  const now = codes(db); for (const x of known) if (!now.has(x) && !db.removed.includes(x)) db.removed.push(x); db.removed = db.removed.filter(x => !now.has(x)).slice(-1000); known = now;
  try { const text = JSON.stringify(db), was = localStorage.getItem(KEY); if (was && stored && was !== stored) hooks.clash?.(was); localStorage.setItem(KEY, text); stored = text; hooks.saved?.(); return true; } catch { return false; }
}
// Has another tab saved since this one last read the log?
export const behind = () => { try { const r = localStorage.getItem(KEY); return !!r && r !== stored; } catch { return false; } };
// Reads the log back from storage and checks that it opens and holds everything on screen.
export function verify() { try { const raw = localStorage.getItem(KEY); return raw === JSON.stringify(db) && String(size(clean(JSON.parse(raw)))) === String(size(db)); } catch { return false; } }
export const parse = raw => clean(JSON.parse(raw));
// What an earlier copy holds that this log doesn't, leaving out anything removed on the site.
export function lost(copy) { return { days: Object.keys(copy.days).filter(k => !db.days[k]).sort(), items: Object.keys(LISTS).flatMap(l => copy[l].filter(x => !known.has(code(l, x)) && !db.removed.includes(code(l, x))).map(x => [l, x])) }; }
export function putBack({ days, items }, copy) { db.days = Object.fromEntries(Object.entries({ ...db.days, ...Object.fromEntries(days.map(k => [k, copy.days[k]])) }).sort((a, b) => a[0] < b[0] ? -1 : 1)); for (const [l, x] of items) db[l].push(x); return save(); }
export function forget({ items }) { db.removed.push(...items.map(([l, x]) => code(l, x))); return save(); }
export function start() { const theme = db.settings.theme; db = blank(); db.settings.theme = theme; sample = false; known = new Set(); navigator.storage?.persist?.(); return save(); }
export function erase() { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.unreadable'); localStorage.removeItem('mizan.read'); load(); }
export function restore(obj) { const next = clean(obj), old = [db, sample, known, trouble]; db = next; sample = false; known = codes(db); trouble = null; stored = ''; if (!save()) { [db, sample, known, trouble] = old; throw Error('This browser would not store the backup.'); } }

// Backups are files, so check every field's shape before trusting one.
function clean(o) {
  if (!o || o.v !== 1 || typeof o.days !== 'object') throw Error('This file is not a Mizan backup.');
  const b = blank(), str = (x, n = 200) => typeof x === 'string' ? x.slice(0, n) : '', num = x => x === '' || x == null || !Number.isFinite(+x) ? null : +x;
  const time = x => mins(x) == null ? '' : x, isDate = x => /^\d{4}-\d\d-\d\d$/.test(x);
  const s = o.settings || {};
  b.settings = { sleepGoal: num(s.sleepGoal) || 7.5, studyGoal: num(s.studyGoal) || 4, method: str(s.method, 40) || 'NorthAmerica', madhab: s.madhab === 'Hanafi' ? 'Hanafi' : 'Shafi', lat: num(s.lat), lon: num(s.lon), theme: ['light', 'dark'].includes(s.theme) ? s.theme : '', proteinGoal: num(s.proteinGoal) || 100, waterGoal: num(s.waterGoal) || 2000, waterIn: s.waterIn === 'ml' ? 'ml' : 'oz', workoutGoal: num(s.workoutGoal) || 30, prayerPoints: s.prayerPoints !== false, currency: str(s.currency, 4).trim() || '$' };
  const arr = x => Array.isArray(x) ? x : [];
  b.stack = arr(o.stack).map(x => ({ id: str(x.id, 80), name: str(x.name), parent: str(x.parent, 80), kind: ['d', 'p'].includes(x.kind) ? x.kind : 's', dose: num(x.dose), unit: str(x.unit, 12), time: time(x.time), every: [0, 2, 3, 7, 14].includes(x.every) ? x.every : 1, cycle: x.cycle && isDate(x.cycle.start) && num(x.cycle.on) >= 1 ? { start: x.cycle.start, on: Math.min(730, Math.round(num(x.cycle.on))), off: Math.max(0, Math.min(730, Math.round(num(x.cycle.off) || 0))) } : null })).filter(x => /^[\w-]+$/.test(x.id));
  b.habits = arr(o.habits).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name, 80) }));
  b.weekly = arr(o.weekly).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name, 80), times: Math.max(1, Math.min(7, Math.round(num(x.times) || 1))) }));
  b.avoid = arr(o.avoid).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name, 80) }));
  b.todos = arr(o.todos).filter(x => isDate(x.from) && str(x.text).trim()).map(x => ({ text: str(x.text), from: x.from, gone: isDate(x.gone) ? x.gone : '', due: isDate(x.due) ? x.due : '', at: time(x.at), area: Object.hasOwn(AREAS, x.area) ? x.area : '', off: isDate(x.off) ? x.off : '', p: Object.fromEntries(Object.entries(x.p || {}).filter(([k, v]) => isDate(k) && num(v) != null).map(([k, v]) => [k, Math.max(0, Math.min(100, num(v)))])) }));
  b.goals = arr(o.goals).filter(x => str(x.text).trim()).map(x => ({ text: str(x.text), by: isDate(x.by) ? x.by : '', at: time(x.at), pct: Math.max(0, Math.min(100, num(x.pct) || 0)), done: isDate(x.done) ? x.done : '' }));
  b.queue = arr(o.queue).filter(x => str(x.text).trim()).map(x => ({ text: str(x.text), kind: kindOf(x.kind) }));
  b.wishes = arr(o.wishes).filter(x => str(x.text).trim() && Object.hasOwn(WISHES, x.kind)).map(x => ({ text: str(x.text, 120), kind: x.kind, cost: num(x.cost) > 0 ? num(x.cost) : null, got: /^\d{4}-\d\d-\d\d$/.test(x.got) ? x.got : '', ...(x.paid ? { paid: true } : {}) }));
  b.topics = arr(o.topics).filter(x => str(x.text).trim() && Object.hasOwn(TOPICS, x.state)).map(x => ({ text: str(x.text, 120), state: x.state }));
  b.rewards = arr(o.rewards).filter(x => num(x.level) > 0).map(x => ({ level: num(x.level), text: str(x.text), claimed: !!x.claimed }));
  for (const [k, w] of Object.entries(o.weeks || {})) if (isDate(k) && w) b.weeks[k] = { id: str(w.id, 20), won: !!w.won };
  for (const x of ['exams', 'sets']) if (arr(o[x]).length) b[x] = o[x]; // no longer shown, but kept so an older log loses nothing
  for (const [k, d] of Object.entries(o.days)) {
    if (!isDate(k) || !d) continue;
    b.days[k] = {
      bed: time(d.bed), wake: time(d.wake), quality: num(d.quality), energy: num(d.energy), focus: num(d.focus), mood: num(d.mood), rt: num(d.rt), quran: num(d.quran), caffeine: num(d.caffeine), lastCaf: time(d.lastCaf), fasting: !!d.fasting, note: str(d.note, 20000), made: str(d.made, 5000), learned: str(d.learned, 5000), apply: str(d.apply, 5000), ask: str(d.ask, 5000), win: str(d.win, 2000), hard: str(d.hard, 2000), fear: str(d.fear, 2000), aim: str(d.aim, 2000), next: str(d.next, 2000), protein: num(d.protein), water: num(d.water), steps: num(d.steps), sauna: num(d.sauna), light: num(d.light), rest: !!d.rest, score: num(d.score),
      workouts: arr(d.workouts).map(x => ({ type: str(x.type, 40), min: num(x.min) || 0, effort: num(x.effort) })), habits: arr(d.habits).filter(x => typeof x === 'string'),
      weekly: arr(d.weekly).filter(x => typeof x === 'string'),
      spent: arr(d.spent).filter(x => num(x.amount) > 0).map(x => ({ amount: num(x.amount), what: str(x.what, 80) })),
      avoid: Object.fromEntries(Object.entries(d.avoid || {}).filter(([id, v]) => /^[\w-]+$/.test(id) && ['yes', 'no'].includes(v))),
      asked: Object.fromEntries(Object.entries(d.asked || {}).filter(([id, v]) => /^[\w-]+$/.test(id) && ['yes', 'no'].includes(v))), // did you do this today?
      prayers: Object.fromEntries(PRAYERS.filter(p => STATUS[d.prayers?.[p]]).map(p => [p, d.prayers[p]])),
      reads: arr(d.reads).map(x => ({ kind: kindOf(x.kind), title: str(x.title), min: num(x.min) || 0, notes: str(x.notes, 20000), done: !!x.done })),
      study: arr(d.study).map(x => ({ start: time(x.start), min: num(x.min) || 0, subject: Object.hasOwn(OLD_SUBJECTS, x.subject) ? OLD_SUBJECTS[x.subject] : str(x.subject, 60), area: ['mcat', 'school'].includes(x.area) ? x.area : MCAT.includes(x.subject) || ['cp', 'cars', 'bb', 'ps'].includes(x.subject) ? 'mcat' : 'school' })), // sessions from before the split are sorted by subject
      doses: arr(d.doses).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name), dose: num(x.dose), unit: str(x.unit, 12), time: time(x.time) })),
    };
  }
  b.removed = arr(o.removed).filter(x => /^[a-z0-9]{1,8}$/.test(x)).slice(-1000);
  b.lastBackup = str(o.lastBackup, 40) || null;
  return b;
}

export const wrote = d => !!(d.win || d.hard || d.fear || d.next || d.aim || d.note);
export const emptyDay = () => ({ prayers: {}, study: [], reads: [], doses: [], workouts: [], habits: [], weekly: [], spent: [], avoid: {}, asked: {} });
export const day = k => db.days[k] || emptyDay();
export function edit(k, fn) { const d = db.days[k] ||= emptyDay(); fn(d); d.score = hooks.score?.(d, k) ?? null; return save(); }
export const hooks = {};
// Amounts are stored in ml. The setting used to be waterUnit, with ml as the default; the new name moves older logs to ounces.
export const vol = ml => db.settings.waterIn === 'oz' ? Math.round(ml / 29.5735) : Math.round(ml);

// To-do list. A task keeps its percentage for each day it was worked on, so anything under 100 simply
// turns up again the next day where it was left, and past days still show how far it had got by then.
export const pctAt = (t, k) => { let b = ''; for (const d in t.p) if (d <= k && d > b) b = d; return b ? t.p[b] : 0; };
export const KINDS = { article: 'Scientific article', novel: 'Novel', book: 'Non-fiction book', research: 'Research', listen: 'Podcast or talk', course: 'Video or course', other: 'Something else' };
const kindOf = x => Object.hasOwn(KINDS, x) ? x : 'other';
export const WISHES = { need: 'Needs', want: 'Wants' };
export const UNITS = ['mg', 'g', 'mcg', 'IU', 'ml', 'caps', 'CFU'];
export const todosOn = k => db.todos.filter(t => t.from <= k && !(t.gone && k >= t.gone) && !(t.off && t.off <= k && k < t.due) && pctAt(t, shift(k, -1)) < 100);
// A task dated ahead waits off the list from the day it was dated (off) until the day it is due.
export function setDue(t, k, due) {
  if (due > k) { if (!(t.off && t.due > k)) t.off = k; t.due = due; }
  else { t.due = due || (t.off && t.off < k && t.due > k ? k : ''); if (t.off >= k || !t.due) t.off = ''; }
}
export const comingUp = k => db.todos.filter(t => !t.gone && t.off && t.due > k && pctAt(t, k) < 100).sort((a, b) => (a.due + (a.at || '99')) < (b.due + (b.at || '99')) ? -1 : 1);
export const atTime = t => { const m = mins(t); return m == null ? '' : new Date(2000, 0, 1, 0, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
export const todoPct = k => { const v = todosOn(k); return v.length ? v.reduce((a, t) => a + pctAt(t, k), 0) / v.length : null; };
export function setTodo(t, k, v) { t.p[k] = v; if (v >= 100) for (const d in t.p) if (d > k) delete t.p[d]; } // finished on a past day means finished since
export function dropTodo(t, k) { if (t.from >= k) db.todos.splice(db.todos.indexOf(t), 1); else t.gone = k; } // earlier days keep it

// Where a supplement is in its cycle on day k. With no weeks off, the cycle simply ends and asks for a review.
export function cycleOn(x, k) {
  const c = x.cycle; if (!c) return null; const n = Math.round((dateOf(k) - dateOf(c.start)) / 864e5), len = c.on + c.off, at = c.off ? n % len : n;
  if (n < 0) return { state: 'before', left: -n }; if (at < c.on) return { state: 'on', day: at + 1, of: c.on, left: c.on - at };
  return c.off ? { state: 'off', day: at - c.on + 1, of: c.off, left: len - at } : { state: 'done', day: n - c.on + 1 };
}
export function takenFor(x, k) {
  let first = null; for (let q = k, gap = 0; gap < 15; q = shift(q, -1)) { if (db.days[q]?.doses?.some(d => d.id === x.id)) { first = q; gap = 0; } else gap++; }
  return first ? Math.round((dateOf(k) - dateOf(first)) / 864e5) + 1 : 0;
}
// Is it meant to be taken on day k? Anything taken that day counts, whatever the plan says.
export function due(x, k) {
  if (!k || day(k).doses.some(d => d.id === x.id)) return true; const c = cycleOn(x, k), every = x.every ?? 1;
  if ((c && c.state !== 'on') || !every) return false; for (let i = 1; i < every; i++) if (day(shift(k, -i)).doses.some(d => d.id === x.id)) return false; return true;
}

export const spent = d => d.spent.length ? d.spent.reduce((a, x) => a + x.amount, 0) : null;
export const spentMonth = k => Object.entries(db.days).reduce((a, [q, d]) => a + (q <= k && q.slice(0, 7) === k.slice(0, 7) ? spent(d) || 0 : 0), 0);
export const money = v => db.settings.currency + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// Days in a row marked avoided, ending on day k. A day not marked yet doesn't break the run until it's over.
export function clearRun(id, k) { let n = 0; if (!day(k).avoid[id]) k = shift(k, -1); while (day(k).avoid[id] === 'yes') { n++; k = shift(k, -1); } return n; }

// Derived numbers. Null means "not logged", which is never treated as zero.
export function sleepHours(d) {
  const b = mins(d.bed), w = mins(d.wake); if (b == null || w == null) return null;
  const t = (w - b + 1440) % 1440; return t > 0 ? t / 60 : null;
}
export const bedMinute = d => { const b = mins(d.bed), w = mins(d.wake); return b == null ? null : (w == null ? b > 720 : b >= w) ? b - 1440 : b; }; // negative = before midnight
export const areaHours = (d, a) => { const v = d.study.filter(x => x.area === a); return v.length ? v.reduce((n, x) => n + x.min, 0) / 60 : null; };
export const studyHours = d => d.study.length ? d.study.reduce((a, s) => a + s.min, 0) / 60 : null;
export function prayerPct(d) {
  const v = Object.values(d.prayers).filter(s => s !== 'excused');
  return v.length ? 100 * v.filter(s => s === 'ontime' || s === 'jamaah').length / v.length : null;
}
export const mean = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
export const sd = a => { const v = a.filter(x => x != null); if (v.length < 2) return null; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); };

// Made-up data so a first visit shows what the charts do.
function makeSample() {
  const b = blank(); let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = () => (r() + r() + r() - 1.5) / 0.75;
  const end = today(), days = range(end, 60), hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  b.settings.lat = 39; b.settings.lon = Math.max(-179, Math.min(179, -new Date().getTimezoneOffset() / 4));
  b.stack = [
    { id: 'C0010286', name: 'Creatine', parent: '', kind: 's', dose: 5, unit: 'g', time: '08:30' }, { id: 'C0376520', name: 'Iron', parent: '', kind: 's', dose: 27, unit: 'mg', time: '08:30' },
    { id: 'C2346521', name: 'Zinc', parent: '', kind: 's', dose: 25, unit: 'mg', time: '09:00' }, { id: 'C0076380', name: 'L-Theanine', parent: '', kind: 's', dose: 200, unit: 'mg', time: '09:00' },
    { id: 'C1509560', name: 'Magnesium Glycinate', parent: 'C0024467', kind: 's', dose: 300, unit: 'mg', time: '21:30' }];
  b.habits = [{ id: 'h-1', name: 'Morning walk' }, { id: 'h-2', name: 'No phone in bed' }]; b.rewards = [{ level: 8, text: 'New running shoes', claimed: true }, { level: 12, text: 'Weekend trip', claimed: false }];
  b.weekly = [{ id: 'w-1', name: 'Call my parents', times: 2 }, { id: 'w-2', name: 'Clean my room', times: 1 }];
  b.avoid = [{ id: 'a-1', name: 'Scrolling after 10 pm' }, { id: 'a-2', name: 'Energy drinks' }];
  b.todos = [{ text: 'Send the lab application', from: shift(end, -2), gone: '', p: { [shift(end, -2)]: 20, [shift(end, -1)]: 60 } }, { text: 'Book a dentist visit', from: shift(end, -1), gone: '', p: { [end]: 100 } }, { text: 'Outline the biology essay', from: end, gone: '', due: end, at: '18:00', p: { [end]: 25 } }, { text: 'Pick up my package', from: end, gone: '', due: shift(end, 2), at: '15:30', off: end, p: {} }, { text: 'Send my timesheet', from: end, gone: '', area: 'job', due: end, at: '17:00', p: {} }, { text: 'Read two papers for lab meeting', from: end, gone: '', area: 'research', p: { [end]: 50 } }];
  b.goals = [{ text: 'Run a 10K', by: shift(end, 75), at: '08:00', pct: 40, done: '' }, { text: 'Read 12 books this year', by: '', pct: 65, done: '' }, { text: 'Cook at home four nights a week', by: '', pct: 100, done: shift(end, -12) }];
  b.queue = [{ text: 'How naps affect memory', kind: 'research' }, { text: 'The Alchemist', kind: 'novel' }];
  b.wishes = [{ text: 'Winter shoes', kind: 'need', cost: 80, got: '' }, { text: 'Biology textbook', kind: 'need', cost: 45, got: '' }, { text: 'Noise-cancelling headphones', kind: 'want', cost: 199, got: '' }];
  b.topics = [{ text: 'Enzyme kinetics', state: 'review' }, { text: 'Acids and bases', state: 'hard' }, { text: 'Cell signalling', state: 'good' }];
  let prev = 7.3;
  days.forEach((k, i) => {
    if (i === 23 || i === 41) return;
    const late = i > 52 ? 42 : 0, bed = -45 + late + n() * 34, dur = 452 - late * 1.1 + n() * 30, awake = Math.round(8 + r() * 18), hrs = (dur - awake) / 60, wknd = [0, 6].includes(dateOf(k).getDay());
    const cl = x => Math.max(1, Math.min(5, Math.round(x)));
    const d = { ...emptyDay(), bed: hm(bed), wake: hm(bed + dur - awake), quality: cl(hrs * 1.3 - 5.9 + n() * .5), energy: cl(hrs * 1.2 - 5.2 + n() * .6), focus: cl(hrs - 3.8 + n() * .7), mood: cl(3.7 + n() * .7), rt: Math.round(268 + (7.2 - hrs) * 19 - i * .25 + n() * 9), quran: Math.round(1 + r() * 4), caffeine: Math.round((100 + r() * 160) / 10) * 10, lastCaf: hm(780 + r() * 190), fasting: false, note: '' };
    const lateP = i > 52 ? .24 : .1; PRAYERS.forEach(p => { if (k === end && (p === 'maghrib' || p === 'isha')) return; const x = r(), h = p === 'fajr' ? lateP * 1.9 : lateP; d.prayers[p] = x < h * .45 ? 'missed' : x < h * .75 ? 'qada' : x < h * 1.2 ? 'late' : x > .86 ? 'jamaah' : 'ontime'; });
    const subs = ['Biology', 'Chemistry', 'Reading']; let t = 570 + r() * 50;
    for (let j = 0, m = wknd ? 2 : 3; j < m; j++) { const min = Math.round((50 + r() * 60 + i * .35) / 5) * 5; d.study.push({ start: hm(t), min, subject: j ? subs[(i + j) % 3] : MCAT[i % 4], area: j ? 'school' : 'mcat' }); t += min + 60 + r() * 100; }
    b.stack.forEach(s => { if (r() < .88) d.doses.push({ id: s.id, name: s.name, dose: s.dose, unit: s.unit, time: hm(mins(s.time) + n() * 25) }); });
    const w = 11 * Math.sin(i), go = [1, 3, 5, 6].includes(dateOf(k).getDay()); d.protein = Math.round(96 + n() * 22 + i * .15); d.water = Math.round((1900 + n() * 480 - late * 6) / 50) * 50; d.steps = Math.round(7600 + n() * 2300 + w * 40); d.rest = !go && r() < .5; if (go && r() < .88) d.workouts.push({ type: ['Strength', 'Running', 'Strength', 'Sports'][i % 4], min: 30 + Math.round(r() * 6) * 5, effort: cl(3.3 + n()) }); b.habits.forEach(x => { if (r() < .7) d.habits.push(x.id); }); if (r() < .75) d.win = 'Sample win: finished my reading before lunch.';
    // Set without r(), so the rest of the sample stays the same.
    if (i % 3 === 0) d.weekly.push('w-1'); if (i % 7 === 5) d.weekly.push('w-2');
    if (i % 5) d.light = 10 + (i * 7) % 8 * 5;
    if (i % 4 === 3) d.sauna = 15 + (i % 3) * 5;
    d.avoid = { 'a-1': i % 9 === 4 ? 'no' : 'yes', 'a-2': i % 13 === 5 ? 'no' : 'yes' }; if (i % 3 !== 1) d.spent.push({ amount: 6 + (i * 7) % 11 + .5, what: 'Lunch' }); if (i % 7 === 2) d.spent.push({ amount: 38 + (i * 5) % 23, what: 'Groceries' }); if (i === 59) d.spent = [{ amount: 4.75, what: 'Coffee' }, { amount: 12.5, what: 'Lunch' }];
    if (i === 59 || i === 57) d.reads = [{ kind: 'novel', title: 'The Old Man and the Sea', min: 25 + (59 - i) * 5, notes: i === 57 ? '• He keeps going without any sign it will work\n• Pride costs him, but it also carries him' : '', done: false }];
    if (i === 54) d.reads = [{ kind: 'article', title: 'Sample article on sleep and memory', min: 40, notes: '1. Sleep after studying helped recall\n2. Small sample, so be careful with it', done: true }];
    if (i === 58 || i === 52) { d.made = i === 58 ? 'Finished the lab application draft.' : 'Cleared my inbox.'; d.learned = i === 58 ? 'Testing myself beats rereading.' : 'I focus best before noon.'; d.apply = i === 58 ? 'Make ten questions after each chapter.' : 'Put the hardest subject first.'; }
    if (i > 49 && i < 59) { d.win ||= 'Sample win: kept my morning walk.'; d.hard = ['Lost an hour to my phone after lunch.', 'Too tired to focus in the evening.', 'Skipped the gym because of rain.'][i % 3]; d.next = ['Leave the phone in another room.', 'Be in bed by 11.', 'Do the hardest task first.'][i % 3]; d.fear = ['Falling behind on my reading.', 'Speaking up in the meeting.', 'Not hearing back about the lab.'][i % 3]; d.aim = ['Finish the lab application.', 'Three runs this week.', 'Call home more often.'][i % 3]; }
    b.days[k] = d; prev = hrs;
  });
  b.days[days[57]].note = 'Sample note: studied late again and it showed at Fajr. Moving the last block to before Maghrib.';
  return b;
}
