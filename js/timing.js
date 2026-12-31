// When to take each thing, and how long studies kept people on it. A number in src is a PubMed ID.
import { LABEL as L } from './peptides.js';
import * as S from './store.js';
import { rulesFor } from './supps.js';
import { MEDS, ANYMED } from './meds.js';
const NC = n => `https://www.nccih.nih.gov/health/${n}`, ODS = n => `https://ods.od.nih.gov/factsheets/${n}-HealthProfessional/`;
export const SLOTS = { wake: 'After waking', train: 'Around training or study', meal: 'With a meal', any: 'Any time', eve: 'Evening' };
const untested = { win: ['', 'No best time is known', ''], slot: 'any', when: 'No best time is known', text: 'No study in people has compared times of day.', src: L.fda, cycle: 'No cycle has been tested in people, so any schedule you see online is a guess.', cycleSrc: L.fda, unsure: true };
// win: earliest, best and latest, in words. '@' ties the words to a clock: @wake, @bed or @clock, plus or minus minutes. An empty one means no limit is known.
// at: [anchor, minutes from it]. max: the longest stretch, in days, that a health agency calls likely safe.
const T = {
  C0024467: { slot: 'any', when: 'Any time you will remember', text: 'No time of day is proven better. The small training studies gave it 2 hours before exercise.', src: '38970118' },
  C0042866: { win: ['With breakfast', 'With your fattiest meal', 'With dinner'], slot: 'meal', when: 'With a meal that has some fat', text: 'Blood levels peaked 32% higher than with a fat-free meal.', src: '25441954' },
  C0010286: { slot: 'any', when: 'Any time', text: 'Reviews found no solid proof that before or after training matters.', src: '34445003', cycle: 'No cycle needed. Studies ran for up to 5 years in healthy people.', cycleSrc: '28615996' },
  C0015689: { win: ['With breakfast', 'With your fattiest meal', 'With dinner'], slot: 'meal', when: 'With your fattiest meal', text: 'The common ethyl ester form is absorbed best with a fatty meal.', src: '29037249' },
  C2346521: { slot: 'any', when: 'Apart from iron', text: 'Iron of 25 mg or more taken together can block it.', src: ODS('Zinc'), cycle: 'High doses were only studied for days, during a cold.', cycleSrc: '38719213' },
  C0376520: { win: ['When you wake@wake', 'Morning, with vitamin C@wake+30', 'Before the afternoon@clock+720'], soft: true, slot: 'wake', at: ['wake', 30], when: 'Morning, with vitamin C', text: 'After a morning dose, your body absorbs less that afternoon and evening. Keep coffee and tea at least an hour away.', src: '32650997', cycle: 'Every other day was absorbed better than every day in women who were low in iron. Recheck with a blood test.', cycleSrc: '32650997' },
  C3540037: { win: ['With breakfast', 'With a meal', 'With dinner'], slot: 'meal', when: 'With food, 500 mg or less at a time', text: 'The carbonate form needs food. Citrate works with or without it.', src: ODS('Calcium') },
  C2349136: { slot: 'any', when: 'Any time, daily', text: 'Only regular use shortened colds. Starting after a cold began did not reliably help.', src: '23440782' },
  C0042845: { slot: 'any', when: 'Any time', text: 'Trials gave it by mouth without a set hour.', src: '16034940' },
  C0042878: { slot: 'any', when: 'Any time, daily', text: 'The trial gave it once a day for 3 years.', src: '23525894' },
  C0076380: { win: ['', 'With caffeine, before focused work', ''], slot: 'train', when: 'With caffeine, before focused work', text: 'Attention was better within an hour of taking the two together.', src: '20079786' },
  C0006644: { win: ['When you wake@wake', 'An hour before training', 'Last coffee@bed-528'], slot: 'train', when: 'An hour before training, never late', text: 'To protect sleep, finish a coffee (about 107 mg) at least 8.8 hours before bed. A strong pre-workout (about 217 mg) needs 13.2 hours.', src: '36870101', cycle: 'Daily use can build tolerance. Cut down slowly, because stopping suddenly brings headaches and tiredness.', cycleSrc: '12834577' },
  C2698186: { slot: 'any', when: 'Any time, daily', text: 'It builds up over weeks. If it makes you drowsy, take it in the evening.', src: NC('ashwagandha'), max: 90, cycle: 'Short-term use, up to 3 months, may be safe. Longer use has not been studied enough.', cycleSrc: NC('ashwagandha') },
  C0025219: { win: ['', 'About 3 hours before bed@bed-180', '30 minutes before bed@bed-30'], slot: 'eve', at: ['bed', -180], when: 'About 3 hours before bed', text: 'Pooled trials suggest this works better than the usual 30 minutes before bed.', src: '38888087', cycle: 'Short-term use looks safe for most people. Long-term safety is not well studied.', cycleSrc: NC('melatonin-what-you-need-to-know') },
  C1883555: { win: ['', 'When a meal is short on protein', ''], slot: 'any', when: 'When a meal is short on protein', text: 'Spread 20 to 40 g servings every 3 to 4 hours. That matters more than the minute after training.', src: '28919842' },
  C0056077: { slot: 'any', when: 'Any time, daily', text: 'The trials compared doses, not hours.', src: '36130103' },
  C0010467: { win: ['With breakfast', 'With a meal that has pepper', 'With dinner'], slot: 'meal', when: 'With food that has black pepper', text: 'In a small study, pepper raised the amount absorbed about four times.', src: '38107126', max: 90, cycle: 'Standard products are likely safe for 2 to 3 months.', cycleSrc: NC('turmeric') },
  'x-black-seed-nigella-sativa': { slot: 'any', when: 'Any time, daily', text: 'Gains showed after more than 8 weeks.', src: '36034891' },
  C0001047: { slot: 'any', when: 'Any time, daily', text: 'The bronchitis trials gave it every day for months.', src: '26324807' },
  'x-rhodiola-rosea': { win: ['When you wake@wake', 'Morning@wake+30', 'Early in the day'], slot: 'wake', at: ['wake', 30], when: 'Morning', text: 'It can cause insomnia, so earlier is safer.', src: NC('rhodiola'), max: 84, cycle: 'Possibly safe for up to 12 weeks.', cycleSrc: NC('rhodiola') },
  'x-lion-s-mane': { slot: 'any', when: 'Any time, daily', text: 'The memory trial ran for 16 weeks.', src: '18844328' },
  C0039350: { win: ['', 'Before endurance training', ''], slot: 'train', when: 'Before endurance training', text: 'A single dose gave a small boost.', src: '29546641' },
  C0041485: { win: ['', 'Before a demanding task', ''], slot: 'train', when: 'Before a demanding task', text: 'In a sleep-loss study, the help lasted about 3 hours.', src: '7794222' },
  C0005117: { slot: 'any', when: 'Any time, daily', text: 'The trials compared doses, not hours.', src: '36313096' },
  C1119918: { win: ['When you wake@wake', 'Morning@wake+30', 'Early in the day'], slot: 'wake', at: ['wake', 30], when: 'Morning', text: 'Trouble sleeping is its most common side effect.', src: NC('asian-ginseng'), max: 180, cycle: 'Appears safe for up to 6 months. Longer use is an open question.', cycleSrc: NC('asian-ginseng') },
  'x-collagen-peptides': { win: ['', 'An hour before strength training', ''], slot: 'train', when: 'Before strength training', text: 'In one study, 30 g an hour before lifting raised collagen building more than 15 g or none.', src: '38007183' },
  C0042874: { win: ['With breakfast', 'With a meal that has fat', 'With dinner'], slot: 'meal', when: 'With a meal that has some fat', text: 'In a small study, people absorbed two to three times more with fat than with a fat-free breakfast.', src: '16469987' },
  C0043328: { win: ['With breakfast', 'With a meal that has fat', 'With dinner'], slot: 'meal', when: 'With a meal that has some fat', text: 'The lutein ester form was absorbed better with more fat.', src: '10799382' },
  C0017890: { win: ['', 'Just before bed', ''], slot: 'eve', when: 'Just before bed, if it is for sleep', text: 'The sleep studies gave 3 g before bed.', src: '22529837' },
  C0074722: { win: ['3 hours before exercise', '1 to 3 hours before exercise', '1 hour before exercise'], slot: 'train', when: '1 to 3 hours before hard exercise', text: 'It helps most with intense efforts of 30 seconds to 12 minutes.', src: '34503527' },
  C0070325: { win: ['30 minutes before a meal', '15 to 30 minutes before a meal', '15 minutes before a meal'], slot: 'meal', when: '15 to 30 minutes before a meal', text: 'This is how a trial for irritable bowel gave coated capsules.', src: '9430014' },
  C0032821: { win: ['', 'With or right after a meal', ''], slot: 'meal', when: 'With or right after a meal', text: 'Take it with a full glass of water.', src: 'https://medlineplus.gov/druginfo/meds/a601099.html' },
  C0027996: { win: ['', 'With a meal', ''], slot: 'meal', when: 'With a meal', text: 'The long-acting tablet is taken at bedtime after a low-fat snack.', src: 'https://medlineplus.gov/druginfo/meds/a682518.html' },
  C3489575: { win: ['', 'Bedtime@bed', ''], slot: 'eve', when: 'Bedtime', text: 'It works the next day.', src: 'https://medlineplus.gov/druginfo/meds/a601112.html' },
  C0813171: { win: ['', 'Earlier in the day', ''], slot: 'any', when: 'Earlier in the day', text: 'It can cause trouble sleeping, so earlier is a cautious choice. No best hour has been tested.', src: NC('st-johns-wort') },
  C3885068: { win: ['2 days after your last injection', 'Same day each week', ''], slot: 'any', every: 7, when: 'Injection: same day each week. Tablet: on waking', text: 'Late with an injection? Directions allow up to 5 days for diabetes, or 2 days for weight loss. After that, skip it. Take the tablet when you wake, on an empty stomach, 30 minutes before food, drinks or other pills.', src: 'https://medlineplus.gov/druginfo/meds/a618008.html', cycle: 'Not meant to be cycled. A year after stopping, people regained two-thirds of the weight.', cycleSrc: '35441470' },
  'x-p-tirzepatide': { win: ['3 days after your last dose', 'Same day each week', '4 days late, then skip it'], slot: 'any', every: 7, when: 'Same day each week, any hour', text: 'With or without food. Change the injection spot each time.', src: L.tirz, cycle: 'Not meant to be cycled. Weight regain is common after stopping, so plan it with your prescriber.', cycleSrc: '42941232' },
  C1456408: { slot: 'any', win: ['', 'The same time every day', ''], when: 'Once a day, any hour', text: 'With or without food.', src: L.lira, cycle: 'Not meant to be cycled. Weight regain is common after stopping, so plan it with your prescriber.', cycleSrc: '42941232' },
  'x-p-tesamorelin': { win: ['', 'The same time every day', ''], slot: 'any', when: 'Once a day, as prescribed', text: 'The label does not set an hour.', src: L.tesa, cycle: 'Some belly fat came back after people switched to placebo.', cycleSrc: '28832410' },
  'x-p-bremelanotide': { win: ['', '45 minutes before sex', ''], slot: 'any', every: 0, when: '45 minutes before, only when needed', text: 'No more than one dose in 24 hours, and no more than 8 a month.', src: L.brem, cycle: 'Used as needed, not in cycles.', cycleSrc: L.brem },
  'x-p-cjc-1295': { ...untested, text: 'One injection kept IGF-1 raised for 9 to 11 days, so the hour is unlikely to matter.', src: '16352683' },
  'x-p-retatrutide': { ...untested, text: 'Only take it inside a trial, on the schedule the study team gives you.', src: '40685589', cycle: 'Not meant to be cycled. Weight regain is common after stopping drugs like it.', cycleSrc: '42941232' },
  'x-p-ipamorelin': { ...untested, text: 'Bedtime is popular because growth hormone naturally peaks after you fall asleep. No trial has tested whether that helps.', src: '10956244' },
  'x-p-sermorelin': { ...untested, text: 'Bedtime is popular because growth hormone naturally peaks after you fall asleep. No trial has tested whether that helps adults.', src: '10956244' },
  'x-p-selank': { ...untested, cycle: 'The study in people lasted 14 days. Nothing longer or repeated is known.', cycleSrc: '18577961' },
  'x-p-tb-500': { ...untested, cycle: 'The full protein was given for 10 days in healthy volunteers. No cycle has been tested for this fragment.', cycleSrc: '34346165' },
  'x-p-ghk-cu': { ...untested, text: 'Skin studies used creams. No study compared times of day.', src: '26236730' },
  C0076612: { ...untested, text: 'Trials followed a medical plan for each illness.', src: '38308608', cycle: 'Ask the prescriber. No cycle has been tested in healthy people.', cycleSrc: '38308608' },
};
export const timing = x => T[x.id] || MEDS[x.id] || T[x.parent] || MEDS[x.parent] || (/^x-p-/.test(x.id) ? untested : x.kind === 'd' ? ANYMED : null);
export const EVERY = [[1, 'Every day'], [2, 'Every other day'], [3, 'Every 3 days'], [7, 'Once a week'], [14, 'Every 2 weeks'], [0, 'Only when needed']];
// The middle of the last two weeks of wake-up and bed times, in minutes. Null until three nights are logged.
export function usual(k = S.today()) {
  const ds = S.range(k, 14).map(S.day), mid = v => { v = v.filter(x => x != null).sort((a, b) => a - b); return v.length < 3 ? null : v[v.length >> 1]; };
  return { wake: mid(ds.map(d => S.mins(d.wake))), bed: mid(ds.map(S.bedMinute)) };
}
const apart = (a, b) => { const d = Math.abs(a - b) % 1440; return Math.min(d, 1440 - d); };
// A clock time to aim for, where the research points to one, and whether the usual time already fits.
export function aim(x, u = usual()) {
  const t = timing(x); if (!t?.at) return null; const base = u[t.at[0]]; if (base == null) return null;
  const at = Math.round(((base + t.at[1] + 1440) % 1440) / 15) * 15 % 1440, own = S.mins(x.time);
  return { at, time: `${S.pad(Math.floor(at / 60))}:${S.pad(at % 60)}`, fits: own != null && apart(own, at) <= 75 };
}
// One end of a window: its words, and minutes past midnight if your sleep times are known. Bedtime counts on past 1440.
const point = (s, u) => { const [, words, a, n] = /^(.*?)(?:@(wake|bed|clock)([+-]\d+)?)?$/.exec(s || ''), base = a === 'clock' ? 0 : a === 'bed' ? u.bed == null ? null : u.bed + 1440 : a ? u.wake : null; return { words, m: base == null ? null : base + (+n || 0) }; };
const OPEN = ['When you wake@wake', '', 'Before bed@bed'], hhmm = m => { m = ((Math.round(m / 15) * 15) % 1440 + 1440) % 1440; return `${S.pad(Math.floor(m / 60))}:${S.pad(m % 60)}`; };
// Times that keep things that block each other apart. Medicines stay put, then items with a time of their own, then the rest move around them.
function place(list, u) {
  const rank = x => { const t = timing(x); return t?.rx ? 0 : t?.at ? 1 : 2; }, put = [];
  for (const x of [...list].sort((a, b) => rank(a) - rank(b))) {
    const a = aim(x, u), own = S.mins(x.time), r = rank(x); let m = a && !a.fits ? a.at : own, moved = [];
    if (r && m != null) for (let i = 0; i < 6; i++) { const hit = put.map(p => [p, p.m == null ? null : rulesFor([p.x, x]).find(q => q.level === 'space' && q.gap && Math.abs(p.m - m) < q.gap)]).find(([, q]) => q); if (!hit) break; m = hit[0].m + hit[1].gap; moved.push(hit[0].x.name); }
    put.push({ x, m, moved });
  }
  return put;
}
// Earliest, best and latest for one item today, and what to keep it away from. sure: a source sets the limits, so running late means something.
export function windows(x, u = usual(), list = []) {
  const t = timing(x); if (!t) return null;
  const strong = x.id === 'C0006644' && x.unit === 'mg' && x.dose >= 200, w = t.win || OPEN, [from, best, to] = (strong ? [w[0], w[1], 'Last strong dose@bed-792'] : w).map(s => point(s, u));
  const near = rulesFor([x, ...list.filter(y => y.id !== x.id)]).filter(r => r.level === 'space' && r.gap && (r.x.id === x.id || r.y.id === x.id)).map(r => ({ name: r.x.id === x.id ? r.y.name : r.x.name, gap: r.gap, text: r.text, src: r.src }));
  if (!t.rx && list.some(y => y.id === x.id)) { const p = place(list, u).find(p => p.x.id === x.id), late = to.m ?? (u.bed == null ? 1439 : u.bed + 1440); if (p.moved.length) { best.m = p.m <= late ? p.m : null; best.words = `Away from ${[...new Set(p.moved)].join(' and ')}`; } else if (!best.words) { best.m = p.m; best.words = 'Your usual time'; } }
  if (!best.words) best.words = 'Any time, daily';
  if (t.at && best.m != null) best.m = Math.round(best.m / 15) * 15; // the same rounding as aim()
  return { t, from, best, to, near, open: !t.win, sure: !t.rx && !!t.win && !t.soft && to.m != null, use: !t.rx && best.m != null ? hhmm(best.m) : '' };
}
