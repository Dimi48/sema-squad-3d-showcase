
import { Component, Suspense, useState, useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { CameraControls, useGLTF, Html } from '@react-three/drei'

// -----------------------------------------
// PROTOTYPE DATA
// Display order: old 2 -> old 1 -> old 3
// Internal IDs and GLB paths stay unchanged
// -----------------------------------------

const prototypes = [
  {
    id: 'prototype2',
    number: '01',
    name: 'Bench & Lantern',
    modelPath: '/models/benchproto.glb'
  },
  {
    id: 'prototype1',
    number: '02',
    name: 'Bat Canopy',
    modelPath: '/models/SemaModel.glb'
  },
  {
    id: 'prototype3',
    number: '03',
    name: 'Bat Habitat Pavilion',
    modelPath: '/models/SeMa_Cutaway_Guano_Pavilion.glb'
  }
]

// -----------------------------------------
// PROTOTYPE 1: BENCH & LANTERN
// Original model ID: prototype2
// -----------------------------------------

const benchLanternFeatures = [
  {
    id: 'overview',
    number: '01',
    label: 'Overview',
    description:
      'This concept explores how everyday public furniture can create opportunities for people to engage with urban wildlife. By combining a traditional park bench with a decorative streetlamp and bat-inspired elements, the design aims to bring attention to the often-overlooked animals that share our cities.'
  },
  {
    id: 'bench',
    number: '02',
    label: 'Bench',
    description:
      'A traditional wooden bench provides a familiar place for people to sit, rest, and observe their surroundings. Its recognizable design makes the concept approachable within a public environment.'
  },
  {
    id: 'lamp',
    number: '03',
    label: 'Lamp & Bats',
    description:
      'A Victorian-inspired streetlamp and sculptural bat elements introduce the more-than-human perspective. The design uses familiar urban furniture to encourage curiosity and awareness about bats living alongside people.'
  }
]

// -----------------------------------------
// PROTOTYPE 2: BAT CANOPY
// Original model ID: prototype1
// -----------------------------------------

const batCanopyFeatures = [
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
// PROTOTYPE 3: BAT HABITAT PAVILION
// -----------------------------------------

const batHabitatFeatures = [
  {
    id: 'overview',
    number: '01',
    label: 'Overview',
    description:
      'A bat-inspired public furniture concept combining sheltered seating with an integrated bat habitat. The design explores how humans and urban wildlife can share the same space.'
  },
  {
    id: 'drawer',
    number: '02',
    label: 'Guano Drawer',
    description:
      'A removable collection tray is integrated into the base of the structure. It is designed to collect bat droppings and allow easier maintenance of the proposed habitat.'
  },
  {
    id: 'awareness',
    number: '03',
    label: 'Awareness Panel',
    description:
      'An educational panel on the rear of the structure introduces visitors to urban bats, their ecological importance, and the value of protecting their habitats.'
  },
  {
    id: 'entrance',
    number: '04',
    label: 'Bat Entrance',
    description:
      'The bat-wing-inspired canopy incorporates a sheltered entrance leading into the internal roosting compartments, exploring how habitat can be integrated into public furniture.'
  }
]

// -----------------------------------------
// FEATURES BY INTERNAL MODEL ID
// -----------------------------------------

const featuresByPrototype = {
  prototype1: batCanopyFeatures,
  prototype2: benchLanternFeatures,
  prototype3: batHabitatFeatures
}

// -----------------------------------------
// PROTOTYPE 1 CAMERA PRESETS
// BENCH & LANTERN
// FINAL CAPTURED COORDINATES
// -----------------------------------------

const benchLanternCameraPresets = {
  overview: {
    position: [3.713, 2.244, 5.132],
    target: [0, 1.2, 0]
  },
  bench: {
    position: [-4.301, 2.103, 3.776],
    target: [0, 1.2, 0]
  },
  lamp: {
    position: [1.413, 4.228, 1.519],
    target: [0, 1.2, 0]
  }
}

// -----------------------------------------
// PROTOTYPE 2 CAMERA PRESETS
// BAT CANOPY
// EXISTING CAMERA POSITIONS
// -----------------------------------------

const batCanopyCameraPresets = {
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
// PROTOTYPE 3 CAMERA PRESETS
// BAT HABITAT PAVILION
// PREVIOUSLY CAPTURED POSITIONS
// -----------------------------------------

const batHabitatCameraPresets = {
  overview: {
    position: [3.713, 2.244, 5.132],
    target: [0, 1.2, 0]
  },
  drawer: {
    position: [-3.382, 1.23, 3.499],
    target: [0, 1.2, 0]
  },
  awareness: {
    position: [-2.382, 1.701, -4.291],
    target: [0, 1.2, 0]
  },
  entrance: {
    position: [-4.856, 2.069, -0.055],
    target: [0, 1.2, 0]
  }
}

// -----------------------------------------
// CAMERA PRESETS BY INTERNAL MODEL ID
// -----------------------------------------

const cameraPresetsByPrototype = {
  prototype1: batCanopyCameraPresets,
  prototype2: benchLanternCameraPresets,
  prototype3: batHabitatCameraPresets
}

// -----------------------------------------
// INITIAL MODEL AND CAMERA
// -----------------------------------------

const INITIAL_PROTOTYPE_ID = 'prototype2'

const INITIAL_CAMERA =
  cameraPresetsByPrototype[INITIAL_PROTOTYPE_ID].overview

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

    controls.setLookAt(
      ...INITIAL_CAMERA.position,
      ...INITIAL_CAMERA.target,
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
  // Start with Bench & Lantern
  const [activePrototypeId, setActivePrototypeId] =
    useState(INITIAL_PROTOTYPE_ID)

  // Selected feature
  const [activeId, setActiveId] =
    useState('overview')

  // Prototype dropdown visibility
  const [prototypeMenuOpen, setPrototypeMenuOpen] =
    useState(false)

  // References
  const cameraControlsRef = useRef(null)
  const prototypeSelectorRef = useRef(null)

  // ---------------------------------------
  // ACTIVE PROTOTYPE DATA
  // ---------------------------------------

  const activePrototype = prototypes.find(
    (prototype) => prototype.id === activePrototypeId
  ) || prototypes[0]

  const activeFeatures =
    featuresByPrototype[activePrototype.id]

  const activeCameraPresets =
    cameraPresetsByPrototype[activePrototype.id]

  const activeFeature = activeFeatures.find(
    (feature) => feature.id === activeId
  ) || activeFeatures[0]

  // ---------------------------------------
  // CAMERA NAVIGATION
  // ---------------------------------------

  const moveToFeature = (featureId) => {
    const preset = activeCameraPresets[featureId]

    if (!preset) return

    setActiveId(featureId)

    const controls = cameraControlsRef.current

    if (!controls) return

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
    setPrototypeMenuOpen(false)

    if (prototypeId === activePrototypeId) return

    // Change the selected model
    setActivePrototypeId(prototypeId)

    // Start each model on its Overview
    setActiveId('overview')

    const preset =
      cameraPresetsByPrototype[prototypeId]?.overview

    const controls = cameraControlsRef.current

    if (!preset || !controls) return

    controls.setLookAt(
      ...preset.position,
      ...preset.target,
      true
    )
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

    document.addEventListener(
      'pointerdown',
      handleOutsideClick
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutsideClick
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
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
            position: INITIAL_CAMERA.position,
            fov: 45
          }}
        >
          <ambientLight intensity={1.5} />

          <directionalLight
            position={[5, 8, 5]}
            intensity={2}
          />

          {/* Dynamic model loading */}
          <ModelErrorBoundary
            key={activePrototype.modelPath}
          >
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

          <CameraRig
            controlsRef={cameraControlsRef}
          />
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
            <span className="prototype-symbol">
              ◇
            </span>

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
                    <span className="option-check">
                      ✓
                    </span>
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
          {activeFeatures.map((feature) => (
            <button
              key={feature.id}
              type="button"
              className={`nav-button ${
                activeId === feature.id ? 'active' : ''
              }`}
              aria-pressed={activeId === feature.id}
              onClick={() =>
                moveToFeature(feature.id)
              }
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
          key={`${activePrototypeId}-${activeFeature.id}`}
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
          <span>
            Drag to explore · Scroll to zoom
          </span>
        </div>

      </div>
    </main>
  )
}

export default App
