
import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, GizmoHelper, GizmoViewport } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import {
  Activity, Box, Car, GitBranch, Layers,
  MousePointer2, Road, Settings, ZoomIn
} from 'lucide-react'
import './App.css'

type Point = [number, number, number]

type RoadData = {
  id: number
  start: Point
  end: Point
  width: number
}


function getRoadIntersections(roads: RoadData[]): Point[] {
  const intersections: Point[] = []

  for (let i = 0; i < roads.length; i++) {
    for (let j = i + 1; j < roads.length; j++) {
      const a = roads[i]
      const b = roads[j]

      const x1 = a.start[0]
      const z1 = a.start[2]
      const x2 = a.end[0]
      const z2 = a.end[2]

      const x3 = b.start[0]
      const z3 = b.start[2]
      const x4 = b.end[0]
      const z4 = b.end[2]

      const denominator =
        (x1 - x2) * (z3 - z4) -
        (z1 - z2) * (x3 - x4)

      if (Math.abs(denominator) < 0.0001) continue

      const t =
        ((x1 - x3) * (z3 - z4) -
          (z1 - z3) * (x3 - x4)) / denominator

      const u =
        -((x1 - x2) * (z1 - z3) -
          (z1 - z2) * (x1 - x3)) / denominator

      if (t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999) {
        const x = x1 + t * (x2 - x1)
        const z = z1 + t * (z2 - z1)

        intersections.push([x, 0.3, z])
      }
    }
  }

  return intersections
}

type Tool = 'select' | 'road' | 'junction' | 'vehicle' | 'layers'


function RoadMesh({ road }: { road: RoadData }) {
  const dx = road.end[0] - road.start[0]
  const dz = road.end[2] - road.start[2]
  const length = Math.sqrt(dx * dx + dz * dz)
  const angle = Math.atan2(dx, dz)

  const dashCount = Math.floor(length / 2)

  return (
    <group
      position={[
        (road.start[0] + road.end[0]) / 2,
        0,
        (road.start[2] + road.end[2]) / 2
      ]}
      rotation={[0, angle, 0]}
    >
      {/* Asphalt surface */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[road.width, 0.15, length]} />
        <meshStandardMaterial color="#394957" roughness={0.9} />
      </mesh>

      {/* Dashed yellow centre line */}
      {Array.from({ length: dashCount }, (_, i) => (
        <mesh
          key={i}
          position={[0, 0.165, -length / 2 + 1 + i * 2]}
        >
          <boxGeometry args={[0.10, 0.015, 0.9]} />
          <meshStandardMaterial
            color="#E5BB55"
            emissive="#493512"
          />
        </mesh>
      ))}

      {/* White edge markings */}
      {[-1, 1].map(side => (
        <mesh
          key={side}
          position={[
            side * (road.width / 2 - 0.2),
            0.165,
            0
          ]}
        >
          <boxGeometry args={[0.12, 0.015, length - 0.2]} />
          <meshStandardMaterial color="#E5E9E8" />
        </mesh>
      ))}
    </group>
  )
}


