// Peptides: what is known, how well it was tested in people, and where each one stands with the FDA.
// No doses are given for unapproved peptides, because none has been established. Checked in December 2026.
import { EXP, PLACE, GROUPS } from './experimental.js';
const FDA = 'https://www.fda.gov/drugs/human-drug-compounding/certain-bulk-drug-substances-use-compounding-may-present-significant-safety-risks';
const HHS = 'https://www.raps.org/resource/hhs-will-permit-compounding-of-six-peptides-ahead-of-formal-rulemaking.html', SPORT = 'https://www.usada.org/spirit-of-sport/athlete-advisory-2027-prohibited-list/';
export const label = id => `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${id}`;
export const LABEL = { sema: label('27f15fac-7d98-4114-a2ec-92494a91da98'), tirz: label('0818426a-53eb-4db7-9609-bbae1e7a3964'), zep: label('487cd7e7-434c-4925-99fa-aa80b1cc776b'), lira: label('0450d8a2-a88e-4849-9788-ed4f5246f223'), tesa: label('3d783378-b02d-4f19-99dd-0fc91a042224'), brem: label('f1d0c1b5-2f39-4bad-a6a4-0066e3ad5dcf'), fda: FDA };
const RX = 'FDA approved, by prescription.', SIX = 'Not FDA approved. Since October 2026, US pharmacies may prepare it for a patient with a prescription while rules are decided.', NO = 'Not FDA approved.';
const none = { dose: null, doseText: 'No safe or effective dose has been established in people.', doseSrc: FDA };
const rx = src => ({ dose: null, doseText: 'Your prescriber sets the dose and raises it in steps.', doseSrc: src });
export const P = {
  C3885068: { status: RX, does: 'Copies GLP-1, a gut hormone. It slows the stomach, lowers appetite and helps release insulin when blood sugar is high.',
    uses: [['Weight loss', 'good', 'Drugs of this type took off about 9 kg more than placebo in pooled trials.', '40685589', 2025], ['Keeping it off after stopping', 'none', 'A year after stopping, people had regained two-thirds of what they lost.', '35441470', 2022]], ...rx(LABEL.sema), care: 'Get help for severe stomach pain, which can mean pancreatitis. Low blood sugar is a risk with insulin or sulfonylureas.', careSrc: LABEL.sema },
  'x-p-tirzepatide': { status: RX, does: 'Copies two gut hormones, GLP-1 and GIP. It lowers appetite, slows the stomach and helps insulin work.',
    uses: [['Weight loss', 'good', 'Beat single-hormone drugs such as semaglutide in a comparison of trials.', '39305981', 2024]], ...rx(LABEL.tirz), care: 'Get help for severe stomach pain, which can mean pancreatitis. It can change how well other pills are absorbed.', careSrc: LABEL.tirz },
  C1456408: { status: RX, does: 'Copies GLP-1, a gut hormone that lowers appetite and helps release insulin.',
    uses: [['Weight loss', 'good', 'Drugs of this type took off about 9 kg more than placebo in pooled trials.', '40685589', 2025]], ...rx(LABEL.lira), care: 'Get help for severe stomach pain, which can mean pancreatitis. Low blood sugar is a risk with insulin or sulfonylureas.', careSrc: LABEL.lira },
  'x-p-retatrutide': { status: NO + ' It is still in trials.', does: 'Acts on three hormone receptors: GLP-1, GIP and glucagon.',
    uses: [['Weight loss', 'good', 'About 11 kg more than placebo in pooled trials, with the most side effects of the drugs compared.', '40685589', 2025]], dose: null, doseText: 'Trial doses are set and monitored by study doctors. There is no approved dose.', doseSrc: '40685589', care: 'Anything sold outside a trial is unapproved, so what is in the vial is not checked.' },
  'x-p-tesamorelin': { status: RX + ' Only for excess belly fat in people with HIV.', does: 'Tells the pituitary gland to release your own growth hormone, which raises IGF-1.',
    uses: [['Belly fat in people with HIV', 'good', 'Lowered liver fat and waist size and added about 1.4 kg of lean mass in pooled trials.', '41545261', 2026]], ...rx(LABEL.tesa), care: 'Not for anyone with active cancer. IGF-1 needs monitoring. Joint and muscle pain are common.', careSrc: LABEL.tesa },
  'x-p-bremelanotide': { status: RX + ' Only for low sexual desire in women before menopause.', does: 'Acts on melanocortin receptors in the brain that are involved in sexual desire.',
    uses: [['Low sexual desire', 'some', 'Approved for women before menopause. The label says how long each dose works is unknown.', LABEL.brem, 2019]], ...rx(LABEL.brem), care: 'It raises blood pressure for up to 12 hours. Avoid it if you have heart disease or uncontrolled blood pressure.', careSrc: LABEL.brem },
  'x-p-bpc-157': { status: SIX, does: 'A lab-made peptide based on one found in stomach juice. In animals it speeds tendon, muscle and gut healing.',
    uses: [['Tendon and muscle injuries', 'early', 'Of 36 studies, 35 were in animals or cells. In the one human study, 7 of 12 people with knee pain felt better after an injection.', '40756949', 2025]], ...none, care: 'There is no clinical safety data in people. Quality of unregulated products is a known problem.', careSrc: '40756949' },
  'x-p-tb-500': { status: SIX, does: 'A fragment of thymosin beta-4, a protein cells use to move and repair tissue.',
    uses: [['Injury healing', 'untested', 'The FDA found no human data for this fragment. The full protein was tolerated for 10 days in healthy volunteers.', '34346165', 2021]], ...none, care: 'The full protein promoted tumors in some lab models. Avoid it if you have or had cancer.', careSrc: '43172617' },
  'x-p-ghk-cu': { status: NO + ' Skin creams are sold as cosmetics.', does: 'A small copper-carrying peptide found in blood. It signals skin cells to rebuild collagen.',
    uses: [['Skin firmness and fine lines', 'early', 'Creams improved skin in small cosmetic studies.', '26236730', 2015]], dose: null, doseText: 'No dose is established. The skin studies used creams, not injections.', doseSrc: FDA, care: 'Human safety data for injections is limited.', careSrc: FDA },
  'x-p-cjc-1295': { status: NO, does: 'A long-lasting copy of the hormone that tells your pituitary to release growth hormone.',
    uses: [['Raising growth hormone', 'some', 'In healthy adults, one injection raised IGF-1 for 9 to 11 days. Whether that builds muscle or helps recovery was not tested.', '16352683', 2006]], ...none, care: 'The FDA lists serious reactions, including a faster heartbeat and widened blood vessels.', careSrc: FDA },
  'x-p-ipamorelin': { status: NO, does: 'Copies ghrelin’s signal to release growth hormone, without raising cortisol in animals.',
    uses: [['Muscle or recovery', 'untested', 'It released growth hormone in lab and animal tests. No trial shows a benefit for training.', '9849822', 1998]], ...none, care: 'The FDA notes serious events, including deaths, in a study that gave it by vein.', careSrc: FDA },
  'x-p-sermorelin': { status: 'Not a current FDA-approved product.', does: 'A copy of the first part of the hormone that tells your pituitary to release growth hormone.',
    uses: [['Growth hormone deficiency in children', 'some', 'Daily injections helped some children grow.', '18031173', 1999]], dose: null, doseText: 'Studied in children with a deficiency. No dose is established for healthy adults.', doseSrc: '18031173', care: 'Flushing and pain where it is injected are the most common side effects.', careSrc: '18031173' },
  'x-p-aod-9604': { status: NO, does: 'A fragment of growth hormone, designed to act on fat.',
    uses: [['Fat loss', 'none', 'No published trial we found shows a benefit in people.', FDA, 2026]], ...none, care: 'The FDA found little or no safety information.', careSrc: FDA },
  'x-p-mots-c': { status: SIX, does: 'A peptide your own mitochondria make. Muscles make more of it when you exercise.',
    uses: [['Physical performance', 'untested', 'Injections improved running in mice. In people, only the natural rise from exercise was measured.', '33473109', 2021]], ...none, care: 'The FDA found no human data for it by any route.', careSrc: FDA },
  'x-p-semax': { status: SIX, does: 'A fragment of a pituitary hormone. It raises BDNF, a protein that helps brain cells grow.',
    uses: [['Recovery after a stroke', 'early', 'In 110 patients, it raised BDNF and sped up recovery in daily tasks.', '29798983', 2018], ['Focus in healthy people', 'untested', 'We found no good trial.', FDA, 2026]], ...none, care: 'The FDA found little or no safety information.', careSrc: FDA },
  'x-p-selank': { status: NO, does: 'A copy of an immune peptide called tuftsin, developed in Russia for anxiety.',
    uses: [['Anxiety', 'early', 'A 14-day study in people with anxiety disorders reported changes in immune signals. Good trials of how people felt are missing.', '18577961', 2008]], ...none, care: 'The FDA lacks important safety information on it.', careSrc: FDA },
  'x-p-epitalon': { status: SIX, does: 'Four amino acids modeled on a pineal gland extract. It switches on telomerase in cells.',
    uses: [['Aging and sleep', 'untested', 'It lengthened telomeres in lab-grown cells, including cancer cells.', '40908429', 2025]], ...none, care: 'Longer telomeres also help cancer cells survive. Avoid it if you have or had cancer.', careSrc: '40908429' },
  'x-p-kpv': { status: SIX, does: 'The last three amino acids of a hormone that calms inflammation.',
    uses: [['Gut inflammation', 'untested', 'It eased colitis in rats.', '34547895', 2021]], ...none, care: 'The FDA found no human data for it by any route.', careSrc: FDA },
  'x-p-dsip': { status: NO, does: 'A peptide named for deep sleep, after early animal experiments.',
    uses: [['Insomnia', 'none', 'In 16 people with insomnia, effects were weak. The authors did not expect it to be useful.', '1299794', 1992]], ...none, care: 'The FDA found no safety information for it.', careSrc: FDA },
  C0076612: { status: NO + ' Approved in some other countries.', does: 'A thymus hormone that helps immune cells mature and respond.',
    uses: [['Immune support in serious illness', 'some', 'Well tolerated across more than 30 trials, mostly in patients with infections or cancer.', '38308608', 2024]], dose: null, doseText: 'Trials were in patients under medical care. No dose is established for healthy people.', doseSrc: '38308608', care: 'Ask your doctor first if you have an autoimmune condition or take immune-suppressing medicine.' },
  'x-p-melanotan-ii': { status: NO, does: 'Acts on the receptors that darken skin.',
    uses: [['Tanning', 'untested', 'Unsafe. See the warning below.', FDA, 2026]], ...none, care: 'Case reports describe melanoma, brain swelling and dangerous overstimulation after use. Please do not use it.', careSrc: FDA },
};
for (const { id, name, alt, ...x } of EXP) P[id] = x;
for (const x of Object.values(P)) { x.pep = true; if (x !== P.C3885068 && x !== P.C1456408 && x !== P['x-p-tirzepatide'] && x !== P['x-p-bremelanotide'] && x.group !== 'skin') x.sport = SPORT; x.statusSrc ||= x.status === SIX ? HHS : x.careSrc?.startsWith('https') ? x.careSrc : ''; }
export const isPeptide = x => !!(P[x.id] || P[x.parent]);
// Entries the library lacks, and extra names for the ones it has.
export const NEW = [['x-p-tirzepatide', 'Tirzepatide', 'Mounjaro|Zepbound|GLP-1'], ['x-p-retatrutide', 'Retatrutide', 'GLP-1'], ['x-p-bpc-157', 'BPC-157', 'Body protection compound|BPC 157|bpc157'], ['x-p-tb-500', 'TB-500', 'Thymosin beta-4 fragment|TB500|TB 500|TB4'], ['x-p-ghk-cu', 'GHK-Cu', 'Copper peptide|GHK'], ['x-p-cjc-1295', 'CJC-1295', 'CJC 1295|Mod GRF'], ['x-p-ipamorelin', 'Ipamorelin', ''], ['x-p-sermorelin', 'Sermorelin', 'GHRH 1-29'], ['x-p-tesamorelin', 'Tesamorelin', 'Egrifta'], ['x-p-aod-9604', 'AOD-9604', 'AOD9604'], ['x-p-mots-c', 'MOTS-c', 'MOTSc'], ['x-p-semax', 'Semax', ''], ['x-p-selank', 'Selank', ''], ['x-p-epitalon', 'Epitalon', 'Epithalon'], ['x-p-kpv', 'KPV', ''], ['x-p-dsip', 'DSIP', 'Delta sleep-inducing peptide|Emideltide'], ['x-p-bremelanotide', 'Bremelanotide', 'PT-141|PT 141|Vyleesi'], ['x-p-melanotan-ii', 'Melanotan II', 'Melanotan 2|MT-2'], ...EXP.filter(x => x.id.startsWith('x-p-')).map(x => [x.id, x.name, x.alt])];
export const ALSO = { C3885068: 'Wegovy|Rybelsus|GLP-1', C1456408: 'GLP-1', C0076612: 'Thymosin alpha-1|TA1', C0966140: 'Davunetide|NAP', C0030095: 'Oxytocin nasal spray' };
// Everything experimental, sorted into groups with the best-tested first.
const RANK = ['good', 'some', 'early', 'none', 'untested'], best = id => Math.min(...P[id].uses.map(u => RANK.indexOf(u[1])));
export const LAB = Object.keys(GROUPS).map(g => [g, [...Object.keys(PLACE).filter(id => PLACE[id] === g), ...EXP.filter(x => x.group === g).map(x => x.id)].sort((a, b) => best(a) - best(b))]);
