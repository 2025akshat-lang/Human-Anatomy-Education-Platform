// Reports brain scene geometry per structure: primitive count, kinds, parent and scene node.
// Not part of CI. Prints the work list of structures that are exactly one ellipsoid or one short tube.
import { readFileSync } from "node:fs"
import vm from "node:vm"

let injected = ""
const window = {}
const ctx = vm.createContext({
  window,
  console: { warn() {}, error() {} },
  document: { write: (h) => (injected += h) },
})
const run = (p) => vm.runInContext(readFileSync(p, "utf8"), ctx, { filename: p })

run("public/js/brain/brain-catalogue.js")
run("public/js/brain/brain-core.js")
ctx.BrainReg = window.BrainReg
run("public/js/brain/categories/index.js")
const files = [...injected.matchAll(/src=["']([^"']+)["']/g)].map((m) => m[1])
for (const f of files.filter((f) => /\/c\d{2}-/.test(f))) run("public/" + f.replace(/^\.\//, ""))

const T = new Proxy(function () {}, {
  get(t, key) {
    if (key === "Vector2" || key === "Vector3")
      return class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z } set() {} clone() { return this } toArray() { return [this.x, this.y, this.z] } }
    if (key === "Group") return class { add() {} updateMatrixWorld() {} localToWorld(v) { return v } }
    return T
  },
  construct(t, args) {
    return {
      __args: (args || []).map((a) => (typeof a === "number" ? a.toFixed(3) : typeof a === "string" ? a : "o")).join(","),
      translate() {}, rotateX() {}, rotateY() {}, rotateZ() {}, computeVertexNormals() {},
      position: { set() {} }, scale: { set() {} }, rotation: { set() {} },
      material: {}, add() {}, updateMatrixWorld() {}, localToWorld: (v) => v,
    }
  },
  apply() { return {} },
})
const parts = []
const AD = { T, EYX: { N: {}, btn: {}, libAdd() {} }, part(n, i, chip, v) { const P = { n, i, chip, v, m: [], kinds: [] }; parts.push(P); return P } }
ctx.AtlasDetail = AD
window.AtlasDetail = AD
for (const f of files.filter((f) => /\/s\d{2}-/.test(f))) run("public/" + f.replace(/^\.\//, ""))

const stub = {
  EG: {}, por: false,
  ad(geo, col, x, y, z, o, P) { if (P) { P.m.push(1); P.kinds.push(o && o.s ? "ellipsoid" : "ad(geom)") } return { renderOrder: 0 } },
  tb(pts, r, col, P) { if (P) { P.m.push(1); P.kinds.push("tube(" + (pts ? pts.length : 0) + "pts)") } return { renderOrder: 0 } },
  sp(x, y, z, sx, sy, sz, col, P) { if (P) { P.m.push(1); P.kinds.push("ellipsoid") } return {} },
  bx() { return {} }, cy() { return {} },
  dc() { return { material: {} } },
  lb() {}, poly() {}, txt() {},
}

const rows = []
const perCategory = new Map()
for (const node of Object.keys(AD.EYX.N)) {
  const entry = AD.EYX.N[node]
  if (!Array.isArray(entry) || typeof entry[1] !== "function") continue
  const before = parts.length
  try { entry[1](stub) } catch (e) { console.error(node, "threw", e.message); continue }
  for (const P of parts.slice(before)) {
    const id = P._id || (P.i || "").match(/^b\d\d-[a-z0-9-]+/) ? P._id : P._id
    const byName = window.BrainReg.all().find((r) => r.name === P.n)
    const reg = byName || null
    const cat = reg ? reg.catCode : "?"
    const rec = {
      node,
      id: reg ? reg.id : "",
      name: P.n,
      category: cat,
      parent: reg && reg.parent ? reg.parent : "",
      primitives: P.m.length,
      kinds: P.kinds.slice(),
    }
    rows.push(rec)
    const c = perCategory.get(cat) ?? { structures: 0, singleEllipsoid: 0, singleTube3: 0, singlePrimitive: 0 }
    c.structures += 1
    const isOneEllipsoid = rec.primitives === 1 && (P.kinds[0] === "ellipsoid" || P.kinds[0] === "ad(geom)")
    const isShortTube = rec.primitives === 1 && /^tube\((\d+)pts\)$/.test(P.kinds[0] || "") && Number((P.kinds[0].match(/tube\((\d+)pts\)/) || [0, 99])[1]) <= 3
    if (isOneEllipsoid) c.singleEllipsoid += 1
    if (isShortTube) c.singleTube3 += 1
    if (rec.primitives === 1) c.singlePrimitive += 1
    perCategory.set(cat, c)
  }
}

const work = rows.filter((r) => r.primitives === 1 && (r.kinds[0] === "ellipsoid" || r.kinds[0] === "ad(geom)" || /^tube\([123]pts\)$/.test(r.kinds[0] || "")))
console.log("category | structures | 1 primitive | 1 ellipsoid | 1 tube (<=3 pts) | work list")
for (const cat of [...perCategory.keys()].sort()) {
  const c = perCategory.get(cat)
  console.log(`${cat} | ${c.structures} | ${c.singlePrimitive} | ${c.singleEllipsoid} | ${c.singleTube3} | ${c.singleEllipsoid + c.singleTube3}`)
}
console.log("TOTAL structures:", rows.length, "single primitive:", rows.filter((r) => r.primitives === 1).length, "work list:", work.length)
console.log("--- work list (structure | category | kind | parent | node) ---")
for (const w of work) console.log(`${w.name} | ${w.category} | ${w.kinds[0]} | ${w.parent || "-"} | ${w.node}`)
