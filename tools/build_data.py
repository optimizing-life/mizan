"""Builds data/index.json and data/i/<id>.json from the open SUPP.AI data.

Usage: python3 build_data.py <folder holding the two clones> <output data folder>
  git clone https://github.com/lucylw/supp-ai-extracted-sdi-data   (MIT)
  git clone https://github.com/allenai/supp-ai-data                (Apache 2.0)
"""
import collections, json, os, re, sys

src, out = sys.argv[1], sys.argv[2]
load = lambda p: json.load(open(os.path.join(src, p), encoding="utf-8"))
sent = load("supp-ai-extracted-sdi-data/sentence_dict.json")
papers = load("supp-ai-extracted-sdi-data/paper_metadata.json")
clusters = load("supp-ai-data/data/cui_clusters.json")
preferred = load("supp-ai-data/data/preferred_names.json")
S, D = clusters["supplements"], clusters["drugs"]

# Readable names for the entries people search for most.
RENAME = {
    "C2698186": "Ashwagandha", "C0376520": "Iron", "C3540037": "Calcium", "C0076380": "L-Theanine",
    "C3531686": "Ginkgo biloba", "C0015689": "Omega-3 fatty acids", "C0016157": "Fish oil",
    "C0001047": "NAC (N-acetylcysteine)", "C0000578": "5-HTP (5-hydroxytryptophan)",
    "C0040165": "Levothyroxine (thyroxine)", "C0056077": "CoQ10 (coenzyme Q10)", "C0077524": "Turmeric extract",
    "C1883555": "Whey protein isolate", "C0813171": "St. John's wort",
}
# Same substance stored twice in the source: fold the second into the first.
FOLD = {"C2346927": "C0024467"}
zinc = [k for k, v in list(S.items()) + list(D.items()) if v["preferred_name"].lower() == "zinc"]
if zinc: FOLD["C2346521"] = zinc[0]
else: RENAME["C2346521"] = "Zinc"

# Sold as supplements but absent from the source. Listed by name, with no mined records.
EXTRA = """Rhodiola rosea|golden root;Black seed (Nigella sativa)|kalonji, black cumin, habbat al-barakah, nigella;Lion's mane|Hericium erinaceus;Shilajit|mumijo;Bacopa monnieri|brahmi;Cordyceps|Cordyceps militaris;Reishi|Ganoderma lucidum;Chaga|Inonotus obliquus;Turkey tail|Trametes versicolor;Maitake|Grifola frondosa;Shiitake|Lentinula edodes;Alpha-GPC|choline alfoscerate;Uridine monophosphate|UMP;Magnesium L-threonate|Magtein;Magnesium glycinate|magnesium bisglycinate;Magnesium citrate|;Magnesium malate|;Zinc picolinate|;Zinc bisglycinate|;Tongkat ali|Eurycoma longifolia, longjack;Fadogia agrestis|;Maca|Lepidium meyenii;Mucuna pruriens|velvet bean;Tribulus terrestris|;Fenugreek|Trigonella, hulba, methi;Holy basil|tulsi;Gotu kola|Centella asiatica;Schisandra|;Eleuthero|Siberian ginseng;Astragalus|;Moringa|;Spirulina|;Chlorella|;Phenylpiracetam|;Piracetam|;Aniracetam|;Noopept|;Sulbutiamine|;Huperzine A|;Vinpocetine|;Citicoline|CDP-choline, Cognizin;Beta-alanine|;Citrulline malate|;HMB|beta-hydroxy beta-methylbutyrate;Betaine anhydrous|TMG, trimethylglycine;Agmatine sulfate|;Collagen peptides|hydrolyzed collagen;Casein protein|;Pea protein|;BCAA|branched-chain amino acids;EAA|essential amino acids;Electrolyte mix|;Psyllium husk|isabgol;Inulin|;Probiotic (Lactobacillus)|;Probiotic (Bifidobacterium)|;Saccharomyces boulardii|;Apigenin|;Valerian root|;Passionflower|;Lemon balm|Melissa officinalis;Chamomile|;Kava|;Lavender oil capsule|Silexan;Saffron extract|Crocus sativus;Inositol|myo-inositol;NMN|nicotinamide mononucleotide;Nicotinamide riboside|NR;Pterostilbene|;Fisetin|;Spermidine|;Urolithin A|;PQQ|pyrroloquinoline quinone;Astaxanthin|;Lutein|;Zeaxanthin|;Sulforaphane|broccoli sprout extract;Grape seed extract|;Pine bark extract|Pycnogenol;Green tea extract|;Elderberry|Sambucus;Echinacea|;Andrographis|;Oregano oil|;Garlic extract|;Ginger root|;Cinnamon|Ceylon cinnamon;Boswellia|frankincense;Bromelain|;Quercetin phytosome|;Glucosamine|;Chondroitin|;MSM|methylsulfonylmethane;Hyaluronic acid|;SAMe|S-adenosylmethionine;DHEA|;Vitamin K2 (MK-7)|menaquinone-7;Vitamin D3|cholecalciferol;Methylcobalamin|vitamin B12;L-methylfolate|5-MTHF;P-5-P|pyridoxal 5-phosphate;Benfotiamine|;B-complex|;Multivitamin|;Prenatal vitamin|;Iodine (kelp)|;Selenium|;Chromium picolinate|;Boron|;Molybdenum|;Manganese|;Lithium orotate|;Krill oil|;Cod liver oil|;Algal oil DHA|;Flaxseed oil|;Evening primrose oil|;Borage oil|;MCT oil|;CLA|conjugated linoleic acid;L-carnitine|;Acetyl-L-carnitine|ALCAR;D-ribose|;Red yeast rice|;Olive leaf extract|;Milk thistle|silymarin;Artichoke extract|;Dandelion root|;Saw palmetto|;Stinging nettle|;Pygeum|;Vitex|chasteberry;Dong quai|;Black cohosh|;Red clover|;Red raspberry leaf|;Yohimbine|;Synephrine|bitter orange;Garcinia cambogia|;Forskolin|Coleus forskohlii;Guarana|;Yerba mate|;Kratom|;CBD|cannabidiol;Beetroot powder|;Tart cherry extract|;Activated charcoal|;Digestive enzymes|;Lactase|;Betaine HCl|;Bee propolis|;Royal jelly|;Manuka honey|;Sea moss|Irish moss;Wheatgrass|;Colostrum|;Glutathione (liposomal)|;Palmitoylethanolamide|PEA;Dihydroberberine|;Gymnema|;Bitter melon|;Bilberry|;Eyebright|;Horny goat weed|icariin;Ecdysterone|;Turkesterone|;Creatine HCl|;Dileucine|;Paraxanthine|;Theacrine|;Dynamine|methylliberine;Sodium bicarbonate|;Potassium citrate|;Deer antler velvet|;Miswak|;Senna|sanna makki;Costus|qust al-hindi"""

