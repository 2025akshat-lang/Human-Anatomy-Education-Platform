import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import vm from "node:vm"

const root = process.cwd()
const viewer = readFileSync(resolve(root, "public/human-atlas-3d.html"), "utf8")
const scriptPaths = [
  ...viewer.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi),
].map((match) => match[1])
const expectedModules = [
  "./js/eye/eye-root.js",
  "./js/eye/eye-anterior.js",
  "./js/eye/eye-retina.js",
  "./js/eye/eye-orbit.js",
  "./js/eye/eye-clinical.js",
  "./js/eye/eye-lab.js",
]

for (const modulePath of expectedModules) {
  const index = scriptPaths.indexOf(modulePath)
  assert.notEqual(index, -1, `Viewer does not load ${modulePath}`)
  assert.ok(
    existsSync(resolve(root, "public", modulePath.slice(2))),
    `${modulePath} is missing`,
  )
  const previous = expectedModules[expectedModules.indexOf(modulePath) - 1]
  if (previous) {
    assert.ok(
      scriptPaths.indexOf(previous) < index,
      `${modulePath} must load after ${previous}`,
    )
  }
}

const EYX = { N: {}, btn: {}, libAdd() {} }
const context = {
  window: {
    AtlasDetail: {
      T: {},
      V3() {},
      EYX,
      RN() {},
      fx() {},
      part() {},
    },
  },
  Math,
}
vm.runInNewContext(
  readFileSync(resolve(root, "public/js/eye/eye-clinical.js"), "utf8"),
  context,
  { filename: "public/js/eye/eye-clinical.js" },
)

for (const node of [
  "theory",
  "physics",
  "refract",
  "test",
  "embryo",
  "biochem",
  "pharm",
  "surgery",
]) {
  assert.ok(EYX.N[node], `eye-clinical.js did not register EYX.N.${node}`)
}

console.log(
  `Eye modules loaded in order; registered ${Object.keys(EYX.N).length} clinical nodes`,
)
