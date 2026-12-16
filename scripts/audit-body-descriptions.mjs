// Body description audit: every non-mapped BodyReg row must have a real, distinct description.
// Fails on: missing text, under 25 words, model wording, duplicates, no sentence-ending punctuation.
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

run("public/js/body/body-descriptions.js")
const descriptions = window.BodyDescriptions ?? {}
run("public/js/body/body-registry.js")
const T = new Proxy(function () {}, {
  get(t, k) { if (k === "Vector2" || k === "Vector3") return class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z } set() {} clone() { return this } toArray() { return [this.x, this.y, this.z] } }; if (k === "Group") return class { add() {} updateMatrixWorld() {} localToWorld(v) { return v } }; return T },
  construct() { return { translate() {}, rotateX() {}, rotateY() {}, rotateZ() {}, computeVertexNormals() {}, position: { set() {} }, scale: { set() {} }, rotation: { set() {} }, material: {}, add() {}, updateMatrixWorld() {}, localToWorld: (v) => v } },
  apply() { return {} },
})
const stubDetail = { T, EYX: { N: {}, btn: {}, libAdd() {} }, part: () => ({ m: [] }) }
ctx.AtlasDetail = stubDetail
window.AtlasDetail = stubDetail
run("public/js/body/categories/index.js")
for (const src of [...injected.matchAll(/src=["']([^"']+)["']/g)].map((m) => m[1])) run("public/" + src.replace(/^\.\//, ""))

const rows = window.BodyReg.all().filter((r) => r.status !== "mapped")
const errors = []
const seen = new Map()
const perDomain = new Map()
const BANNED = [/educational schematic/i, /validation pending/i, /not to scale/i]
const words = (t) => t.trim().split(/\s+/).filter(Boolean).length

for (const row of rows) {
  const stat = perDomain.get(row.domain) ?? { rows: 0, ok: 0 }
  stat.rows += 1
  perDomain.set(row.domain, stat)
  const text = descriptions[row.name]
  if (typeof text !== "string" || !text.trim()) {
    errors.push(`missing description: ${row.name} (${row.domain})`)
    continue
  }
  const clean = text.trim()
  if (words(clean) < 25) errors.push(`too short (${words(clean)} words): ${row.name}`)
  if (BANNED.some((re) => re.test(clean))) errors.push(`model wording: ${row.name}`)
  if (!/[.!?]$/.test(clean)) errors.push(`no sentence-ending punctuation: ${row.name}`)
  if (clean.toLowerCase() === row.name.toLowerCase()) errors.push(`description is only the name: ${row.name}`)
  const key = clean.toLowerCase()
  if (seen.has(key)) errors.push(`duplicate text: ${row.name} and ${seen.get(key)}`)
  else seen.set(key, row.name)
  stat.ok += 1
}

const extra = Object.keys(descriptions).filter((n) => !rows.some((r) => r.name === n))
for (const name of extra) errors.push(`description has no non-mapped registry row: ${name}`)

console.log("Body descriptions per domain (ok / rows):")
for (const domain of [...perDomain.keys()].sort()) {
  const s = perDomain.get(domain)
  console.log(`  ${domain}: ${s.ok} / ${s.rows}`)
}
console.log(`Rows needing a description: ${rows.length}`)
console.log(`Descriptions present: ${Object.keys(descriptions).length}`)
console.log(`Problems: ${errors.length}`)
for (const e of errors.slice(0, 40)) console.log(`  - ${e}`)
if (errors.length > 40) console.log(`  ... and ${errors.length - 40} more`)
if (errors.length) process.exitCode = 1
