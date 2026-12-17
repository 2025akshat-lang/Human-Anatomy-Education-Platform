import { useEffect, useRef, useState } from "react"
import { Icon } from "./components/icons"
import { Button } from "./components/ui"
import { ConstructionMascot } from "./components/ConstructionMascot"
import { SHOW_UNDER_CONSTRUCTION } from "./config"

type ModelSex = "general" | "female" | "male" | "pregnancy"

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [viewerError, setViewerError] = useState("")
  const [cleanView, setCleanView] = useState(false)
  const [modelSex, setModelSex] = useState<ModelSex>("general")
  const viewerRef = useRef<HTMLIFrameElement>(null)
  const readinessTimer = useRef<number | null>(null)
  const modelSexRef = useRef(modelSex)
  modelSexRef.current = modelSex

  useEffect(() => {
    const handleViewerStatus = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== viewerRef.current?.contentWindow
      ) {
        return
      }

      if (event.data?.type === "human-atlas:viewer-ready") {
        if (readinessTimer.current !== null) {
          window.clearTimeout(readinessTimer.current)
          readinessTimer.current = null
        }
        setLoaded(true)
        setViewerError("")
        viewerRef.current?.contentWindow?.postMessage(
          { type: "human-atlas:set-sex", sex: modelSexRef.current },
          window.location.origin,
        )
      } else if (event.data?.type === "human-atlas:viewer-error") {
        if (readinessTimer.current !== null) {
          window.clearTimeout(readinessTimer.current)
          readinessTimer.current = null
        }
        setLoaded(false)
        setViewerError(
          "The 3D viewer could not initialize. Reload the page to try again.",
        )
      }
    }

    window.addEventListener("message", handleViewerStatus)
    return () => {
      window.removeEventListener("message", handleViewerStatus)
      if (readinessTimer.current !== null) {
        window.clearTimeout(readinessTimer.current)
      }
    }
  }, [])

  const updateModelSex = (sex: ModelSex) => {
    setModelSex(sex)
    viewerRef.current?.contentWindow?.postMessage(
      { type: "human-atlas:set-sex", sex },
      window.location.origin,
    )
  }

  return (
    <main className={`webgl-shell ${cleanView ? "is-clean" : ""}`}>
      {!cleanView && (
        <header className="lab-header">
          <div className="lab-brand">
            <span className="lab-brand__mark" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="26" height="26">
                <path className="lab-heart" d="M32 50C14 38 10 29 10 22.5C10 16.5 14.5 13 19.5 13C24.5 13 29.5 16 32 21C34.5 16 39.5 13 44.5 13C49.5 13 54 16.5 54 22.5C54 29 50 38 32 50Z" fill="#ef4444" />
                <path className="lab-ecg" pathLength={100} d="M6 33H20L24 25L30 42L35 29L38 33H58" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>
              HUMAN <b>ATLAS</b>
            </span>
            <small>WEBGL LAB</small>
          </div>

          <div className="model-set" aria-label="Anatomical model set">
            <span>Model set</span>
            <Button
              className={modelSex === "general" ? "is-active" : ""}
              onClick={() => updateModelSex("general")}
            >
              General
            </Button>
            <Button
              className={modelSex === "female" ? "is-active" : ""}
              onClick={() => updateModelSex("female")}
              title="Procedural comparative morphology; not a reviewed sex-specific scan"
            >
              Female
            </Button>
            <Button
              className={modelSex === "male" ? "is-active" : ""}
              onClick={() => updateModelSex("male")}
              title="Procedural comparative morphology; not a reviewed sex-specific scan"
            >
              Male
            </Button>
            <Button
              className={modelSex === "pregnancy" ? "is-active" : ""}
              onClick={() => updateModelSex("pregnancy")}
              title="Separate conceptual pregnancy anatomy state; validation pending"
            >
              Pregnancy
            </Button>
          </div>

          <div className="scale-route">
            <span>Body</span>
            <Icon name="chevron" size={12} />
            <span>Structure</span>
            <Icon name="chevron" size={12} />
            <b>Tissue · Micro</b>
          </div>
          <div className="lab-state">
            <i />
            Procedural model
          </div>
          <Button className="clean-button" onClick={() => setCleanView(true)}>
            <Icon name="focus" size={17} />
            <span>Clean view</span>
          </Button>
          <Button
            className="clean-button library-button"
            disabled={!loaded}
            onClick={() =>
              viewerRef.current?.contentWindow?.postMessage(
                { type: "human-atlas:open-library" },
                window.location.origin,
              )
            }
          >
            <Icon name="layers" size={17} />
            <span>Atlas library</span>
          </Button>
          <a
            className="clean-button"
            href={`${import.meta.env.BASE_URL}patch8.html`}
            aria-label="Detail models"
            title="Detail models"
          >
            <Icon name="search" size={17} />
            <span>Detail models</span>
          </a>
        </header>
      )}

      <section className="viewer-frame">
        {!loaded && (
          <div
            className="viewer-loading"
            role={viewerError ? "alert" : "status"}
          >
            {!viewerError && (
              <span className="loading-orbit">
                <i />
              </span>
            )}
            <b>
              {viewerError ? "Viewer unavailable" : "Building anatomical scene"}
            </b>
            <small>
              {viewerError ||
                "Preparing selectable geometry and multiscale views"}
            </small>
          </div>
        )}
        <iframe
          allow="fullscreen"
          ref={viewerRef}
          onLoad={() => {
            setLoaded(false)
            if (readinessTimer.current !== null) {
              window.clearTimeout(readinessTimer.current)
            }
            readinessTimer.current = window.setTimeout(() => {
              setViewerError(
                "The 3D viewer did not become ready. Check WebGL support and reload the page.",
              )
            }, 30000)
            viewerRef.current?.contentWindow?.postMessage(
              { type: "human-atlas:ready-check" },
              window.location.origin,
            )
          }}
          src={`${import.meta.env.BASE_URL}human-atlas-3d.html`}
          title="Interactive three-dimensional human anatomy model"
        />
        {cleanView && (
          <Button
            className="restore-interface"
            onClick={() => setCleanView(false)}
          >
            <Icon name="menu" size={17} />
            <span>Dashboard</span>
          </Button>
        )}
        {SHOW_UNDER_CONSTRUCTION && <ConstructionMascot />}
      </section>
    </main>
  )
}
