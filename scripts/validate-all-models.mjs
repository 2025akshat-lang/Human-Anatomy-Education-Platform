import { SIM_5D_CATALOG, load5DSimulation } from "../public/js/5d-sim-loader.js";

function checkFinite(val, depth = 0, seen = new WeakSet()) {
  if (depth > 4 || val == null) return true;
  if (typeof val === "number") return Number.isFinite(val);
  if (ArrayBuffer.isView(val)) {
    for (let i = 0; i < Math.min(val.length, 4096); i++) {
      if (!Number.isFinite(val[i])) return false;
    }
    return true;
  }
  if (typeof val === "object") {
    if (seen.has(val)) return true;
    seen.add(val);
    for (const k of Object.keys(val).slice(0, 40)) {
      if (!checkFinite(val[k], depth + 1, seen)) return false;
    }
  }
  return true;
}

let passed = 0;
const issues = [];

for (const entry of SIM_5D_CATALOG) {
  try {
    const mod = await load5DSimulation(entry.id, { is5DMode: true });
    const factoryName = Object.keys(mod).find(
      k => k.startsWith("create") && typeof mod[k] === "function"
    );
    if (factoryName) {
      let inst;
      if (entry.id === "conjugate-gradient-engine") {
        const A = [[4, 1], [1, 3]];
        const b = [1, 2];
        inst = mod[factoryName](A, b);
      } else {
        inst = mod[factoryName]();
      }
      if (inst && typeof inst.step === "function") {
        for (let s = 0; s < 5; s++) {
          if (entry.id === "arterial-pulse-wave-engine") inst.step(null);
          else inst.step(0.001);
        }
      }
      if (!checkFinite(inst)) {
        issues.push(`${entry.id} (${factoryName}): non-finite state`);
        continue;
      }
    }
    passed++;
  } catch (e) {
    issues.push(`${entry.id}: ${e.message.split("\n")[0]}`);
  }
}

console.log({ total: SIM_5D_CATALOG.length, passed, failed: issues.length });
if (issues.length) console.log(issues.join("\n"));