function Scene({
  roads,
  activeTool,
  pendingStart,
  onGroundClick
}: {
  roads: RoadData[]
  activeTool: Tool
  pendingStart: Point | null
  onGroundClick: (point: Point) => void
}) {
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()

    if (activeTool !== 'road') return

    const x = Math.round(event.point.x)
    const z = Math.round(event.point.z)

    onGroundClick([x, 0, z])
  }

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

      {/* Invisible ground surface used for road placement */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        onPointerDown={handleClick}
      >
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {roads.map(road => (
        <RoadMesh key={road.id} road={road} />
      ))}
      {getRoadIntersections(roads).map((point, index) => (
        <mesh key={`junction-${index}`} position={point}>
          <cylinderGeometry args={[1.2, 1.2, 0.25, 24]} />
          <meshStandardMaterial
            color="#E5A63B"
            roughness={0.8}
            emissive="#5A3510"
          />
        </mesh>
      ))}

      {roads.flatMap(road => [road.start, road.end]).map((point, index) => (
        <mesh key={index} position={[point[0], 0.2, point[2]]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#70c7ae" />
        </mesh>
      ))}

      {pendingStart && (
        <mesh position={[pendingStart[0], 0.25, pendingStart[2]]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#f0b45c" emissive="#8a5010" />
        </mesh>
      )}

      <OrbitControls makeDefault enabled={activeTool !== 'road'} />

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport />
      </GizmoHelper>
    </>
  )
}

function App() {
  const [activeTool, setActiveTool] = useState<Tool>('select')
  const [roads, setRoads] = useState<RoadData[]>([])
  const [pendingStart, setPendingStart] = useState<Point | null>(null)

  const handleGroundClick = (point: Point) => {
    if (!pendingStart) {
      setPendingStart(point)
      return
    }

    const dx = point[0] - pendingStart[0]
    const dz = point[2] - pendingStart[2]
    const length = Math.sqrt(dx * dx + dz * dz)

    if (length < 1) {
      setPendingStart(null)
      return
    }

    setRoads(current => [
      ...current,
      {
        id: Date.now(),
        start: pendingStart,
        end: point,
        width: 7
      }
    ])

    setPendingStart(null)
  }

  const selectTool = (tool: Tool) => {
    setActiveTool(tool)
    setPendingStart(null)
  }
  const junctionCount = getRoadIntersections(roads).length

  return (
    <main className="workspace">
      <header className="topbar">
        <div className="brand"><Activity size={22} /> URBANFLOW</div>

        <div className="project-name">
          Untitled City <span>● Saved</span>
        </div>

        <div className="top-actions">
          <button onClick={() => {
            console.log('Current road network:', roads)
          }}>
            Save Project
          </button>
          <button className="primary" disabled>
            Run Simulation
          </button>
        </div>
      </header>

      <section className="main-layout">
        <aside className="sidebar">
          <h3>CONSTRUCTION</h3>

          <button
            className={`tool ${activeTool === 'select' ? 'active' : ''}`}
            onClick={() => selectTool('select')}
          >
            <MousePointer2 /> Select
          </button>

          <button
            className={`tool ${activeTool === 'road' ? 'active' : ''}`}
            onClick={() => selectTool('road')}
          >
            <Road /> Road
          </button>

          <button
            className={`tool ${activeTool === 'junction' ? 'active' : ''}`}
            onClick={() => selectTool('junction')}
          >
            <GitBranch /> Junction
          </button>

          <button
            className={`tool ${activeTool === 'vehicle' ? 'active' : ''}`}
            onClick={() => selectTool('vehicle')}
          >
            <Car /> Vehicle
          </button>

          <button
            className={`tool ${activeTool === 'layers' ? 'active' : ''}`}
            onClick={() => selectTool('layers')}
          >
            <Layers /> Layers
          </button>

          <div className="sidebar-bottom">
            <Settings size={17} /> Project Settings
          </div>
        </aside>

        <section className="viewport">
          <div className="viewport-label">
            <Box size={16} /> 3D VIEWPORT
          </div>

          <Canvas camera={{ position: [12, 12, 12], fov: 45 }}>
            <Scene
              roads={roads}
              activeTool={activeTool}
              pendingStart={pendingStart}
              onGroundClick={handleGroundClick}
            />
          </Canvas>

          <div className="viewport-footer">
            {activeTool === 'road'
              ? pendingStart
                ? 'ROAD TOOL · SELECT ENDPOINT'
                : 'ROAD TOOL · SELECT START POINT'
              : 'PERSPECTIVE · METRIC · WORLD COORDINATES'}
          </div>
        </section>

        <aside className="properties">
          <h3>PROPERTIES</h3>

          <p className="muted">
            {pendingStart
              ? 'Road start point selected'
              : 'No object selected'}
          </p>

          <div className="property-card">
            <Activity size={20} />
            <div>
              <strong>UrbanFlow Engine</strong>
              <p>Network geometry editor</p>
            </div>
          </div>

          <h3>SIMULATION</h3>
          <div className="status">
            <span /> Engine Offline
          </div>

          <h3>SCENE INFORMATION</h3>
          <p className="muted">Objects: {roads.length}</p>
          <p className="muted">Roads: {roads.length}</p>
          <p className="muted">Junctions: {junctionCount}</p>

          <h3>ROAD PARAMETERS</h3>
          <p className="muted">Default width: 7 m</p>
          <p className="muted">Grid snap: 1 m</p>
        </aside>
      </section>

      <footer className="statusbar">
        <span>URBANFLOW v0.1.0</span>
        <span>{roads.length} roads · Ready</span>
        <span><ZoomIn size={14} /> 100%</span>
      </footer>
    </main>
  )
}

export default App
