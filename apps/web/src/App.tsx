
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, GizmoHelper, GizmoViewport } from '@react-three/drei'
import { Activity, Box, Car, GitBranch, Layers, MousePointer2, Road, Settings, ZoomIn } from 'lucide-react'
import './App.css'

function Scene() {
  return (
    <>
      <color attach="background" args={['#101820']} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 15, 10]} intensity={1.5} />

      <Grid
        infiniteGrid
        cellSize={1}
        sectionSize={5}
        cellColor="#273747"
        sectionColor="#405469"
        fadeDistance={80}
        position={[0, -0.01, 0]}
      />

      <axesHelper args={[5]} />

      <OrbitControls makeDefault />
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport />
      </GizmoHelper>
    </>
  )
}

function App() {
  return (
    <main className="workspace">
      <header className="topbar">
        <div className="brand"><Activity size={22} /> URBANFLOW</div>
        <div className="project-name">Untitled City <span>● Saved</span></div>
        <div className="top-actions">
          <button>Save Project</button>
          <button className="primary">Run Simulation</button>
        </div>
      </header>

      <section className="main-layout">
        <aside className="sidebar">
          <h3>CONSTRUCTION</h3>
          <button className="tool active"><MousePointer2 /> Select</button>
          <button className="tool"><Road /> Road</button>
          <button className="tool"><GitBranch /> Junction</button>
          <button className="tool"><Car /> Vehicle</button>
          <button className="tool"><Layers /> Layers</button>

          <div className="sidebar-bottom">
            <Settings size={17} /> Project Settings
          </div>
        </aside>

        <section className="viewport">
          <div className="viewport-label">
            <Box size={16} /> 3D VIEWPORT
          </div>
          <Canvas camera={{ position: [12, 12, 12], fov: 45 }}>
            <Scene />
          </Canvas>
          <div className="viewport-footer">
            PERSPECTIVE · METRIC · WORLD COORDINATES
          </div>
        </section>

        <aside className="properties">
          <h3>PROPERTIES</h3>
          <p className="muted">No object selected</p>
          <div className="property-card">
            <Activity size={20} />
            <div>
              <strong>UrbanFlow Engine</strong>
              <p>Awaiting network geometry</p>
            </div>
          </div>
          <h3>SIMULATION</h3>
          <div className="status"><span /> Engine Offline</div>
          <h3>SCENE INFORMATION</h3>
          <p className="muted">Objects: 0</p>
          <p className="muted">Roads: 0</p>
          <p className="muted">Junctions: 0</p>
        </aside>
      </section>

      <footer className="statusbar">
        <span>URBANFLOW v0.1.0</span>
        <span>Ready · No simulation running</span>
        <span><ZoomIn size={14} /> 100%</span>
      </footer>
    </main>
  )
}

export default App
