import { readFileSync, writeFileSync } from "node:fs"
import vm from "node:vm"

const catalogue = JSON.parse(
  readFileSync("scripts/data/feature-catalogue.json", "utf8"),
)
const viewer = readFileSync("public/human-atlas-3d.html", "utf8")

const dedicatedPatterns = [
  /^(Heart|Right (ventricle|atrium|auricle)|Left (ventricle|atrium|auricle))/i,
  /lung|alveol|bronch/i,
  /kidney|renal|nephron/i,
  /liver|hepatic lobule|gallbladder/i,
  /stomach|small intestine|large intestine|colon|duodenum/i,
  /brain|cerebr|cerebell|brainstem|spinal cord|neuron|nerve|synapse/i,
  /eye|ear|cochlea|tongue|tooth|teeth/i,
  /pancreas|spleen|urinary bladder|thyroid|thymus|adrenal/i,
  /skin|artery|vein|blood vessel/i,
  /temporomandibular|shoulder joint|elbow complex|wrist joint|hip joint/i,
  /knee joint|ankle joint|sacroiliac|atlanto-|intervertebral symphysis/i,
  /pubic symphysis|saddle joint|carpometacarpal/i,
  /mammary gland|uterus|ovary|uterine tube|vagina|female genital/i,
  /testis|epididymis|ductus deferens|seminal vesicle|prostate|penis/i,
  /gluteus maximus|gluteus medius|gluteus minimus|pelvic floor/i,
  /frontal bone|parietal bone|temporal bone|occipital bone|sphenoid bone/i,
  /ethmoid bone|cranial fossa|orbit|foramen magnum/i,
]

const quotedInViewer = (name) =>
  viewer.includes(`'${name}'`) ||
  viewer.includes(`"${name}"`) ||
  viewer.toLowerCase().includes(`'${name.toLowerCase()}'`)

/* ---- body registry: a structure counts only if its scene really builds geometry ----
   The registry lists every structure outside brain and heart with the scene node that shows it.
   A node must be registered by a listed scene file and that scene must create at least one mesh,
   so a name in the registry can never claim coverage on its own. Mapped rows must point at a node
   that a brain or heart category file really registers. */