# Forms that must also be checked against the parent substance, matched on name.
PARENTS = [
    (r"^magnesium\b", "Magnesium"), (r"^zinc\b", "Zinc"), (r"^calcium (carbonate|citrate|gluconate|lactate|phosphate|chloride|acetate|malate)", "Calcium"),
    (r"^(ferrous|ferric|iron|heme iron)\b", "Iron"), (r"^copper\b", "Copper"), (r"^creatine\b", "Creatine"),
    (r"^(vitamin d3|cholecalciferol$|ergocalciferol)", "Vitamin D"), (r"^(vitamin k2|vitamin k 1|phytonadione|menaquinone)", "Vitamin K"),
    (r"^(ascorbate|sodium ascorbate|calcium ascorbate)$", "Vitamin C"), (r"tocopherol", "Vitamin E"),
    (r"^(krill oil|cod liver oil|algal oil|fish oil)", "Omega-3 fatty acids"), (r"^(guarana|yerba mate|anhydrous caffeine)", "Caffeine"),
    (r"^(l-methylfolate)", "Folic Acid"), (r"^(p-5-p)", "Vitamin B 6"), (r"^methylcobalamin", "Vitamin B 12"),
    (r"^(suntheanine)", "L-Theanine"), (r"^(turmeric|curcuma longa)", "Curcumin"), (r"^dihydroberberine|^berberine h", "Berberine"),
    (r"^quercetin p", "Quercetin"), (r"^acetyl-l-carnitine", "Carnitine"), (r"^garlic extract", "Garlic"), (r"^green tea extract", "Epigallocatechin Gallate"),
    (r"^glutathione \(", "Glutathione"), (r"^red yeast rice", "Lovastatin"),
]
MORE_NAMES = {"C0015011": ["birth control pill", "oral contraceptive"]}

for name, extra in (("Amphetamine", ["Adderall"]), ("Diphenhydramine", ["Benadryl"])):
    for t in (S, D):
        for cid, v in t.items():
            if v["preferred_name"] == name: MORE_NAMES[cid] = extra

