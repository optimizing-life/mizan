// Two layers: a short list of rules taken from NIH pages, and sentences mined from PubMed by SUPP.AI.
const ODS = n => `https://ods.od.nih.gov/factsheets/${n}-HealthProfessional/`;
const I = { zn: ['C2346521'], fe: ['C0376520'], mg: ['C0024467'], cu: ['C0009968'], ca: ['C3540037'], vc: ['C2349136'], levo: ['C0040165'], bis: ['C0102118', 'C0771311'], abx: ['C0008809', 'C0282386', 'C0013090', 'C0039644'], ash: ['C2698186'], benzo: ['C0012010', 'C0002333'], sjw: ['C0813171'],
  ssri: ['C0074393', 'C0016365', 'C1099456', 'C0008845', 'C0070122'], sjwd: ['C0043031', 'C0012265', 'C0010592', 'C0376637', 'C0015011', 'C0012010', 'C0002333'], warf: ['C0043031'], o3: ['C0015689'], ve: ['C0042874'], vk: ['C0042878'], mel: ['C0025219'], th: ['C0076380'], caf: ['C0006644'] };
// level: avoid = talk to a clinician first, space = separate the doses, help = works together. gap is in minutes. min = only matters from this many mg.
export const RULES = [
  { a: 'sjw', b: 'ssri', level: 'avoid', text: "St. John's wort with an antidepressant can cause serotonin syndrome, which can be life-threatening. Speak to your prescriber before combining them.", src: 'https://www.nccih.nih.gov/health/st-johns-wort' },
  { a: 'sjw', b: 'sjwd', level: 'avoid', text: "St. John's wort speeds up the breakdown of many medicines, including this one, so the medicine can stop working properly. Speak to your prescriber.", src: 'https://www.nccih.nih.gov/health/providers/digest/herb-drug-interactions-science' },
  { a: 've', b: 'warf', level: 'avoid', text: 'Large doses of vitamin E with warfarin can raise bleeding risk. Speak to your prescriber.', src: ODS('VitaminE') },
  { a: 'vk', b: 'warf', level: 'avoid', text: 'Warfarin works against vitamin K, so sudden changes in vitamin K intake change how well it works. Speak to your prescriber.', src: ODS('VitaminK') },
  { a: 'mel', b: 'warf', level: 'avoid', text: 'NCCIH says people on a blood thinner should only use melatonin under medical supervision.', src: 'https://www.nccih.nih.gov/health/melatonin-what-you-need-to-know' },
  { a: 'o3', b: 'warf', level: 'avoid', text: 'Fish oil might lengthen clotting time with warfarin. Most studies at 3 to 6 g a day found no significant effect, but clotting tests (INR) should be monitored.', src: ODS('Omega3FattyAcids') },
  { a: 'ash', b: 'levo', level: 'avoid', text: 'Ashwagandha may affect how the thyroid works and may interact with thyroid medicine. Speak to your prescriber.', src: ODS('Ashwagandha') },
  { a: 'ash', b: 'benzo', level: 'avoid', text: 'Ashwagandha may strengthen the effect of sedatives. The evidence is preliminary. Speak to your prescriber.', src: 'https://www.nccih.nih.gov/health/ashwagandha' },
  { a: 'fe', b: 'levo', level: 'space', gap: 240, text: 'Iron can make levothyroxine work less well. Labels advise at least 4 hours between them.', src: ODS('Iron') },
  { a: 'ca', b: 'levo', level: 'space', gap: 240, text: 'Calcium carbonate can block levothyroxine absorption. The label advises at least 4 hours between them.', src: ODS('Calcium') },
  { a: 'mg', b: 'bis', level: 'space', gap: 120, text: 'Magnesium lowers absorption of oral bisphosphonates. Keep them at least 2 hours apart.', src: ODS('Magnesium') },
  { a: 'mg', b: 'abx', level: 'space', gap: 240, text: 'Magnesium binds this antibiotic. Take the antibiotic at least 2 hours before, or 4 to 6 hours after, magnesium.', src: ODS('Magnesium') },
  { a: 'zn', b: 'abx', level: 'space', gap: 240, text: 'Zinc and this antibiotic block each other. Take the antibiotic at least 2 hours before, or 4 to 6 hours after, zinc.', src: ODS('Zinc') },
  { a: 'zn', b: 'fe', level: 'space', gap: 120, text: 'Iron supplements with 25 mg or more of elemental iron can reduce zinc absorption when taken together. Take them at different times.', src: ODS('Zinc'), min: ['fe', 25] },
  { a: 'ca', b: 'fe', level: 'space', gap: 120, text: 'Calcium might interfere with iron absorption, though this is not settled. NIH suggests taking them at different times of day.', src: ODS('Iron') },
  { a: 'zn', b: 'cu', level: 'space', min: ['zn', 50], text: 'Zinc at 50 mg or more a day for weeks can lower copper levels. Separating doses does not fix this. Total zinc is what matters.', src: ODS('Zinc') },
  { a: 'zn', b: 'mg', level: 'space', gap: 120, text: 'Very high zinc doses (142 mg a day in one study) can interfere with magnesium absorption. Ordinary doses are not the concern.', src: ODS('Magnesium'), min: ['zn', 100] },
  { a: 'vc', b: 'fe', level: 'help', text: 'Vitamin C improves absorption of the form of iron found in plant foods.', src: ODS('VitaminC') },
  { a: 'th', b: 'caf', level: 'help', text: 'Small trials found the pair improved attention-switching accuracy compared with placebo. Results for alertness are mixed.', src: 'https://pubmed.ncbi.nlm.nih.gov/20079786/' },
];
export const LEVEL = { avoid: 'Check with a clinician', space: 'Watch timing or dose', help: 'Can work together' };
export const CAFFEINE_SRC = 'https://pubmed.ncbi.nlm.nih.gov/24235903/';
const LIMITS = [['mg', 350, 'magnesium from supplements', ODS('Magnesium')], ['zn', 40, 'zinc from food and supplements combined', ODS('Zinc')]];

