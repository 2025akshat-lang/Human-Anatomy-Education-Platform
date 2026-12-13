/* Human Atlas - shared 3D / 4D / 5D mode system. */
(() => {
  const definitions = {
    "3D": {
      name: "Model",
      desc: "Whole-body model: rotate, zoom, select, labels, layers, camera views",
    },
    "4D": {
      name: "Inside",
      desc: "Tap a structure to explore its cross-sections, subsections, and nested atlases",
    },
    "5D": {
      name: "Function",
      desc: "Explore how structures work through live motion, flow, and function",
    },
  };
  const tags = Object.create(null);
  const listeners = new Set();
  let mode = "3D";

  const normalizeTag = (tag) =>
    typeof tag === "string" ? { m: tag, g: "" } : { m: tag.m, g: tag.g || "" };

  window.AtlasModes = {
    get: () => mode,
    set(next) {
      if (!Object.hasOwn(definitions, next)) return false;
      if (mode === next) return true;
      mode = next;
      listeners.forEach((listener) => listener(mode));
      return true;
    },
    onChange(listener) {
      if (typeof listener !== "function") return () => {};
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    canOpenDetail: () => mode !== "3D",
    isLive: () => mode === "5D",
    tag(nodes) {
      Object.entries(nodes || {}).forEach(([nodeId, value]) => {
        const tag = normalizeTag(value);
        if (Object.hasOwn(definitions, tag.m)) tags[nodeId] = tag;
      });
    },
    info(requestedMode = mode) {
      const definition = definitions[requestedMode];
      return definition ? { ...definition } : { ...definitions[mode] };
    },
    badge(nodeId) {
      const tagged = nodeId && tags[nodeId];
      const badgeMode = tagged ? tagged.m : mode;
      const { name } = definitions[badgeMode];
      const group = tagged?.g ? ` · ${tagged.g}` : "";
      return `<span class="mode-badge" style="display:inline-block;margin-right:8px;padding:2px 6px;border:1px solid rgba(107,200,194,.45);border-radius:8px;color:#6bc8c2;font-size:10px;font-weight:700;vertical-align:middle">${badgeMode} ${name}${group}</span>`;
    },
  };
})();
/* Umbilicus ring: Pregnancy mode only */
(() => {
  let pregnant = false;
  window.addEventListener("message", (e) => {
    if (e.origin !== window.location.origin) return;
    if (e.data?.type === "human-atlas:set-sex")
      pregnant = e.data.sex === "pregnancy";
  });

  const timer = setInterval(() => {
    const root = window.AtlasExtras?.G?.organs;
    if (!root) return;
    root.traverse((m) => {
      const names = [m.name, ...Object.values(m.userData || {})];
      if (!names.includes("Umbilicus")) return;
      clearInterval(timer);
      let wanted = m.visible;
      Object.defineProperty(m, "visible", {
        configurable: true,
        get: () => pregnant && wanted,
        set: (v) => { wanted = v; },
      });
      const hit = m.raycast;
      m.raycast = function (...args) {
        if (pregnant) hit.apply(this, args);
      };
    });
  }, 300);
})();