name_of, kind, members = {}, {}, {}
for table, k in ((S, "s"), (D, "d")):
    for cid, v in table.items():
        cid2 = FOLD.get(cid, cid)
        members[cid] = cid2
        if cid == cid2:
            name_of[cid] = RENAME.get(cid) or preferred.get(cid) or v["preferred_name"]
            kind[cid] = "s" if cid in FOLD.values() or v["preferred_name"] in ("Curcumin", "Silymarin", "Cannabidiol", "Zinc Oxide") else k

for table in (S, D):
    for cid, v in table.items():
        for m in v["members"]: members.setdefault(m, FOLD.get(cid, cid))

HUMAN = re.compile(r"\b(patients?|volunteers?|healthy (men|women|subjects|adults)|participants|humans?|clinical trial|randomi[sz]ed|placebo|case report)\b", re.I)
KEY = re.compile(r"\b(interact|bioavailab|pharmacokinetic|absorption|plasma concentration|inhibit|increase|decrease|reduc|enhanc|synerg|potentiat|toxic|bleeding|co-?administ)", re.I)

merged, dropped = collections.defaultdict(list), 0
for pair, ev in sent.items():
    a, b = pair.split("-")
    a, b = members.get(a), members.get(b)
    if not a or not b or a == b or "s" not in (kind[a], kind[b]):
        dropped += 1; continue
    merged[tuple(sorted((a, b)))] += ev

per = collections.defaultdict(list)
for (a, b), ev in merged.items():
    seen, best = set(), []
    human = 0
    for e in ev:
        t = " ".join(e["sentence"].split())
        h = bool(HUMAN.search(t))
        if e["paper_id"] not in seen: human += h
        seen.add(e["paper_id"])
        p = papers.get(e["paper_id"], {})
        best.append((h * 2 + bool(KEY.search(t)) + (0.5 if len(t) < 280 else 0), p.get("year") or 0, t, p.get("pmid")))
    best.sort(key=lambda x: (-x[0], -x[1]))
    picks, used = [], set()
    for _, y, t, pm in best:
        if pm in used: continue
        used.add(pm)
        picks.append([t if len(t) <= 300 else t[:297].rsplit(" ", 1)[0] + " ...", y or None, pm])
        if len(picks) == 2: break
    row = [len(seen), human, picks]
    if kind[a] == "s": per[a].append([b] + row)
    if kind[b] == "s": per[b].append([a] + row)

deg = collections.Counter()
for (a, b) in merged: deg[a] += 1; deg[b] += 1
os.makedirs(os.path.join(out, "i"), exist_ok=True)
for cid, rows in per.items():
    rows.sort(key=lambda r: (-r[2], -r[1]))
    json.dump(rows, open(os.path.join(out, "i", cid + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

entries = []
for cid, nm in name_of.items():
    if kind[cid] == "d" and not deg[cid]: continue
    v = S.get(cid) or D.get(cid)
    alt = MORE_NAMES.get(cid, []) + [v["preferred_name"]] + v["tradenames"] + sorted(v["synonyms"], key=len)[:10]
    seen, syn = {nm.lower()}, []
    for x in alt:
        if x.lower() not in seen and len(x) < 45: seen.add(x.lower()); syn.append(x)
    entries.append([cid, nm, kind[cid], deg[cid], "|".join(syn)])
have = {e[1].lower() for e in entries}
added = 0
for line in EXTRA.split(";"):
    nm, alt = line.strip().split("|")
    if nm.lower() in have: continue
    slug = "x-" + re.sub(r"[^a-z0-9]+", "-", nm.lower()).strip("-")
    entries.append([slug, nm, "s", 0, "|".join(a.strip() for a in alt.split(",") if a.strip())]); added += 1
by_name = {}
for e in sorted(entries, key=lambda e: e[3]): by_name[e[1].lower()] = e[0]
unlinked = set()
for e in entries:
    e.append("")
    for rx, parent in PARENTS:
        if re.search(rx, e[1], re.I):
            pid = by_name.get(parent.lower())
            if not pid: unlinked.add(parent)
            elif pid != e[0]: e[5] = pid
            break
print("parents not found:", unlinked, "linked:", sum(bool(e[5]) for e in entries))
entries.sort(key=lambda e: -e[3])
meta = {"supplements": sum(e[2] == "s" for e in entries), "withRecords": len(per), "drugs": sum(e[2] == "d" for e in entries),
        "pairs": len(merged), "papers": len({e["paper_id"] for ev in merged.values() for e in ev}), "latestYear": max(p["year"] or 0 for p in papers.values())}
json.dump({"meta": meta, "entries": entries}, open(os.path.join(out, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(meta, "dropped", dropped, "added", added, "zinc", zinc)