const bodyCoverage = (() => {
  const empty = { modelled: new Map(), mapped: new Map(), nodes: 0, problems: [] }
  let registry = ""
  try {
    registry = readFileSync("public/js/body/body-registry.js", "utf8")
  } catch {
    return empty
  }
  let injected = ""
  const win = {}
  const sandbox = vm.createContext({
    window: win,
    console: { warn() {}, error() {} },
    document: { write: (html) => (injected += html) },
  })
  const runFile = (rel) => vm.runInContext(readFileSync(rel, "utf8"), sandbox, { filename: rel })
  try {
    runFile("public/js/body/body-registry.js")
  } catch {
    return empty
  }
  const reg = win.BodyReg
  if (!reg) return empty

  /* which scene nodes do the brain and heart modules register? */
  const existingNodes = new Set()
  const nodePatterns = [
    /EYX\.N\.([A-Za-z0-9_]+)\s*=/g,
    /EYX\.N\[\s*["']([A-Za-z0-9_]+)["']\s*\]/g,
    /\bNODE\s*=\s*["']([A-Za-z0-9_]+)["']/g,
  ]
  for (const dir of ["public/js/brain/categories", "public/js/heart/categories"]) {
    let files = []
    try {
      files = readFileSync(`${dir}/index.js`, "utf8").match(/[a-z0-9-]+\.js/g) ?? []
    } catch {
      continue
    }
    for (const name of files) {
      try {
        const text = readFileSync(`${dir}/${name}`, "utf8")
        for (const pattern of nodePatterns) for (const match of text.matchAll(pattern)) existingNodes.add(match[1])
      } catch {}
    }
  }

  /* build every body scene with a stub context and record which parts it makes */
  const builtNodes = new Map()
  try {
    runFile("public/js/body/categories/index.js")
  } catch {
    return { ...empty, problems: ["public/js/body/categories/index.js failed to load"] }
  }
  const sceneFiles = [...injected.matchAll(/src=["']([^"']+)["']/g)].map((m) => m[1])
  const parts = []
  const T = new Proxy(function () {}, {
    get(t, key) {
      if (key === "Vector2" || key === "Vector3")
        return class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z } set() {} clone() { return this } toArray() { return [this.x, this.y, this.z] } }
      if (key === "Group") return class { add() {} updateMatrixWorld() {} localToWorld(v) { return v } }
      return T
    },
    construct() {
      return { translate() {}, rotateX() {}, rotateY() {}, rotateZ() {}, computeVertexNormals() {}, position: { set() {} }, scale: { set() {} }, rotation: { set() {} }, material: {}, add() {}, updateMatrixWorld() {}, localToWorld: (v) => v }
    },
    apply() { return {} },
  })
  const AtlasDetail = {
    T,
    EYX: { N: {}, btn: {}, libAdd() {} },
    part(name, info, chip, v) { const P = { name, info, chip, v, m: [] }; parts.push(P); return P },
  }
  sandbox.AtlasDetail = AtlasDetail
  win.AtlasDetail = AtlasDetail
  for (const src of sceneFiles) {
    const rel = "public/" + src.replace(/^\.\//, "")
    try {
      runFile(rel)
    } catch (error) {
      empty.problems.push(`${rel}: ${error.message}`)
    }
  }
  const stub = {
    EG: {},
    por: false,
    ad(geo, col, x, y, z, o, P) { if (P) P.m.push(1); return { renderOrder: 0 } },
    tb(pts, r, col, P) { if (P) P.m.push(1); return { renderOrder: 0 } },
    sp(x, y, z, sx, sy, sz, col, P) { if (P) P.m.push(1); return {} },
    bx() { return {} }, cy() { return {} },
    dc() { return { material: {} } },
    lb() {}, poly() {}, txt() {},
  }
  for (const id of Object.keys(AtlasDetail.EYX.N)) {
    const entry = AtlasDetail.EYX.N[id]
    if (!Array.isArray(entry) || typeof entry[1] !== "function") continue
    const before = parts.length
    try {
      entry[1](stub)
      const mine = parts.slice(before)
      const meshes = mine.reduce((n, p) => n + p.m.length, 0)
      if (meshes > 0) builtNodes.set(id, meshes)
      else empty.problems.push(`${id}: scene built no geometry`)
    } catch (error) {
      empty.problems.push(`${id}: scene threw ${error.message}`)
    }
  }
  const modelled = new Map()
  const mapped = new Map()
  for (const row of reg.all()) {
    const key = row.name.trim().toLowerCase()
    if (row.status === "mapped") {
      if (existingNodes.has(row.node)) mapped.set(key, row.node)
      else empty.problems.push(`${row.name}: mapped node ${row.node} is not registered by a brain or heart scene`)
    } else if (builtNodes.has(row.node)) modelled.set(key, row.node)
    else empty.problems.push(`${row.name}: node ${row.node} is not a body scene with geometry`)
  }
  return { modelled, mapped, nodes: builtNodes.size, problems: empty.problems }
})()

const grouped = new Map()
for (const feature of catalogue.features) {
  const key = `${feature.domain}::${feature.structure}`
  const record = grouped.get(key) ?? {
    domain: feature.domain,
    structure: feature.structure,
    featureIds: [],
    priorities: new Set(),
  }
  record.featureIds.push(feature.featureId)
  record.priorities.add(feature.priority)
  grouped.set(key, record)
}

const structures = [...grouped.values()].map((record) => {
  const dedicated = dedicatedPatterns.some((pattern) =>
    pattern.test(record.structure),
  )
  const tokenEvidence = quotedInViewer(record.structure)
  const key = record.structure.trim().toLowerCase()
  const bodyNode = bodyCoverage.modelled.get(key)
  const mappedNode = bodyCoverage.mapped.get(key)
  return {
    domain: record.domain,
    structure: record.structure,
    featureIds: record.featureIds,
    priorities: [...record.priorities],
    bodySceneNode: bodyNode ?? null,
    mappedSceneNode: mappedNode ?? null,
    evidenceStatus: dedicated
      ? "dedicated-3d-family"
      : bodyNode
        ? "body-3d-scene"
        : mappedNode
          ? "mapped-existing-scene"
          : tokenEvidence
            ? "code-token-evidence-manual-review"
            : "no-code-evidence",
    scientificStatus: dedicated || bodyNode || mappedNode
      ? "Procedural educational geometry; anatomical validation pending"
      : tokenEvidence
        ? "A name in source is not proof of independent geometry"
        : "No implementation evidence found by conservative source audit",
  }
})

const counts = structures.reduce((result, structure) => {
  result[structure.evidenceStatus] = (result[structure.evidenceStatus] ?? 0) + 1
  return result
}, {})

const output = {
  generatedFrom: "scripts/data/feature-catalogue.json",
  sourceFeatureRows: catalogue.features.length,
  uniqueStructures: structures.length,
  method:
    "Conservative source audit. Dedicated family patterns identify routed procedural detail scenes; exact quoted names only count as token evidence and never prove geometry.",
  counts,
  bodyRegistry: {
    sceneNodesWithGeometry: bodyCoverage.nodes,
    structuresWithNewGeometry: bodyCoverage.modelled.size,
    structuresMappedToExistingScenes: bodyCoverage.mapped.size,
    problems: bodyCoverage.problems,
  },
  structures,
}

writeFileSync(
  "docs/excel-feature-coverage.json",
  `${JSON.stringify(output, null, 2)}\n`,
)

const summary = `# Excel Feature Coverage Summary

Generated by \`pnpm audit:features\` from all ${output.sourceFeatureRows.toLocaleString()} workbook-derived feature rows.

## Conservative structure-level result

- Unique curriculum structures: **${output.uniqueStructures.toLocaleString()}**
- Dedicated routed 3D families: **${counts["dedicated-3d-family"] ?? 0}**
- Body scenes verified from the body registry (new geometry): **${counts["body-3d-scene"] ?? 0}**
- Body structures mapped to an existing brain or heart scene: **${counts["mapped-existing-scene"] ?? 0}**
- Exact code-token evidence requiring manual geometry review: **${counts["code-token-evidence-manual-review"] ?? 0}**
- No code evidence: **${counts["no-code-evidence"] ?? 0}**

This is deliberately conservative. A text label or curriculum entry is never
treated as implemented 3D geometry. Body registry rows only count when the scene
file that lists them builds real geometry for their node. The complete structure-to-feature-ID
ledger is in \`docs/excel-feature-coverage.json\`.

The dedicated models remain procedural educational geometry unless a reviewed
asset and validation record are explicitly supplied. They must not be
described as CT/MRI segmentation, Blender-authored production assets or
validated biomechanics.
`

writeFileSync("docs/excel-feature-coverage-summary.md", summary)
