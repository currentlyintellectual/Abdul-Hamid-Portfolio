
import { Canvas, useFrame } from '@react-three/fiber'
import {
  Float,
  MeshDistortMaterial,
  Sparkles,
} from '@react-three/drei'

import { useRef } from 'react'

function CoreObject() {
  const coreRef = useRef(null)
  const outerRingRef = useRef(null)
  const innerRingRef = useRef(null)

  useFrame((state, delta) => {
    const { pointer } = state

    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.15
      coreRef.current.rotation.y += delta * 0.25

      coreRef.current.rotation.x +=
        (pointer.y * 0.15 - coreRef.current.rotation.x) * 0.025
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += delta * 0.12
      outerRingRef.current.rotation.y += delta * 0.18
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= delta * 0.1
      innerRingRef.current.rotation.y += delta * 0.2
    }
  })

  return (
    <group>

      {/* Floating central object */}
      <Float
        speed={2}
        rotationIntensity={0.5}
        floatIntensity={0.7}
      >
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.15, 3]} />

          <MeshDistortMaterial
            color="#8b5cf6"
            emissive="#4c1d95"
            emissiveIntensity={0.8}
            roughness={0.2}
            metalness={0.8}
            distort={0.25}
            speed={2}
          />
        </mesh>
      </Float>

      {/* Outer ring */}
      <mesh ref={outerRingRef} rotation={[1.1, 0.3, 0]}>
        <torusGeometry args={[1.65, 0.018, 16, 120]} />

        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Inner ring */}
      <mesh ref={innerRingRef} rotation={[0.5, 1, 0.5]}>
        <torusGeometry args={[1.4, 0.012, 16, 120]} />

        <meshStandardMaterial
          color="#a78bfa"
          emissive="#8b5cf6"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Small particles */}
      <Sparkles
        count={65}
        scale={5}
        size={2}
        speed={0.4}
        color="#a78bfa"
      />

    </group>
  )
}

function TechCore() {
  return (
    <div className="tech-core-container" aria-label="Animated 3D technology object">

      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.2} />

        <pointLight
          position={[3, 3, 3]}
          intensity={25}
          color="#8b5cf6"
        />

        <pointLight
          position={[-3, -2, 2]}
          intensity={15}
          color="#22d3ee"
        />

        <CoreObject />
      </Canvas>

    </div>
  )
}

export default TechCore
