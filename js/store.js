// All data lives in this browser. Nothing here talks to a network.
const KEY = 'mizan.v1';
export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const PRAYER_NAMES = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
export const STATUS = { jamaah: 'In congregation', ontime: 'On time', late: 'Late', qada: 'Made up', missed: 'Missed', excused: 'Not due' };
export const SUBJECTS = { cp: 'Chem/Phys', cars: 'CARS', bb: 'Bio/Biochem', ps: 'Psych/Soc', other: 'Not MCAT' };
export const SECTIONS = ['cp', 'cars', 'bb', 'ps'];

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
  v: 1, settings: { sleepGoal: 7.5, studyGoal: 4, method: 'NorthAmerica', madhab: 'Shafi', lat: null, lon: null, examDate: '', target: 510, theme: '', proteinGoal: 100, waterGoal: 2000, waterUnit: 'ml', workoutGoal: 30, prayerPoints: true },
  stack: [], days: {}, exams: [], sets: [], habits: [], rewards: [], weeks: {}, lastBackup: null,
});

export let db, sample = false;
export function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { /* storage blocked: stay in sample mode */ }
  if (raw) { try { db = clean(JSON.parse(raw)); sample = false; return; } catch (e) { console.error('Stored log could not be read', e); try { localStorage.setItem(KEY + '.unreadable', raw); } catch {} } }
  db = makeSample(); sample = true;
}
export function save() {
  if (sample) return true;
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; }
}
export function start() { const theme = db.settings.theme; db = blank(); db.settings.theme = theme; sample = false; navigator.storage?.persist?.(); return save(); }
export function erase() { localStorage.removeItem(KEY); load(); }
export function restore(obj) { const next = clean(obj), old = [db, sample]; db = next; sample = false; if (!save()) { [db, sample] = old; throw Error('This browser would not store the backup.'); } }

// Backups are files, so check every field's shape before trusting one.
function clean(o) {
  if (!o || o.v !== 1 || typeof o.days !== 'object') throw Error('This file is not a Mizan backup.');
  const b = blank(), str = (x, n = 200) => typeof x === 'string' ? x.slice(0, n) : '', num = x => x === '' || x == null || !Number.isFinite(+x) ? null : +x;
  const time = x => mins(x) == null ? '' : x, isDate = x => /^\d{4}-\d\d-\d\d$/.test(x);
  const s = o.settings || {};
  b.settings = { sleepGoal: num(s.sleepGoal) || 7.5, studyGoal: num(s.studyGoal) || 4, method: str(s.method, 40) || 'NorthAmerica', madhab: s.madhab === 'Hanafi' ? 'Hanafi' : 'Shafi', lat: num(s.lat), lon: num(s.lon), examDate: isDate(s.examDate) ? s.examDate : '', target: num(s.target) || 510, theme: ['light', 'dark'].includes(s.theme) ? s.theme : '', proteinGoal: num(s.proteinGoal) || 100, waterGoal: num(s.waterGoal) || 2000, waterUnit: s.waterUnit === 'oz' ? 'oz' : 'ml', workoutGoal: num(s.workoutGoal) || 30, prayerPoints: s.prayerPoints !== false };
  const arr = x => Array.isArray(x) ? x : [];
  b.stack = arr(o.stack).map(x => ({ id: str(x.id, 80), name: str(x.name), parent: str(x.parent, 80), kind: x.kind === 'd' ? 'd' : 's', dose: num(x.dose), unit: str(x.unit, 12), time: time(x.time) })).filter(x => /^[\w-]+$/.test(x.id));
  b.habits = arr(o.habits).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name, 80) }));
  b.rewards = arr(o.rewards).filter(x => num(x.level) > 0).map(x => ({ level: num(x.level), text: str(x.text), claimed: !!x.claimed }));
  for (const [k, w] of Object.entries(o.weeks || {})) if (isDate(k) && w) b.weeks[k] = { id: str(w.id, 20), won: !!w.won };
  b.exams = arr(o.exams).filter(x => isDate(x.date)).map(x => ({ date: x.date, name: str(x.name), ...Object.fromEntries(SECTIONS.map(k => [k, Math.min(132, Math.max(118, num(x[k]) ?? 118))])) }));
  b.sets = arr(o.sets).filter(x => isDate(x.date) && SECTIONS.includes(x.section) && num(x.done) > 0).map(x => ({ date: x.date, section: x.section, done: num(x.done), correct: Math.min(num(x.correct) || 0, num(x.done)) }));
  for (const [k, d] of Object.entries(o.days)) {
    if (!isDate(k) || !d) continue;
    b.days[k] = {
      bed: time(d.bed), wake: time(d.wake), awake: num(d.awake), quality: num(d.quality), energy: num(d.energy), focus: num(d.focus), mood: num(d.mood), rt: num(d.rt), quran: num(d.quran), caffeine: num(d.caffeine), lastCaf: time(d.lastCaf), fasting: !!d.fasting, note: str(d.note, 20000), win: str(d.win, 2000), next: str(d.next, 2000), protein: num(d.protein), water: num(d.water), steps: num(d.steps), rest: !!d.rest, score: num(d.score),
      workouts: arr(d.workouts).map(x => ({ type: str(x.type, 40), min: num(x.min) || 0, effort: num(x.effort) })), habits: arr(d.habits).filter(x => typeof x === 'string'),
      prayers: Object.fromEntries(PRAYERS.filter(p => STATUS[d.prayers?.[p]]).map(p => [p, d.prayers[p]])),
      study: arr(d.study).map(x => ({ start: time(x.start), min: num(x.min) || 0, subject: SUBJECTS[x.subject] ? x.subject : 'other' })),
      doses: arr(d.doses).filter(x => /^[\w-]+$/.test(x.id)).map(x => ({ id: x.id, name: str(x.name), dose: num(x.dose), unit: str(x.unit, 12), time: time(x.time) })),
    };
  }
  b.lastBackup = str(o.lastBackup, 40) || null;
  return b;
}

