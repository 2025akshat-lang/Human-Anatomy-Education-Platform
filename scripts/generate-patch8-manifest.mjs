// Rebuilds src/data/patch8_manifest.json from the GLB files. Each part is the box around ALL meshes named <Part>__<n>.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"

const dir = new URL("../public/models/patch8/", import.meta.url)
const out = new URL("../src/data/patch8_manifest.json", import.meta.url)
const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d
const manifest = {}

for (const file of readdirSync(dir).filter((f) => f.endsWith(".glb")).sort()) {
  const buf = readFileSync(new URL(encodeURIComponent(file), dir))
  const jsonLength = buf.readUInt32LE(12)
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLength))
  const bin = 28 + jsonLength
  const parts = new Map()
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue
    // These files have flat, untransformed nodes. Stop if a new file breaks that.
    if (node.matrix || node.translation || node.rotation || node.scale || node.children)
      throw new Error(`${file}: ${node.name} has a transform or children`)
    const name = node.name.replace(/__\d+$/, "")
    if (!parts.has(name)) parts.set(name, { count: 0, lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] })
    const part = parts.get(name)
    part.count++
    for (const primitive of gltf.meshes[node.mesh].primitives) {
      const accessor = gltf.accessors[primitive.attributes.POSITION]
      const view = gltf.bufferViews[accessor.bufferView]
      const start = bin + (view.byteOffset || 0) + (accessor.byteOffset || 0)
      const stride = view.byteStride || 12
      for (let i = 0; i < accessor.count; i++)
        for (let k = 0; k < 3; k++) {
          const v = buf.readFloatLE(start + i * stride + k * 4)
          part.lo[k] = Math.min(part.lo[k], v)
          part.hi[k] = Math.max(part.hi[k], v)
        }
    }
  }
  manifest[file] = {
    size_kb: round(buf.length / 1024, 1),
    parts: [...parts].map(([name, { count, lo, hi }]) => ({
      name,
      count,
      center: lo.map((v, k) => round((v + hi[k]) / 2, 4)),
      size: lo.map((v, k) => round(hi[k] - v, 4)),
    })),
  }
}

writeFileSync(out, JSON.stringify(manifest))
console.log(`Wrote ${Object.keys(manifest).length} models`)
