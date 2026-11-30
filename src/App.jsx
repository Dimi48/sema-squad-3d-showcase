
import { Component, Suspense, useState, useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CameraControls, useGLTF, Html } from '@react-three/drei'

// -----------------------------------------
// PROTOTYPE DATA
// -----------------------------------------

const prototypes = [
  {
    id: 'prototype1',
    number: '01',
    name: 'Prototype 1',
    modelPath: '/models/SemaModel.glb'
  },
  {
    id: 'prototype2',
    number: '02',
    name: 'Prototype 2',
    modelPath: '/models/benchproto.glb'
  },
  {
    id: 'prototype3',
    number: '03',
    name: 'Prototype 3',
    modelPath: '/models/SeMa_Cutaway_Guano_Pavilion.glb'
  }
]

// -----------------------------------------
// FEATURE DATA
// -----------------------------------------

const features = [
  {
    id: 'overview',
    number: '01',
    label: 'Overview',
    description:
      'A public furniture concept exploring shared space between humans and urban wildlife, integrating comfort, sensing, and habitat features.'
  },
  {
    id: 'bench',
    number: '02',
    label: 'Bench',
    description:
      'Integrated seating creates a place for people to rest, observe, and experience the surrounding environment.'
  },
  {
    id: 'sensor',
    number: '03',
    label: 'Bat Sensor',
    description:
      'A proposed sensing system intended to support awareness and observation of bat activity around the structure.'
  },
  {
    id: 'habitat',
    number: '04',
    label: 'Bat Habitat',
    description:
      'Sheltered vertical panels explore how public furniture could incorporate spaces intended for bats.'
  },
  {
    id: 'canopy',
    number: '05',
    label: 'Canopy',
    description:
      'Two sweeping concrete surfaces create a distinctive silhouette, supported by an integrated timber structure.'
  }
]

// -----------------------------------------
// CAMERA PRESETS
// Currently shared by all three prototypes
// -----------------------------------------

const cameraPresets = {
  overview: {
    position: [3.713, 2.244, 5.132],
    target: [0, 1.2, 0]
  },
  bench: {
    position: [5.129, 1.591, 2.667],
    target: [0, 1.2, 0]
  },
  sensor: {
    position: [0.865, 1.354, 1.678],
    target: [0, 1.2, 0]
  },
  habitat: {
    position: [-1.961, 3.27, 1.629],
    target: [0, 1.2, 0]
  },
  canopy: {
    position: [1.168, 3.183, -4.175],
    target: [0, 1.2, 0]
  }
}

// -----------------------------------------
// 3D MODEL + FLOATING ANIMATION
// -----------------------------------------

function Pavilion({ modelPath }) {
  const { scene } = useGLTF(modelPath)
  const group = useRef(null)

  useFrame((state) => {
    if (!group.current) return

    const time = state.clock.elapsedTime

    group.current.position.y =
      Math.sin(time * 0.8) * 0.08
  })

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  )
}

// -----------------------------------------
// MODEL LOADING ERROR HANDLING
// -----------------------------------------

class ModelErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Failed to load 3D model:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <Html center>
          <div className="model-status">
            Failed to load model.
            <br />
            Check the GLB file path.
          </div>
        </Html>
      )
    }

    return this.props.children
  }
}

// -----------------------------------------
// CAMERA CONTROLLER
// -----------------------------------------

function CameraRig({ controlsRef }) {
  useEffect(() => {
    const controls = controlsRef.current

    if (!controls) return

    const preset = cameraPresets.overview

    controls.setLookAt(
      ...preset.position,
      ...preset.target,
      false
    )
  }, [controlsRef])

  return (
    <CameraControls
      ref={controlsRef}
      makeDefault
      smoothTime={0.9}
    />
  )
}

// -----------------------------------------
// MAIN APPLICATION
// -----------------------------------------