export const emptyDay = () => ({ prayers: {}, study: [], doses: [], workouts: [], habits: [] });
export const day = k => db.days[k] || emptyDay();
export function edit(k, fn) { const d = db.days[k] ||= emptyDay(); fn(d); d.score = hooks.score?.(d) ?? null; return save(); }
export const hooks = {};
export const vol = ml => db.settings.waterUnit === 'oz' ? Math.round(ml / 29.5735) : Math.round(ml);

// Derived numbers. Null means "not logged", which is never treated as zero.
export function sleepHours(d) {
  const b = mins(d.bed), w = mins(d.wake); if (b == null || w == null) return null;
  const t = (w - b + 1440) % 1440 - (d.awake || 0); return t > 0 ? t / 60 : null;
}
export const bedMinute = d => { const b = mins(d.bed), w = mins(d.wake); return b == null ? null : (w == null ? b > 720 : b >= w) ? b - 1440 : b; }; // negative = before midnight
export const studyHours = d => d.study.length ? d.study.reduce((a, s) => a + s.min, 0) / 60 : null;
export function prayerPct(d) {
  const v = Object.values(d.prayers).filter(s => s !== 'excused');
  return v.length ? 100 * v.filter(s => s === 'ontime' || s === 'jamaah').length / v.length : null;
}
export const mean = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
export const sd = a => { const v = a.filter(x => x != null); if (v.length < 2) return null; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)); };
export const total = e => SECTIONS.reduce((s, k) => s + e[k], 0);

