import { useEffect, useState } from "react"

/* Small corner mascot: a blue white-blood-cell soldier with a "WBC" belt and an "Under construction" caption.
   Shown or hidden by SHOW_UNDER_CONSTRUCTION in src/config.ts. It never takes taps (pointer-events: none). */
/* True when something other than the bare 3D canvas sits at this point: a button, a text block or a panel with a background.
   Looks through nested same-origin iframes (the viewer, and the GLB model viewer inside it). */
function coveredAt(doc: Document, x: number, y: number, depth = 0): boolean {
  const top = doc.elementsFromPoint(x, y).find((el) => !el.closest(".mascot"))
  if (!top) return false
  const tag = top.tagName
  if (tag === "IFRAME" && depth < 3) {
    try {
      const f = top as HTMLIFrameElement
      const r = f.getBoundingClientRect()
      const inner = f.contentDocument
      return inner ? coveredAt(inner, x - r.left, y - r.top, depth + 1) : true
    } catch {
      return true
    }
  }
  if (tag === "CANVAS" || tag === "HTML" || tag === "BODY" || tag === "svg") return false
  if (/^(BUTTON|INPUT|LABEL|A|SELECT|TEXTAREA)$/.test(tag)) return true
  const cs = (doc.defaultView || window).getComputedStyle(top)
  const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/)
  if (m) {
    const p = m[1].split(",").map((v) => parseFloat(v))
    if (p.length < 4 || p[3] > 0.05) return true
  }
  return Array.from(top.childNodes).some((n) => n.nodeType === 3 && (n.textContent || "").trim() !== "")
}

export function ConstructionMascot() {
  const [hidden, setHidden] = useState(false)
  const [faded, setFaded] = useState(false)

  /* The viewer shows full-screen detail views with their own buttons along the bottom. Step aside while one is open,
     and fade out whenever the mascot sits on top of a button, label or panel so that nothing behind it is hidden. */
  useEffect(() => {
    const id = window.setInterval(() => {
      try {
        const frame = document.querySelector<HTMLIFrameElement>(".viewer-frame iframe")
        setHidden(!!frame?.contentDocument?.getElementById("dv")?.classList.contains("open"))
      } catch {
        setHidden(false)
      }
      try {
        const el = document.querySelector<HTMLElement>(".mascot")
        if (!el) return
        const r = el.getBoundingClientRect()
        let hit = false
        for (let i = 0; i < 4 && !hit; i++) {
          for (let j = 0; j < 6 && !hit; j++) {
            hit = coveredAt(document, r.left + ((i + 0.5) / 4) * r.width, r.top + ((j + 0.5) / 6) * r.height)
          }
        }
        setFaded(hit)
      } catch {
        setFaded(false)
      }
    }, 300)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className={`mascot ${hidden ? "mascot--hidden" : ""} ${faded ? "mascot--faded" : ""}`} role="img" aria-label="Under construction: white blood cell mascot">
      <svg viewBox="0 0 250 500" width="100%" focusable="false" aria-hidden="true">
        <g strokeLinejoin="round" strokeLinecap="round" stroke="#14110f" strokeWidth="3.5">
          {/* boots */}
          <path d="M112 395 L180 395 L184 432 L112 432Z" fill="#7b4a2b" />
          <path d="M48 438 C48 420 96 424 118 428 L122 468 L50 470 C40 468 40 448 48 438Z" fill="#7b4a2b" />
          <path d="M122 428 C150 424 200 424 232 436 C242 446 238 466 226 468 L124 468Z" fill="#7b4a2b" />
          <path d="M120 428 L124 468" fill="none" />
          <path d="M104 408 q-8 -10 -14 -2 q6 8 14 2 M178 408 q8 -10 14 -2 q-6 8 -14 2" fill="#f4efe6" strokeWidth="2.5" />
          {/* body */}
          <path d="M62 128 C58 190 56 250 58 300 C60 340 80 372 104 394 L180 394 C196 372 196 330 192 290 C190 240 178 190 174 128Z" fill="#2f8fdc" />
          {/* far arm (right of picture) */}
          <path d="M174 255 C190 262 200 280 198 305 L180 306 C178 290 176 272 170 262Z" fill="#2f8fdc" />
          <path d="M180 286 L199 284 L200 296 L181 299Z" fill="#c8312f" strokeWidth="2.5" />
          {/* rifle stock, body, barrel */}
          <path d="M22 362 L82 322 L96 372 L52 422Z" fill="#dc3a31" />
          <path d="M86 350 L170 276 L222 214 L232 198 L240 206 L234 220 L182 296 L98 372Z" fill="#a9a9a9" />
          <path d="M232 198 L246 190 L250 204 L240 206Z" fill="#8d8d8d" strokeWidth="2.5" />
          <circle cx="112" cy="347" r="7" fill="#d4d4d4" strokeWidth="2.5" />
          {/* near arm + glove */}
          <path d="M60 300 C54 318 66 334 84 338 L90 316 C80 312 72 306 70 296Z" fill="#2f8fdc" />
          <path d="M66 312 L84 308 L88 322 L70 330Z" fill="#c8312f" strokeWidth="2.5" />
          <path d="M182 232 C196 222 208 228 206 244 C204 256 192 262 182 258Z" fill="#fff" strokeWidth="2.5" />
          {/* belt banner */}
          <g transform="rotate(-4 125 300)">
            <rect x="66" y="278" width="118" height="46" rx="6" fill="#fff" />
            <text x="125" y="312" textAnchor="middle" fontSize="30" fontWeight="800" fill="#1b4d82" stroke="none" fontFamily="system-ui, sans-serif" letterSpacing="2">WBC</text>
          </g>
          {/* face */}
          <ellipse cx="108" cy="168" rx="12" ry="15" fill="#fff" strokeWidth="2.5" />
          <ellipse cx="141" cy="162" rx="12" ry="15" fill="#fff" strokeWidth="2.5" />
          <circle cx="110" cy="174" r="5" fill="#14110f" stroke="none" />
          <circle cx="143" cy="168" r="5" fill="#14110f" stroke="none" />
          <path d="M92 156 q16 -14 32 -2 M126 148 q16 -12 32 2" fill="none" strokeWidth="3" />
          <path d="M100 196 Q128 236 160 190 Q130 206 100 196Z" fill="#fff" strokeWidth="3" />
          {/* helmet */}
          <path d="M44 134 C46 90 82 56 128 56 C172 56 202 90 208 130 C164 142 100 144 44 134Z" fill="#dc3a31" />
          <path d="M60 132 C100 140 160 138 200 128" fill="none" strokeWidth="2.5" />
          <rect x="121" y="70" width="10" height="18" rx="2.5" fill="#fff" strokeWidth="2.5" />
        </g>
      </svg>
      <span className="mascot__label">Under construction</span>
    </div>
  )
}
