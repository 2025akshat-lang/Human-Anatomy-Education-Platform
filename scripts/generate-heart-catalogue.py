#!/usr/bin/env python3
"""Generate the Heart catalogue, category stubs, loader and Figma prompts from
scripts/data/heart-blueprint-source.txt (the 400-feature master blueprint).
Run from the repo root:  python3 scripts/generate-heart-catalogue.py
Existing category files that already contain definitions are NEVER overwritten."""
import re, json, os, collections

SRC = "scripts/data/heart-blueprint-source.txt"
CATS = [  # code, name, file slug, first feature no, last feature no
 ("01","External heart anatomy","external-heart-anatomy",1,35),
 ("02","Pericardium","pericardium",36,55),
 ("03","Right atrium","right-atrium",56,75),
 ("04","Left atrium","left-atrium",76,95),
 ("05","Right ventricle","right-ventricle",96,115),
 ("06","Left ventricle","left-ventricle",116,135),
 ("07","Cardiac valves","cardiac-valves",136,160),
 ("08","Interatrial and interventricular septa","septa",161,175),
 ("09","Aorta","aorta",176,195),
 ("10","Pulmonary circulation","pulmonary-circulation",196,210),
 ("11","Coronary arterial system","coronary-arterial-system",211,235),
 ("12","Coronary venous system","coronary-venous-system",236,250),
 ("13","Cardiac conduction system","conduction-system",251,270),
 ("14","Cardiac nerve supply","cardiac-nerve-supply",271,285),
 ("15","Heart histology","heart-histology",286,300),
 ("16","Cardiac cellular anatomy","cardiac-cellular-anatomy",301,330),
 ("17","Sarcomere-level anatomy","sarcomere-level-anatomy",331,345),
 ("18","Cardiac blood supply microanatomy","blood-supply-microanatomy",346,360),
 ("19","Cardiac lymphatic system","cardiac-lymphatics",361,370),
 ("20","Cardiac embryology","cardiac-embryology",371,400),
]
# later duplicate -> earlier feature number it is an alias of
ALIAS = {291:40, 162:62, 163:63, 161:64, 164:125, 252:223}
# same name, different chamber -> disambiguating suffix by category
CHAMBER = {"05":" (right ventricle)", "06":" (left ventricle)"}
RENAME = {156:"Chordae tendineae (valve apparatus)"}
# already built in public/human-atlas-3d.html (heart() + openMV): feature no -> description
EXISTING = {
 56:"Receives O2-poor blood from the SVC, IVC and coronary sinus; the SA node lies in its wall. Blue chamber in the Heart cutaway.",
 76:"Receives O2-rich blood through four pulmonary veins; smooth-walled. Red chamber in the Heart cutaway.",
 96:"Thin-walled chamber that pumps O2-poor blood to the lungs at low pressure. Blue chamber in the Heart cutaway.",
 116:"Thickest-walled chamber; pumps O2-rich blood to the body at high pressure and forms the apex. Red chamber in the Heart cutaway.",
 125:"Muscular wall separating the right and left ventricles; its upper part is thin and membranous. Shown in the Heart cutaway.",
 136:"Three-cusped valve between the right atrium and right ventricle, held by chordae tendineae and papillary muscles.",
 141:"Two-cusped valve between the left atrium and left ventricle, also held by chordae tendineae.",
 145:"Semilunar valve with three cusps between the left ventricle and aorta; the coronary arteries arise just above it.",
 151:"Semilunar valve with three cusps between the right ventricle and pulmonary trunk; stops backflow into the ventricle.",
 156:"Thin tendinous cords from papillary muscles to the valve cusps; they stop the cusps from everting into the atria.",
 157:"Papillary muscles anchor the chordae tendineae to the ventricular wall. Shown as cones with cords in the Heart cutaway.",
 196:"Carries O2-poor blood from the right ventricle and divides into the right and left pulmonary arteries.",
 207:"Four veins bring O2-rich blood from the lungs to the left atrium; the only veins carrying oxygenated blood.",
 251:"Pacemaker of the heart in the right atrial wall; sets the rhythm at about 72 beats per minute. Marked in the conduction system of the Heart cutaway.",
 253:"Delays the impulse between atria and ventricles. Marked in the conduction system of the Heart cutaway.",
 255:"Conducts the impulse from the AV node into the interventricular septum before it divides into bundle branches.",
 191:"Single layer of endothelium on a basement membrane that reduces friction and stops clotting. Shown in the aorta micro view.",
 192:"Thick layer of smooth muscle and elastic fibres that controls pressure and recoils between beats. Shown in the aorta micro view.",
 193:"Outer connective tissue with collagen, vasa vasorum and nerves that anchors the vessel. Shown in the aorta micro view.",
}

