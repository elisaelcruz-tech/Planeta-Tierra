'use client'

import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { Earth } from './earth'
import { Atmosphere } from './atmosphere'
import { Marker } from './marker'
import { latLonToVector3 } from '@/lib/geo'

export interface FocusTarget {
  lat: number
  lon: number
  nonce: number
}

interface SceneProps {
  onPick: (point: THREE.Vector3) => void
  marker: { lat: number; lon: number; color: string } | null
  focus: FocusTarget | null
}

function CameraRig({ focus }: { focus: FocusTarget | null }) {
  const { camera } = useThree()
  const controlsRef = useRef<any>(null)
  const target = useRef<THREE.Vector3 | null>(null)
  const dist = useRef(5)
  const lastNonce = useRef(0)

  useEffect(() => {
    if (!focus || focus.nonce === lastNonce.current) return
    lastNonce.current = focus.nonce
    dist.current = camera.position.length()
    const dir = latLonToVector3(focus.lat, focus.lon, 1).normalize()
    target.current = dir.multiplyScalar(dist.current)
    if (controlsRef.current) controlsRef.current.autoRotate = false
  }, [focus, camera])

  useFrame(() => {
    const controls = controlsRef.current
    if (target.current) {
      const next = camera.position.clone().lerp(target.current, 0.09)
      next.setLength(dist.current)
      camera.position.copy(next)
      if (next.angleTo(target.current) < 0.015) {
        target.current = null
        if (controls) controls.autoRotate = true
      }
    }
    controls?.update()
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      minDistance={2.6}
      maxDistance={9}
      autoRotate
      autoRotateSpeed={0.3}
      makeDefault
    />
  )
}

export function Scene({ onPick, marker, focus }: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.4, 5], fov: 45 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#060b18']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 3, 5]} intensity={2.1} color="#fff6e8" />
      <directionalLight position={[-6, -2, -4]} intensity={0.35} color="#3fb6d3" />

      <Stars radius={120} depth={60} count={4500} factor={4} saturation={0} fade speed={0.6} />

      <Suspense fallback={null}>
        <Earth onPick={onPick} />
      </Suspense>
      <Atmosphere />
      {marker && <Marker lat={marker.lat} lon={marker.lon} color={marker.color} />}

      <CameraRig focus={focus} />
    </Canvas>
  )
}
