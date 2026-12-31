// When to take each thing, and how long studies kept people on it. A number in src is a PubMed ID.
import { LABEL as L } from './peptides.js';
import * as S from './store.js';
const NC = n => `https://www.nccih.nih.gov/health/${n}`, ODS = n => `https://ods.od.nih.gov/factsheets/${n}-HealthProfessional/`;
export const SLOTS = { wake: 'After waking', train: 'Around training or study', meal: 'With a meal', any: 'Any time', eve: 'Evening' };
const untested = { slot: 'any', when: 'No best time is known', text: 'No study in people has compared times of day.', src: L.fda, cycle: 'No cycle has been tested in people, so any schedule you see online is a guess.', cycleSrc: L.fda, unsure: true };
// at: [anchor, minutes from it]. max: the longest stretch, in days, that a health agency calls likely safe.
const T = {
  C0024467: { slot: 'any', when: 'Any time you will remember', text: 'No time of day is proven better. The small training studies gave it 2 hours before exercise.', src: '38970118' },
  C0042866: { slot: 'meal', when: 'With a meal that has some fat', text: 'Blood levels peaked 32% higher than with a fat-free meal.', src: '25441954' },
  C0010286: { slot: 'any', when: 'Any time', text: 'Reviews found no solid proof that before or after training matters.', src: '34445003', cycle: 'No cycle needed. Studies ran for up to 5 years in healthy people.', cycleSrc: '28615996' },
  C0015689: { slot: 'meal', when: 'With your fattiest meal', text: 'The common ethyl ester form is absorbed best with a fatty meal.', src: '29037249' },
  C2346521: { slot: 'any', when: 'Apart from iron', text: 'Iron of 25 mg or more taken together can block it.', src: ODS('Zinc'), cycle: 'High doses were only studied for days, during a cold.', cycleSrc: '38719213' },
  C0376520: { slot: 'wake', at: ['wake', 30], when: 'Morning, with vitamin C', text: 'Your body absorbs less in the afternoon if you already took some. Keep coffee and tea at least an hour away.', src: '32650997', cycle: 'Every other day was absorbed better than every day in women who were low in iron. Recheck with a blood test.', cycleSrc: '32650997' },
  C3540037: { slot: 'meal', when: 'With food, 500 mg or less at a time', text: 'The carbonate form needs food. Citrate works with or without it.', src: ODS('Calcium') },
  C2349136: { slot: 'any', when: 'Any time, daily', text: 'Only regular use shortened colds. Starting after a cold began did not reliably help.', src: '23440782' },
  C0042845: { slot: 'any', when: 'Any time', text: 'Trials gave it by mouth without a set hour.', src: '16034940' },
  C0042878: { slot: 'any', when: 'Any time, daily', text: 'The trial gave it once a day for 3 years.', src: '23525894' },
  C0076380: { slot: 'train', when: 'With caffeine, before focused work', text: 'Attention was better within an hour of taking the two together.', src: '20079786' },
  C0006644: { slot: 'train', when: 'An hour before training, never late', text: 'Finish a coffee at least 8.8 hours before bed, or it cuts into sleep.', src: '36870101', cycle: 'Daily use can build tolerance. Cut down slowly, because stopping suddenly brings headaches and tiredness.', cycleSrc: '12834577' },
  C2698186: { slot: 'any', when: 'Any time, daily', text: 'It builds up over weeks. If it makes you drowsy, take it in the evening.', src: NC('ashwagandha'), max: 90, cycle: 'Short-term use, up to 3 months, may be safe. Longer use has not been studied enough.', cycleSrc: NC('ashwagandha') },
  C0025219: { slot: 'eve', at: ['bed', -180], when: 'About 3 hours before bed', text: 'Pooled trials suggest this works better than taking it at bedtime.', src: '38888087', cycle: 'Short-term use looks safe for most people. Long-term safety is not well studied.', cycleSrc: NC('melatonin-what-you-need-to-know') },
  C1883555: { slot: 'any', when: 'When a meal is short on protein', text: 'Spread 20 to 40 g servings every 3 to 4 hours. That matters more than the minute after training.', src: '28919842' },
  C0056077: { slot: 'any', when: 'Any time, daily', text: 'The trials compared doses, not hours.', src: '36130103' },
  C0010467: { slot: 'meal', when: 'With food that has black pepper', text: 'In a small study, pepper raised the amount absorbed about four times.', src: '38107126', max: 90, cycle: 'Standard products are likely safe for 2 to 3 months.', cycleSrc: NC('turmeric') },
  'x-black-seed-nigella-sativa': { slot: 'any', when: 'Any time, daily', text: 'Gains showed after more than 8 weeks.', src: '36034891' },
  C0001047: { slot: 'any', when: 'Any time, daily', text: 'The bronchitis trials gave it every day for months.', src: '26324807' },
  'x-rhodiola-rosea': { slot: 'wake', at: ['wake', 30], when: 'Morning', text: 'It can cause insomnia, so earlier is safer.', src: NC('rhodiola'), max: 84, cycle: 'Possibly safe for up to 12 weeks.', cycleSrc: NC('rhodiola') },
  'x-lion-s-mane': { slot: 'any', when: 'Any time, daily', text: 'The memory trial ran for 16 weeks.', src: '18844328' },
  C0039350: { slot: 'train', when: 'Before endurance training', text: 'A single dose gave a small boost.', src: '29546641' },
  C0041485: { slot: 'train', when: 'Before a demanding task', text: 'In a sleep-loss study, the help lasted about 3 hours.', src: '7794222' },
  C0005117: { slot: 'any', when: 'Any time, daily', text: 'The trials compared doses, not hours.', src: '36313096' },
  C1119918: { slot: 'wake', at: ['wake', 30], when: 'Morning', text: 'Trouble sleeping is its most common side effect.', src: NC('asian-ginseng'), max: 180, cycle: 'Appears safe for up to 6 months. Longer use is an open question.', cycleSrc: NC('asian-ginseng') },
  'x-collagen-peptides': { slot: 'train', when: 'Before strength training', text: 'In one study, 30 g before lifting raised collagen building more than 15 g or none.', src: '38007183' },
  C3885068: { slot: 'any', every: 7, when: 'Injection: same day each week. Tablet: on waking', text: 'Take the tablet with a sip of water on an empty stomach, 30 minutes before food, drinks or other pills.', src: L.sema, cycle: 'Not meant to be cycled. A year after stopping, people regained two-thirds of the weight.', cycleSrc: '35441470' },
  'x-p-tirzepatide': { slot: 'any', every: 7, when: 'Same day each week, any hour', text: 'With or without food. Change the injection spot each time.', src: L.tirz, cycle: 'Not meant to be cycled. Weight regain is common after stopping, so plan it with your prescriber.', cycleSrc: '42941232' },
  C1456408: { slot: 'any', when: 'Once a day, any hour', text: 'With or without food.', src: L.lira, cycle: 'Not meant to be cycled. Weight regain is common after stopping, so plan it with your prescriber.', cycleSrc: '42941232' },
  'x-p-tesamorelin': { slot: 'any', when: 'Once a day, as prescribed', text: 'The label does not set an hour.', src: L.tesa, cycle: 'Some belly fat came back after people switched to placebo.', cycleSrc: '28832410' },
  'x-p-bremelanotide': { slot: 'any', every: 0, when: '45 minutes before, only when needed', text: 'No more than one dose in 24 hours, and no more than 8 a month.', src: L.brem, cycle: 'Used as needed, not in cycles.', cycleSrc: L.brem },
  'x-p-cjc-1295': { ...untested, text: 'One injection kept IGF-1 raised for 9 to 11 days, so the hour is unlikely to matter.', src: '16352683' },
  'x-p-retatrutide': { ...untested, text: 'Only take it inside a trial, on the schedule the study team gives you.', src: '40685589', cycle: 'Not meant to be cycled. Weight regain is common after stopping drugs like it.', cycleSrc: '42941232' },
  'x-p-ipamorelin': { ...untested, text: 'Bedtime is popular because growth hormone naturally peaks after you fall asleep. No trial has tested whether that helps.', src: '10956244' },
  'x-p-sermorelin': { ...untested, text: 'Bedtime is popular because growth hormone naturally peaks after you fall asleep. No trial has tested whether that helps adults.', src: '10956244' },
  'x-p-selank': { ...untested, cycle: 'The study in people lasted 14 days. Nothing longer or repeated is known.', cycleSrc: '18577961' },
  'x-p-tb-500': { ...untested, cycle: 'The full protein was given for 10 days in healthy volunteers. No cycle has been tested for this fragment.', cycleSrc: '34346165' },
  'x-p-ghk-cu': { ...untested, text: 'Skin studies used creams. No study compared times of day.', src: '26236730' },
  C0076612: { ...untested, text: 'Trials followed a medical plan for each illness.', src: '38308608', cycle: 'Ask the prescriber. No cycle has been tested in healthy people.', cycleSrc: '38308608' },
};
export const timing = x => T[x.id] || T[x.parent] || (/^x-p-/.test(x.id) ? untested : null);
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