def slug(s):
    return re.sub(r"-+","-",re.sub(r"[^a-z0-9]+","-",s.lower())).strip("-")

# 1. parse numbered features 1..400 in sequence (section headings reuse small numbers)
feat, nxt = {}, 1
for line in open(SRC, encoding="utf-8"):
    m = re.match(r"^\s*(\d+)\.\s+(.*\S)\s*$", line)
    if m and m.group(2) == "External Heart Anatomy":
        continue  # section heading "1." collides with feature no. 1
    if m and int(m.group(1)) == nxt:
        feat[nxt] = m.group(2); nxt += 1
assert len(feat) == 400, len(feat)

catOf = {}
for code, name, fs, a, b in CATS:
    for n in range(a, b+1): catOf[n] = code

# 2. rows
ids, rows, used = {}, [], collections.defaultdict(set)
namecount = collections.Counter(v.lower() for v in feat.values())
for n in range(1, 401):
    code = catOf[n]; name = RENAME.get(n, feat[n])
    if namecount[feat[n].lower()] > 1 and code in CHAMBER and n not in ALIAS and n not in ALIAS.values() and n not in RENAME:
        name += CHAMBER[code]
    base = f"h{code}-{slug(name)}"; sid = base; k = 2
    while sid in used[code]: sid = f"{base}-{k}"; k += 1
    used[code].add(sid); ids[n] = sid
    status = "m" if n in EXISTING else "p"
    rows.append([sid, code, name, 0, status])

cats_js = ", ".join(f'"{c}": {json.dumps(nm)}' for c,nm,_,_,_ in CATS)
os.makedirs("public/js/heart/categories", exist_ok=True)
with open("public/js/heart/heart-catalogue.js","w",encoding="utf-8") as f:
    f.write("/* Human Atlas - HEART catalogue (generated by scripts/generate-heart-catalogue.py from scripts/data/heart-blueprint-source.txt).\n")
    f.write("   400 blueprint rows; 6 rows are aliases of an earlier row (see heart-baseline.js), so 394 unique structures.\n")
    f.write("   Row = [id, categoryCode, name, paired(1/0), status]   status: 'p' planned | 'i' info only | 'm' modelled in 3D.\n")
    f.write("   Blueprint numbers 401-1050 are expansion SLOTS only and are deliberately NOT in this file until each structure is verified.\n")
    f.write("   Names are not yet verified against Terminologia Anatomica (validation pending). Do not hand-edit ids. */\n")
    f.write("window.HeartCatalogue={version:'1.0-draft',\ncategories:{"+cats_js+"},\nstructures:[\n")
    f.write(",\n".join(json.dumps(r, ensure_ascii=False) for r in rows)+"\n]};\n")

# 3. baseline: existing-viewer structures + aliases
base = []
for n, info in EXISTING.items():
    base.append({"id":ids[n],"status":"m","info":info,"tags":["existing-viewer"]})
for dup, orig in ALIAS.items():
    base.append({"id":ids[dup],"status":"i","info":f"Same structure as {rows[orig-1][2]} (blueprint no. {orig}); listed again in this section for completeness.","synonymOf":ids[orig],"tags":["alias"]})
