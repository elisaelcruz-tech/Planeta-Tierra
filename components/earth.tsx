'use client'

import { useRef } from 'react'
import { useTexture } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { GLOBE_RADIUS } from '@/lib/geo'

interface EarthProps {
  onPick: (point: THREE.Vector3) => void
}

export function Earth({ onPick }: EarthProps) {
  const texture = useTexture('/textures/earth.jpg')
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const down = useRef<{ x: number; y: number; t: number } | null>(null)

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    down.current = { x: e.clientX, y: e.clientY, t: performance.now() }
  }

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!down.current) return
    const dx = e.clientX - down.current.x
    const dy = e.clientY - down.current.y
    const moved = Math.hypot(dx, dy)
    const elapsed = performance.now() - down.current.t
    down.current = null
    // Treat as a tap only when the pointer barely moved (not a drag/rotate).
    if (moved < 6 && elapsed < 600 && e.point) {
      e.stopPropagation()
      onPick(e.point.clone())
    }
  }

  return (
    <mesh onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <sphereGeometry args={[GLOBE_RADIUS, 96, 96]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.85}
        metalness={0.05}
      />
    </mesh>
  )
}