// Made-up data so a first visit shows what the charts do.
function makeSample() {
  const b = blank(); let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = () => (r() + r() + r() - 1.5) / 0.75;
  const end = today(), days = range(end, 60), hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  b.settings.lat = 39; b.settings.lon = Math.max(-179, Math.min(179, -new Date().getTimezoneOffset() / 4));
  b.settings.examDate = shift(end, 96); b.settings.target = 514;
  b.stack = [
    { id: 'C0010286', name: 'Creatine', parent: '', kind: 's', dose: 5, unit: 'g', time: '08:30' }, { id: 'C0376520', name: 'Iron', parent: '', kind: 's', dose: 27, unit: 'mg', time: '08:30' },
    { id: 'C2346521', name: 'Zinc', parent: '', kind: 's', dose: 25, unit: 'mg', time: '09:00' }, { id: 'C0076380', name: 'L-Theanine', parent: '', kind: 's', dose: 200, unit: 'mg', time: '09:00' },
    { id: 'C1509560', name: 'Magnesium Glycinate', parent: 'C0024467', kind: 's', dose: 300, unit: 'mg', time: '21:30' }];
  b.habits = [{ id: 'h-1', name: 'Morning walk' }, { id: 'h-2', name: 'No phone in bed' }]; b.rewards = [{ level: 8, text: 'New running shoes', claimed: true }, { level: 12, text: 'Weekend trip', claimed: false }];
  let prev = 7.3;
  days.forEach((k, i) => {
    if (i === 23 || i === 41) return;
    const late = i > 52 ? 42 : 0, bed = -45 + late + n() * 34, dur = 452 - late * 1.1 + n() * 30, awake = Math.round(8 + r() * 18), hrs = (dur - awake) / 60, wknd = [0, 6].includes(dateOf(k).getDay());
    const cl = x => Math.max(1, Math.min(5, Math.round(x)));
    const d = { ...emptyDay(), bed: hm(bed), wake: hm(bed + dur), awake, quality: cl(hrs * 1.3 - 5.9 + n() * .5), energy: cl(hrs * 1.2 - 5.2 + n() * .6), focus: cl(hrs - 3.8 + n() * .7), mood: cl(3.7 + n() * .7), rt: Math.round(268 + (7.2 - hrs) * 19 - i * .25 + n() * 9), quran: Math.round(1 + r() * 4), caffeine: Math.round((100 + r() * 160) / 10) * 10, lastCaf: hm(780 + r() * 190), fasting: false, note: '' };
    const lateP = i > 52 ? .24 : .1; PRAYERS.forEach(p => { if (k === end && (p === 'maghrib' || p === 'isha')) return; const x = r(), h = p === 'fajr' ? lateP * 1.9 : lateP; d.prayers[p] = x < h * .45 ? 'missed' : x < h * .75 ? 'qada' : x < h * 1.2 ? 'late' : x > .86 ? 'jamaah' : 'ontime'; });
    const subs = ['cp', 'bb', 'ps', 'cars', 'bb', 'cp']; let t = 570 + r() * 50;
    for (let j = 0, m = wknd ? 2 : 3; j < m; j++) { const min = Math.round((50 + r() * 60 + i * .35) / 5) * 5; d.study.push({ start: hm(t), min, subject: subs[(i + j * 2) % 6] }); t += min + 60 + r() * 100; }
    b.stack.forEach(s => { if (r() < .88) d.doses.push({ id: s.id, name: s.name, dose: s.dose, unit: s.unit, time: hm(mins(s.time) + n() * 25) }); });
    const w = 11 * Math.sin(i), go = [1, 3, 5, 6].includes(dateOf(k).getDay()); d.protein = Math.round(96 + n() * 22 + i * .15); d.water = Math.round((1900 + n() * 480 - late * 6) / 50) * 50; d.steps = Math.round(7600 + n() * 2300 + w * 40); d.rest = !go && r() < .5; if (go && r() < .88) d.workouts.push({ type: ['Strength', 'Running', 'Strength', 'Sports'][i % 4], min: 30 + Math.round(r() * 6) * 5, effort: cl(3.3 + n()) }); b.habits.forEach(x => { if (r() < .7) d.habits.push(x.id); }); if (r() < .75) d.win = 'Sample win: finished the passage set before lunch.';
    b.days[k] = d; prev = hrs;
    if (i % 2 === 0) SECTIONS.forEach((s, j) => { if ((i / 2 + j) % 2) return; const done = 20 + Math.round(r() * 19), acc = [.62, .55, .68, .7][j] + i * [.0022, .0004, .002, .0018][j] + n() * .05; b.sets.push({ date: k, section: s, done, correct: Math.round(done * Math.min(.95, acc)) }); });
  });
  b.days[days[57]].note = 'Sample note: studied late again and it showed at Fajr. Moving the last block to before Maghrib.';
  [[3, 124, 123, 125, 125], [17, 125, 124, 126, 126], [31, 126, 123, 127, 127], [45, 127, 124, 128, 128], [55, 128, 124, 128, 129]].forEach(([i, cp, cars, bb, ps], j) => b.exams.push({ date: days[i], name: `Practice exam ${j + 1}`, cp, cars, bb, ps }));
  return b;
}
