'use client'

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GLOBE_RADIUS, latLonToVector3 } from '@/lib/geo'

interface MarkerProps {
  lat: number
  lon: number
  color: string
}

export function Marker({ lat, lon, color }: MarkerProps) {
  const ringRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  const { position, quaternion } = useMemo(() => {
    const dir = latLonToVector3(lat, lon, 1).normalize()
    const pos = dir.clone().multiplyScalar(GLOBE_RADIUS * 1.003)
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      dir
    )
    return { position: pos, quaternion: quat }
  }, [lat, lon])

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    const pulse = 1 + Math.sin(t * 3) * 0.18
    if (ringRef.current) {
      ringRef.current.scale.setScalar(pulse)
      const mat = ringRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.5 + Math.sin(t * 3) * 0.25
    }
    if (glowRef.current) {
      glowRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.1)
    }
  })

  return (
    <group position={position} quaternion={quaternion}>
      {/* core dot */}
      <mesh ref={glowRef}>
        <circleGeometry args={[0.028, 32]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* pulsing ring */}
      <mesh ref={ringRef} position={[0, 0, 0.001]}>
        <ringGeometry args={[0.045, 0.06, 40]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}
