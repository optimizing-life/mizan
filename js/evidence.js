// What each supplement does, what it has been studied for, and how much the studies used.
// Study findings and doses link to the paper or NIH page they came from. A number in a source is a PubMed ID.
import { P } from './peptides.js';
const ODS = n => `https://ods.od.nih.gov/factsheets/${n}-HealthProfessional/`, NC = n => `https://www.nccih.nih.gov/health/${n}`;
export const pm = id => `https://pubmed.ncbi.nlm.nih.gov/${id}/`;
export const link = src => /^\d+$/.test(src) ? pm(src) : src;
export const HOW = { good: 'Good evidence', some: 'Some evidence', early: 'Early evidence', none: 'Little or no benefit', untested: 'Not tested in people' };
// uses: [what for, strength, what was found, source, year]. dose: lo to hi in one unit; hi null means "or more". food: what you eat counts too.
const E = {
  'x-collagen-peptides': { does: 'Broken-down collagen that supplies glycine and proline, the building blocks of tendons, skin and cartilage.',
    uses: [['Tendons and strength with training', 'some', 'With long-term training, it gave small gains in tendon size, strength and lean mass.', '39060741', 2024]],
    dose: null, doseText: 'In one study of lifters, 30 g raised collagen building more than 15 g or none.', doseSrc: '38007183', care: 'It is not a complete protein, so count it separately from your protein goal.' },
  C0024467: { does: 'A mineral that hundreds of enzymes need, including the ones that release energy, relax muscles and steady nerve signals.',
    uses: [['Blood pressure', 'good', 'Trials with a median of 368 mg a day for 3 months lowered blood pressure by about 2 points.', '27402922', 2016], ['Sleep', 'early', 'Trials disagree, and a 2026 review rated the certainty low or very low.', '42661485', 2026]],
    dose: { lo: 300, hi: 370, unit: 'mg', text: 'In the blood pressure trials, 300 mg a day was enough to see an effect.', src: '27402922' }, max: { v: 350, unit: 'mg', src: ODS('Magnesium'), text: 'from supplements' }, care: 'Labels may list the whole compound. Compare the elemental magnesium amount. Higher doses often cause diarrhea.' },
  C0042866: { does: 'Acts like a hormone. It helps you absorb calcium and is used by bone, muscle and immune cells.',
    uses: [['Bone health', 'good', 'Recommended intakes are set by what bones need.', '21118827', 2011], ['Preventing disease in healthy adults', 'none', 'The 2024 guideline suggests extra vitamin D for children, pregnancy, adults over 75 and high-risk prediabetes, not for everyone.', '38828931', 2024]],
    dose: { lo: 600, hi: 800, unit: 'IU', kind: 'Recommended intake', food: true, text: '600 IU a day to age 70, then 800 IU.', src: '21118827' }, max: { v: 4000, unit: 'IU', src: ODS('VitaminD'), text: 'a day for adults' }, care: 'Too much is toxic because it raises blood calcium. A blood test tells you if you need more.' },
  C0010286: { does: 'Refills the quick energy store (phosphocreatine) that muscle and brain cells use for short, hard efforts.',
    uses: [['Strength and muscle with training', 'good', 'The sports nutrition society calls it safe and effective for hard exercise.', '28615996', 2017], ['Memory', 'some', 'Pooled trials found better memory, most clearly in adults aged 66 to 76.', '35984306', 2023]],
    dose: { lo: 3, hi: 5, unit: 'g', text: 'A steady 3 to 5 g a day keeps muscle stores full. Loading is optional.', src: '28615996' }, care: 'If you have kidney disease, ask your doctor first. It can raise creatinine on blood tests.' },
  C0015689: { does: 'EPA and DHA fats that become part of cell membranes and of the signals that calm inflammation.',
    uses: [['High triglycerides', 'good', 'More than 2 g a day lowered triglycerides, more so in people who started high.', '37264945', 2023], ['Depression symptoms', 'some', 'Products that were at least 60% EPA helped, at up to 1 g of EPA a day. DHA-heavy ones did not.', '31383846', 2019], ['Heart disease', 'some', 'A Cochrane review found a slight drop in coronary events.', '32114706', 2020]],
    dose: { lo: 1, hi: 2, unit: 'g', text: 'Up to 1 g of EPA in the depression trials. More than 2 g of EPA plus DHA for triglycerides.', src: '31383846' }, care: 'Count the EPA and DHA on the label, not the total fish oil. Ask first if you take a blood thinner.' },
  C2346521: { does: 'A mineral used in immune cells, wound healing and the making of proteins and DNA.',
    uses: [['Shortening a cold', 'some', 'May shorten a cold once it starts, with more minor side effects. It does little to prevent one.', '38719213', 2024]],
    dose: { lo: 8, hi: 11, unit: 'mg', kind: 'Recommended intake', food: true, text: 'Cold trials used 45 to 276 mg a day, for days only, not as a daily habit.', src: ODS('Zinc') }, max: { v: 40, unit: 'mg', src: ODS('Zinc'), text: 'a day from food and supplements' }, care: 'High doses for weeks can lower your copper.' },
  C0376520: { does: 'The part of hemoglobin that carries oxygen. It is also needed to make dopamine and energy.',
    uses: [['Tiredness when iron is low', 'good', 'Eased fatigue in people who were low in iron, even without anemia.', '29626044', 2018]],
    dose: { lo: 8, hi: 18, unit: 'mg', kind: 'Recommended intake', food: true, text: 'For confirmed deficiency, studies in women used 60 to 120 mg every other day. That should be guided by a blood test.', src: ODS('Iron') }, max: { v: 45, unit: 'mg', src: ODS('Iron'), text: 'a day unless prescribed' }, care: 'Only worth taking if a blood test shows you are low. Too much is harmful, and it is dangerous for children.', careSrc: pm('32650997') },
  C3540037: { does: 'Builds bone, and carries the signal that makes muscles contract and nerves fire.',
    uses: [['Preventing fractures', 'none', 'Supplements did not lower fractures in older adults living at home.', '29279934', 2017]],
    dose: { lo: 1000, hi: 1200, unit: 'mg', kind: 'Recommended intake', food: true, text: 'This is your total for the day, and most of it usually comes from food.', src: ODS('Calcium') }, max: { v: 2500, unit: 'mg', src: ODS('Calcium'), text: 'a day, or 2,000 mg over age 50' }, care: 'Take 500 mg or less at a time. Keep it away from iron and thyroid medicine.' },
  C2349136: { does: 'An antioxidant needed to build collagen, and to absorb iron from plant foods.',
    uses: [['Colds', 'some', 'Regular use shortened colds a little. It did not stop most people catching them.', '23440782', 2013]],
    dose: { lo: 200, hi: 2000, unit: 'mg', text: 'Trials used at least 200 mg a day, taken regularly.', src: '23440782' }, max: { v: 2000, unit: 'mg', src: ODS('VitaminC'), text: 'a day for adults' }, care: 'Large doses can cause diarrhea and stomach cramps.' },
  C0042845: { does: 'Needed to make red blood cells and to keep the coating around nerves healthy.',
    uses: [['B12 deficiency', 'good', 'High daily oral doses worked as well as injections in small trials.', '16034940', 2005], ['Mood and thinking without deficiency', 'none', 'Pooled trials found it was likely ineffective.', '33809274', 2021]],
    dose: { lo: 1000, hi: 2000, unit: 'mcg', text: 'These are doses for treating deficiency. The everyday need is about 2.4 mcg.', src: '16034940' }, care: 'Vegans, older adults and people on metformin are the most likely to run low.' },
  C0042878: { does: 'Switches on the proteins that clot blood and the ones that hold calcium in bone.',
    uses: [['Bone loss after menopause', 'some', 'MK-7 for 3 years helped slow bone loss in healthy women after menopause.', '23525894', 2013]],
    dose: { lo: 180, hi: 180, unit: 'mcg', text: 'The dose of MK-7 used in the 3-year trial.', src: '23525894' }, care: 'Do not start, stop or change it if you take warfarin without asking your doctor.' },
  C0076380: { does: 'An amino acid from tea that looks like glutamate, a brain signal that excites nerve cells.',
    uses: [['Stress and anxiety', 'some', '200 to 400 mg a day may ease stress in stressful conditions.', '31758301', 2020], ['Sleep quality', 'some', 'People rated their sleep better, though many trials mixed it with other ingredients.', '40056718', 2025]],
    dose: { lo: 200, hi: 400, unit: 'mg', text: 'A day, in the stress trials.', src: '31758301' }, care: 'It may add to the effect of blood pressure medicines and sedatives.' },
  C0006644: { does: 'Blocks adenosine, the brain signal that builds up through the day and makes you feel sleepy.',
    uses: [['Exercise performance', 'good', '3 to 6 mg per kg of body weight, about an hour before, improved performance.', '33388079', 2021], ['Sleep', 'none', 'Cut sleep by 45 minutes on average across 24 studies.', '36870101', 2023]],
    dose: { lo: 210, hi: 400, unit: 'mg', text: '3 to 6 mg per kg is about 210 to 420 mg for someone who weighs 70 kg (154 lb).', src: '33388079' }, max: { v: 400, unit: 'mg', src: 'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much', text: 'a day for most adults' }, care: 'Coffee, tea and energy drinks all count toward the total.' },
  C2698186: { does: 'A herb that appears to lower the stress hormone cortisol. How it works in people is not settled.',
    uses: [['Stress', 'some', 'Pooled trials found less stress at 300 to 600 mg a day.', '36017529', 2022], ['Sleep', 'some', 'A small benefit, clearer at 600 mg a day or more for 8 weeks or longer.', '34559859', 2021]],
    dose: { lo: 300, hi: 600, unit: 'mg', text: 'Of extract a day, in the stress trials.', src: '36017529' }, care: 'Rare cases of liver injury are reported. Avoid it in pregnancy, or with thyroid or autoimmune conditions.', careSrc: NC('ashwagandha') },
  C0025219: { does: 'The hormone your brain releases in the dark to tell your body it is night.',
    uses: [['Falling asleep', 'some', 'Effects are modest. People fell asleep sooner and slept longer, peaking at about 4 mg.', '38888087', 2024]],
    dose: { lo: 2, hi: 4, unit: 'mg', text: 'The analysis suggests 4 mg, taken 3 hours before bed, may work better than 2 mg at bedtime.', src: '38888087' }, care: 'Short-term use looks safe for most people. Long-term safety is not well studied.', careSrc: NC('melatonin-what-you-need-to-know') },
  C1883555: { does: 'Milk protein that is quick to digest and rich in leucine, the amino acid that signals muscle to build.',
    uses: [['Muscle with strength training', 'good', 'Extra protein helped until total intake reached about 1.6 g per kg a day. More added nothing.', '28698222', 2018]],
    dose: { lo: 20, hi: 40, unit: 'g', text: 'A serving. Your daily total from all food matters more: 1.4 to 2.0 g per kg if you exercise.', src: '28642676' }, care: 'It only helps if your food falls short of the daily total.' },
  C0056077: { does: 'Carries electrons inside mitochondria, the step where cells make most of their energy.',
    uses: [['Fatigue', 'some', 'Lowered fatigue scores in pooled trials, more with higher doses and longer use.', '36091835', 2022], ['Blood pressure', 'some', '100 to 200 mg a day gave the biggest drop in people with heart or metabolic disease.', '36130103', 2022]],
    dose: { lo: 100, hi: 200, unit: 'mg', text: 'A day, in the blood pressure analysis.', src: '36130103' }, care: 'It may make warfarin work less well.' },
  C0010467: { does: 'The yellow compound in turmeric. It dampens several of the signals that drive inflammation.',
    uses: [['Knee arthritis pain', 'some', 'Eased pain, and 1,000 mg or more a day worked no better than less.', '34537344', 2021], ['Inflammation markers', 'early', 'Lowered markers in rheumatoid arthritis and ulcerative colitis, in few studies.', '34478838', 2021]],
    dose: { lo: 250, hi: 1500, unit: 'mg', text: 'A day for 8 to 12 weeks.', src: '34478838' }, care: 'Some products have been linked to liver injury. It may be unsafe in pregnancy.', careSrc: NC('turmeric') },
  'x-black-seed-nigella-sativa': { does: 'Seed oil containing thymoquinone, which acts as an antioxidant in lab studies.',
    uses: [['Blood sugar in type 2 diabetes', 'some', 'Lowered fasting sugar and HbA1c in pooled trials.', '29154069', 2017], ['Cholesterol', 'some', 'Lowered total and LDL cholesterol in the same trials.', '29154069', 2017]],
    dose: { lo: 1, hi: null, unit: 'g', text: 'Gains in insulin resistance and weight showed with more than 8 weeks or more than 1 g a day.', src: '36034891' }, care: 'It can lower blood sugar, so take care if you use diabetes medicine.' },
  C0001047: { does: 'Supplies cysteine, which your body uses to make glutathione, its main antioxidant. It also thins mucus.',
    uses: [['Chronic bronchitis', 'good', 'Regular use cut flare-ups.', '26324807', 2015], ['Psychiatric conditions', 'early', 'Promising in some, but larger trials are needed.', '25957927', 2015]],
    dose: { lo: 600, hi: 1200, unit: 'mg', text: '600 mg a day for chronic bronchitis, and 1,200 mg or more when airways are also narrowed.', src: '26324807' }, care: 'Nausea is the common side effect. Ask first if you have asthma.' },
  'x-rhodiola-rosea': { does: 'A herb thought to act on the stress response. The mechanism in people is not settled.',
    uses: [['Mental fatigue', 'early', 'Some trials helped, but a review found flaws that limit what they can show.', '22643043', 2012], ['Endurance', 'some', 'Pooled trials found gains, larger above 600 mg a day.', '41080184', 2025]],
    dose: { lo: 576, hi: 600, unit: 'mg', text: 'One trial of 60 people used 576 mg of extract a day. Treat this as a rough guide.', src: '19016404' }, care: 'It can cause dizziness and a dry mouth.', careSrc: NC('rhodiola') },
  'x-lion-s-mane': { does: 'A mushroom whose compounds raise nerve growth factor in lab studies. That is not shown in people.',
    uses: [['Mild memory problems', 'early', 'One small trial found gains over 16 weeks.', '18844328', 2009], ['Focus in young adults', 'early', 'In 41 adults, one dose sped up a single attention test.', '38004235', 2023]],
    dose: { lo: 1.8, hi: 3, unit: 'g', text: 'Of powder a day, in these two small trials.', src: '18844328' }, care: 'Avoid it if you are allergic to mushrooms.' },
  C0039350: { does: 'An amino acid that helps control calcium and fluid balance in heart, muscle and nerve cells.',
    uses: [['Endurance', 'some', 'A single dose gave a small to moderate boost, and larger doses did no better.', '29546641', 2018], ['Blood pressure', 'some', 'Lowered systolic pressure in pooled trials.', '39148075', 2024]],
    dose: { lo: 1, hi: 6, unit: 'g', text: 'A day, in the endurance trials.', src: '29546641' }, care: 'Pooled trials found no significant side effects compared with placebo.', careSrc: pm('39148075') },
  C0041485: { does: 'The raw material your brain uses to make dopamine and noradrenaline.',
    uses: [['Thinking under stress', 'some', 'Helps in short, stressful or demanding tasks, when those brain chemicals are run down.', '26424423', 2015], ['Exercise', 'none', '150 mg per kg did not improve cycling in the heat.', '24389518', 2014]],
    dose: null, doseText: 'No settled dose. Exercise trials used 25 to 150 mg per kg and found no gain.', doseSrc: '12381742', care: 'Avoid it with MAOI antidepressants. Ask first if you take thyroid medicine.' },
  C0005117: { does: 'A plant compound that switches on AMPK, the sensor cells use when energy is low.',
    uses: [['Cholesterol and triglycerides', 'some', 'Lowered both in pooled trials.', '36313096', 2022], ['Type 2 diabetes', 'some', 'Lowered blood sugar in pooled trials.', '36467075', 2022]],
    dose: { lo: 1, hi: 1.8, unit: 'g', text: '1 g a day for cholesterol and weight, 1.8 g for insulin.', src: '36313096' }, care: 'It changes how many medicines are broken down. Avoid it in pregnancy and while breastfeeding.' },
  C1119918: { does: 'A root whose ginsenosides act on stress hormones and blood vessels in lab studies.',
    uses: [['Memory', 'early', 'A small gain in memory, and none in attention or overall thinking.', '39474788', 2024], ['Fatigue during cancer', 'some', 'Eased fatigue in several trials, but too few to make it standard care.', '32691627', 2021]],
    dose: { lo: 400, hi: 3000, unit: 'mg', text: 'In the fatigue trials: 400 mg Asian, 2,000 mg American, 3,000 mg Korean.', src: '32691627' }, care: 'Trouble sleeping is the most common side effect.', careSrc: NC('asian-ginseng') },
};
export const about = x => x && (E[x.id] || P[x.id] || E[x.parent] || P[x.parent]) || null;
const MG = { mg: 1, g: 1000, mcg: .001 };
const to = (v, a, b) => a === b ? v : MG[a] && MG[b] ? v * MG[a] / MG[b] : a === 'mcg' && b === 'IU' ? v * 40 : null; // 1 mcg of vitamin D is 40 IU
const f = v => (+v.toFixed(2)).toLocaleString();
export const span = d => d.hi == null ? `${f(d.lo)} ${d.unit} or more` : d.hi === d.lo ? `${f(d.lo)} ${d.unit}` : `${f(d.lo)} to ${f(d.hi)} ${d.unit}`;
// Where someone's own dose sits against the studies and the upper limit.
export function rate(x) {
  const a = about(x), d = a?.dose; if (!d) return null;
  const v = x.dose == null || x.dose === '' ? null : to(+x.dose, x.unit, d.unit), max = a.max ? a.max.v : null, what = d.kind ? 'the recommended intake' : 'the studied dose';
  const o = { v, max, d, state: 'none', text: x.dose == null ? 'Add your dose to compare it' : `Use ${d.unit} to compare your dose` };
  if (v == null) return o;
  if (max && v > max) return { ...o, state: 'over', text: 'Above the upper limit' };
  if (v < d.lo * .85) return { ...o, state: 'below', text: d.food ? `Below ${what}, but food counts too` : `Below ${what}` };
  if (d.hi != null && v > d.hi * 1.15) return { ...o, state: 'above', text: `Above ${what}` };
  return { ...o, state: 'in', text: d.kind ? 'Matches the recommended intake' : 'In the studied range' };
}
