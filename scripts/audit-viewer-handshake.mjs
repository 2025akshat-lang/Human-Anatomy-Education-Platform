import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import vm from "node:vm"

const root = process.cwd()
const viewer = readFileSync(resolve(root, "public/human-atlas-3d.html"), "utf8")
const app = readFileSync(resolve(root, "src/App.tsx"), "utf8")
const inlineScripts = [
  ...viewer.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi),
]
  .filter(
    ([, attributes, source]) => !/\bsrc\s*=/.test(attributes) && source.trim(),
  )
  .map(([, , source]) => source)

for (const [index, source] of inlineScripts.entries()) {
  new vm.Script(source, { filename: `inline-viewer-${index + 1}.js` })
}

const readinessScript = inlineScripts.find((source) =>
  source.includes("viewerReadyRequested"),
)
assert.ok(readinessScript, "Viewer readiness handshake is missing")
const handshakeStart = readinessScript.indexOf("let viewerReadyRequested")
const handshakeEnd = readinessScript.indexOf(
  "const R=new T.WebGLRenderer",
  handshakeStart,
)
assert.ok(handshakeStart >= 0 && handshakeEnd > handshakeStart)
const handshakeCode = readinessScript.slice(handshakeStart, handshakeEnd)
const renderReadyCode = readinessScript.match(
  /if\(!viewerFirstFrameRendered\)\{viewerFirstFrameRendered=true;if\(viewerReadyRequested\)reportViewerReady\(\)\}/,
)?.[0]
assert.ok(renderReadyCode, "First-render readiness notification is missing")

const origin = "https://anatomy.example"
const parentMessages = []
const parent = {
  postMessage: (message, targetOrigin) =>
    parentMessages.push({ message, targetOrigin }),
}
const listeners = new Map()
const childWindow = {
  parent,
  addEventListener: (type, listener) => listeners.set(type, listener),
}
const context = vm.createContext({
  window: childWindow,
  location: { origin },
  addEventListener: (type, listener) => listeners.set(type, listener),
})
vm.runInContext(handshakeCode, context)
const onMessage = listeners.get("message")

onMessage({
  origin: "https://untrusted.example",
  source: parent,
  data: { type: "human-atlas:ready-check" },
})
onMessage({
  origin,
  source: {},
  data: { type: "human-atlas:ready-check" },
})
assert.equal(
  parentMessages.length,
  0,
  "Handshake accepted an untrusted message",
)

onMessage({
  origin,
  source: parent,
  data: { type: "human-atlas:ready-check" },
})
assert.equal(parentMessages.length, 0, "Viewer reported ready before rendering")
vm.runInContext(renderReadyCode, context)
assert.deepEqual(JSON.parse(JSON.stringify(parentMessages)), [
  {
    message: { type: "human-atlas:viewer-ready" },
    targetOrigin: origin,
  },
])

const errorReporter = inlineScripts.find((source) =>
  source.includes("human-atlas:viewer-error"),
)
assert.ok(errorReporter, "Viewer error reporter is missing")
const errorListeners = new Map()
const errorWindow = {
  parent,
  addEventListener: (type, listener) => errorListeners.set(type, listener),
}
vm.runInNewContext(errorReporter, {
  window: errorWindow,
  location: { origin },
})
errorListeners.get("error")()
assert.equal(
  parentMessages.at(-1).message.type,
  "human-atlas:viewer-error",
  "Viewer runtime errors are not forwarded to the parent",
)

assert.match(app, /event\.origin !== window\.location\.origin/)
assert.match(app, /event\.source !== viewerRef\.current\?\.contentWindow/)
assert.match(app, /The 3D viewer did not become ready/)
console.log(
  "Viewer readiness, origin checks, first-render signal, and error forwarding passed",
)