with open("public/js/heart/heart-baseline.js","w",encoding="utf-8") as f:
    f.write("/* Human Atlas - HEART baseline: (1) structures ALREADY built in the Heart cutaway of human-atlas-3d.html (status 'm', tag existing-viewer),\n   (2) blueprint rows that repeat an earlier row (synonymOf). Do not rebuild or duplicate these. Educational schematic, validation pending. */\n(function(){\nif(!window.HeartReg)return console.warn('heart-baseline: HeartReg missing');\nHeartReg.define([\n")
    f.write(",\n".join(json.dumps(b, ensure_ascii=False) for b in base)+"\n]);\n})();\n")

# 4. category stubs (never overwrite a filled one) + loader
files = []
for code, name, fs, a, b in CATS:
    fn = f"c{code}-{fs}.js"; files.append(fn); p = "public/js/heart/categories/"+fn
    if os.path.exists(p) and "HeartReg.define([\n{" in open(p,encoding="utf-8").read(): continue
    stub = f"""/* Human Atlas - HEART category {code}: {name} (blueprint no. {a}-{b}).
   Fill HeartReg.define([...]) with one object per catalogue id of category {code}:
   {{"id":"h{code}-...","status":"i","info":"1-2 plain English sentences","tags":["..."],"parent":"<existing heart id>"}}
   status 'i' only when a real description is written. Never add ids that are not in heart-catalogue.js.
   Educational schematic, validation pending. */
(function(){{
if(!window.HeartReg)return console.warn('c{code}: HeartReg missing (load heart-core.js first)');
HeartReg.define([
]);
}})();
"""
    open(p,"w",encoding="utf-8").write(stub)
with open("public/js/heart/categories/index.js","w",encoding="utf-8") as f:
    f.write("/* Human Atlas - HEART category detail + 3D scene loader. Add new files to HEART_CATEGORY_FILES (cNN = info, sNN = 3D scene). */\n(function(){\nvar HEART_CATEGORY_FILES=[\n")
    f.write(",\n".join(f"  '{x}'" for x in files)+"\n];\n")
    f.write("document.write(HEART_CATEGORY_FILES.map(function(file){\n return '<script src=\"./js/heart/categories/'+file+'\"><\\/script>';\n}).join(''));\n})();\n")

DONE = {"13"}  # categories already filled by hand (reference example), skipped in Figma prompts
# 5. Figma prompts: master + one per category (self-contained id lists)
RULES = open("scripts/data/figma-rules.txt",encoding="utf-8").read() if os.path.exists("scripts/data/figma-rules.txt") else ""
for code, name, fs, a, b in CATS:
    if code in DONE: continue
    lines = "\n".join(f"{ids[n]} | {rows[n-1][2]}"+(" | ALREADY BUILT (keep status m, skip)" if n in EXISTING else " | ALIAS of "+ids[ALIAS[n]]+" (skip)" if n in ALIAS else "") for n in range(a,b+1))
    open(f"figma-prompts/prompt-c{code}-{fs}.txt","w",encoding="utf-8").write(
      RULES.replace("{{SCOPE}}", f"ONLY category {code}: {name}. Output exactly ONE file: c{code}-{fs}.js").replace("{{IDS}}", lines))
master=[]
for code, name, fs, a, b in CATS:
    if code in DONE: continue
    master.append(f"### CATEGORY {code}: {name}  -> file c{code}-{fs}.js")
    master.extend(f"{ids[n]} | {rows[n-1][2]}"+(" | ALREADY BUILT" if n in EXISTING else " | ALIAS" if n in ALIAS else "") for n in range(a,b+1))
open("figma-prompts/00-MASTER-all-400.txt","w",encoding="utf-8").write(
  RULES.replace("{{SCOPE}}","ALL 19 categories listed below (category 13 is already done, skip it). Output exactly 19 files named as given in each CATEGORY header. Work category by category, do not skip any.").replace("{{IDS}}","\n".join(master)))
open("figma-prompts/ids-all-400.txt","w",encoding="utf-8").write("\n".join(f"{n}\t{ids[n]}\t{rows[n-1][2]}" for n in range(1,401))+"\n")
print("rows",len(rows),"existing",len(EXISTING),"aliases",len(ALIAS))