const ids = x => [x.id, x.parent].filter(Boolean);
const is = (x, g) => ids(x).some(i => I[g].includes(i));
const mg = x => x.dose == null || !['mg', 'g', 'mcg'].includes(x.unit) ? null : x.dose * { mg: 1, g: 1000, mcg: .001 }[x.unit];
const applies = (r, x, y) => { const [p, q] = is(x, r.a) && is(y, r.b) ? [x, y] : is(y, r.a) && is(x, r.b) ? [y, x] : []; if (!p) return false; if (!r.min) return true; const d = mg(r.min[0] === r.a ? p : q); return d == null || d >= r.min[1]; };
export function rulesAbout(e) { return index.list.filter(o => o.id !== e.id && o.id !== e.parent && !o.parent).flatMap(o => RULES.filter(r => applies(r, e, o)).map(r => ({ ...r, x: e, y: o }))).sort(byLevel); }
const byLevel = (p, q) => ['avoid', 'space', 'help'].indexOf(p.level) - ['avoid', 'space', 'help'].indexOf(q.level);
export function rulesFor(list) {
  const out = [];
  list.forEach((x, i) => list.slice(i + 1).forEach(y => RULES.forEach(r => { if (applies(r, x, y)) out.push({ ...r, x, y }); })));
  return out.sort(byLevel);
}
export function limitsFor(list) {
  return LIMITS.flatMap(([g, max, what, src]) => { const t = list.filter(x => is(x, g) && ['mg', 'g', 'mcg'].includes(x.unit)).reduce((a, x) => a + (x.dose || 0) * { mg: 1, g: 1000, mcg: .001 }[x.unit], 0); return t > max ? [{ t: +t.toFixed(1), max, what, src }] : []; });
}

let index, byId; const cache = new Map();
export async function loadIndex() {
  if (index) return index; const r = await fetch('data/index.json'); if (!r.ok) throw Error('The supplement library did not load.');
  const j = await r.json(); index = { meta: j.meta, list: j.entries.map(([id, name, kind, n, alt, parent]) => ({ id, name, kind, n, alt: alt ? alt.split('|') : [], parent, hay: (name + '|' + alt).toLowerCase() })) };
  byId = new Map(index.list.map(e => [e.id, e])); return index;
}
const COMMON = ['Magnesium', 'Vitamin D', 'Creatine', 'Omega-3 fatty acids', 'Zinc', 'Iron', 'Calcium', 'Vitamin C', 'Vitamin B 12', 'Vitamin K', 'L-Theanine', 'Caffeine', 'Ashwagandha', 'Melatonin', 'Whey protein isolate', 'CoQ10 (coenzyme Q10)', 'Curcumin', 'Black seed (Nigella sativa)', 'NAC (N-acetylcysteine)', 'Rhodiola rosea', "Lion's mane", 'Taurine', 'Tyrosine', 'Berberine', 'Ginseng'];
export const common = () => { const first = COMMON.map(n => index.list.find(e => e.name === n)).filter(Boolean), have = new Set(first); return [...first, ...index.list.filter(e => e.kind === 's' && !have.has(e))]; };
export const entry = id => byId?.get(id);
export function records(id) {
  const e = byId.get(id); if (!e || e.kind !== 's' || !e.n) return Promise.resolve([]);
  if (!cache.has(id)) { const p = fetch(`data/i/${id}.json`).then(r => { if (!r.ok) throw Error('These records did not load.'); return r.json(); }); p.catch(() => cache.delete(id)); cache.set(id, p); } return cache.get(id);
}
export function search(q, kind) {
  q = q.trim().toLowerCase(); const l = index.list.filter(e => !kind || e.kind === kind); if (!q) return l;
  const words = q.split(/\s+/), rank = e => { const n = e.name.toLowerCase(), a = e.alt.some(x => x.toLowerCase() === q); return n === q ? 0 : a ? 1 : n.startsWith(q) ? 2 : n.includes(q) ? 3 : 4; };
  return l.filter(e => words.every(w => e.hay.includes(w))).map(e => [rank(e), e]).sort((a, b) => a[0] - b[0] || b[1].n - a[1].n).map(x => x[1]);
}
// Mined records between any two items in a list, checking parent substances too.
export async function minedFor(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const A = ids(list[i]), B = ids(list[j]); let best = null; if (A.some(a => B.includes(a))) continue;
    for (const [from, to] of [[A, B], [B, A]]) for (const id of from) for (const r of await records(id)) if (to.includes(r[0]) && (!best || r[1] > best[1])) best = r;
    if (best) out.push({ x: list[i], y: list[j], n: best[1], human: best[2], quotes: best[3] });
  }
  return out.sort((a, b) => b.human - a.human || b.n - a.n);
}
export const pubmed = (...n) => 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(n.map(x => `"${x.replace(/\s*\(.*?\)|["]/g, '')}"`).join(' AND ') + (n.length < 2 ? ' AND interaction' : ''));