function App() {
  // Selected feature
  const [activeId, setActiveId] = useState('overview')

  // Selected prototype
  const [activePrototypeId, setActivePrototypeId] =
    useState('prototype1')

  // Dropdown visibility
  const [prototypeMenuOpen, setPrototypeMenuOpen] =
    useState(false)

  // References
  const cameraControlsRef = useRef(null)
  const prototypeSelectorRef = useRef(null)

  // Current feature
  const activeFeature = features.find(
    (feature) => feature.id === activeId
  )

  // Current prototype
  const activePrototype = prototypes.find(
    (prototype) => prototype.id === activePrototypeId
  ) || prototypes[0]

  // ---------------------------------------
  // CAMERA NAVIGATION
  // ---------------------------------------

  const moveToFeature = (featureId) => {
    setActiveId(featureId)

    const preset = cameraPresets[featureId]
    const controls = cameraControlsRef.current

    if (!preset || !controls) return

    controls.setLookAt(
      ...preset.position,
      ...preset.target,
      true
    )
  }

  // ---------------------------------------
  // SWITCH BETWEEN PROTOTYPES
  // ---------------------------------------

  const switchPrototype = (prototypeId) => {
    // Close dropdown
    setPrototypeMenuOpen(false)

    // Do nothing if selecting the current model
    if (prototypeId === activePrototypeId) return

    // Load selected prototype
    setActivePrototypeId(prototypeId)

    // Reset selected feature
    setActiveId('overview')

    // Reset camera to overview position
    const controls = cameraControlsRef.current
    const preset = cameraPresets.overview

    if (controls) {
      controls.setLookAt(
        ...preset.position,
        ...preset.target,
        true
      )
    }
  }

  // ---------------------------------------
  // CLOSE DROPDOWN ON OUTSIDE CLICK / ESC
  // ---------------------------------------

  useEffect(() => {
    if (!prototypeMenuOpen) return

    const handleOutsideClick = (event) => {
      if (
        prototypeSelectorRef.current &&
        !prototypeSelectorRef.current.contains(event.target)
      ) {
        setPrototypeMenuOpen(false)
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setPrototypeMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      )
      document.removeEventListener('keydown', handleEscape)
    }
  }, [prototypeMenuOpen])

  // ---------------------------------------
  // APPLICATION LAYOUT
  // ---------------------------------------

  return (
    <main className="showcase">

      {/* 3D SCENE */}
      <div className="scene">
        <Canvas
          camera={{
            position: cameraPresets.overview.position,
            fov: 45
          }}
        >
          <ambientLight intensity={1.5} />

          <directionalLight
            position={[5, 8, 5]}
            intensity={2}
          />

          {/* Dynamic model loading */}
          <ModelErrorBoundary key={activePrototype.modelPath}>
            <Suspense
              fallback={
                <Html center>
                  <div className="model-status">
                    Loading prototype...
                  </div>
                </Html>
              }
            >
              <Pavilion
                key={activePrototype.modelPath}
                modelPath={activePrototype.modelPath}
              />
            </Suspense>
          </ModelErrorBoundary>

          <CameraRig controlsRef={cameraControlsRef} />
        </Canvas>
      </div>

      {/* USER INTERFACE */}
      <div className="interface">

        {/* TOP-LEFT TITLE */}
        <header className="site-header">
          <div className="eyebrow">
            <span>TU/e · SeMa Squad</span>
            <span className="accent-line"></span>
          </div>

          <h1>More Than Human</h1>
          <p>Interactive Prototype Showcase</p>
        </header>

        {/* TOP-RIGHT PROTOTYPE DROPDOWN */}
        <div
          className="prototype-selector"
          ref={prototypeSelectorRef}
        >
          <button
            type="button"
            className="prototype-label"
            aria-expanded={prototypeMenuOpen}
            aria-controls="prototype-options"
            onClick={() =>
              setPrototypeMenuOpen(!prototypeMenuOpen)
            }
          >
            <span className="prototype-symbol">◇</span>

            <span className="prototype-text">
              <span className="small-label">
                CURRENT PROTOTYPE
              </span>

              <span className="prototype-name">
                {activePrototype.number} / {activePrototype.name}
              </span>
            </span>

            <span
              className={`prototype-chevron ${
                prototypeMenuOpen ? 'open' : ''
              }`}
              aria-hidden="true"
            >
              ▾
            </span>
          </button>

          {/* Dropdown options */}
          {prototypeMenuOpen && (
            <div
              id="prototype-options"
              className="prototype-menu glass"
              aria-label="Choose prototype"
            >
              {prototypes.map((prototype) => (
                <button
                  key={prototype.id}
                  type="button"
                  className={`prototype-option ${
                    activePrototypeId === prototype.id
                      ? 'selected'
                      : ''
                  }`}
                  aria-pressed={
                    activePrototypeId === prototype.id
                  }
                  onClick={() =>
                    switchPrototype(prototype.id)
                  }
                >
                  <span>
                    {prototype.number} / {prototype.name}
                  </span>

                  {activePrototypeId === prototype.id && (
                    <span className="option-check">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* FEATURE NAVIGATION */}
        <nav
          className="feature-navigation"
          aria-label="Explore features"
        >
          {features.map((feature) => (
            <button
              key={feature.id}
              type="button"
              className={`nav-button ${
                activeId === feature.id ? 'active' : ''
              }`}
              aria-pressed={activeId === feature.id}
              onClick={() => moveToFeature(feature.id)}
            >
              <span className="nav-number">
                {feature.number}
              </span>

              <span>{feature.label}</span>
            </button>
          ))}
        </nav>

        {/* DYNAMIC INFORMATION PANEL */}
        <section
          className="info-panel glass"
          aria-live="polite"
          key={activeFeature.id}
        >
          <div className="info-heading">
            <h2>{activeFeature.label}</h2>
            <span className="accent-line"></span>
          </div>

          <p>{activeFeature.description}</p>
        </section>

        {/* BOTTOM-LEFT INTERACTION HINT */}
        <div className="interaction-hint">
          <span className="mouse-icon"></span>
          <span>Drag to explore · Scroll to zoom</span>
        </div>

      </div>
    </main>
  )
}

export default App
