"use client"

import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, SpotLight } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Suspense, useRef, useState, useEffect } from 'react'
import Candlestick from './Candlestick'
import Candlestick2 from './Candlestick2'
import Candlestick3 from './Candlestick3'
import CoinStack from './CoinStack'
import * as THREE from 'three'

interface OscillatingSpotlightProps {
  color: string
  mirror?: boolean
}

function OscillatingSpotlight({ color, mirror = false }: OscillatingSpotlightProps) {
  const targetRef = useRef<THREE.Object3D>(null)
  const [target, setTarget] = useState<THREE.Object3D | null>(null)

  useEffect(() => {
    if (targetRef.current) {
      setTarget(targetRef.current)
    }
  }, [])

  useFrame(({ clock }) => {
    if (targetRef.current) {
      // Oscillate the Y position of the target up and down
      const oscillation = Math.sin(clock.getElapsedTime() * 0) * 0 // Adjust speed (1.5) and range (2)
      targetRef.current.position.y = oscillation
    }
  })

  // Mirror the positions if mirror is true
  const targetPosition: [number, number, number] = mirror ? [-2, 0, 0] : [2, 0, 0]
  const spotlightPosition: [number, number, number] = mirror ? [2, 5, -2] : [-2, 5, -2]

  return (
    <>
      <object3D ref={targetRef} position={targetPosition} />
      {target && (
        <SpotLight
          position={spotlightPosition}  // Mirrored position based on mirror prop
          target={target} // Use the animated target
          color={color}           // Dynamic color from props
          distance={12}           // How far the beam goes
          angle={0.25}            // How wide the beam is (keep it narrow)
          attenuation={10}        // How fast it fades out (higher = softer)
          anglePower={5}          // Sharpness of the edges (higher = sharper cone)
          opacity={0.6}           // Visibility of the "fog"
        />
      )}
    </>
  )
}

interface SceneProps {
  spotlightColor?: string
  candlestickColor?: string
  mirror?: boolean
}

export default function Scene({
  spotlightColor = "#4ae79e",
  candlestickColor = "#4ae79e",
  mirror = false
}: SceneProps) {
  // Create a reusable scene content component
  const SceneContent = () => (
    <>
      <OscillatingSpotlight color={spotlightColor} mirror={mirror} />

      <pointLight position={mirror ? [2, 5, -2] : [-2, 5, -2]} intensity={200} color="#fff" />

      <Suspense fallback={null}>

        {/* --- The Hero Stack (Coins) --- */}
        {/* Each coin has its own Float animation with different settings for randomness */}
        <group scale={5} position={mirror ? [-2.5, 0, 0] : [2.5, 0, 0]}>
          {/* Top Coin */}
          <CoinStack />
        </group>

        {/* --- The Background Elements (Candlesticks) --- */}
        {/* Scattered randomly in the back */}
        <group position={mirror ? [-2.5, 0, 0] : [2.5, 0, 0]}> {/* Push them down and back */}

          <Candlestick position={mirror ? [-1.2, -0.5, 0] : [1.2, -0.5, 0]} scale={1.7} glassColor={candlestickColor} />
          <Candlestick2 position={mirror ? [1, 0, 0] : [-1, 0, 0]} scale={1.7} glassColor={candlestickColor} />
          <Candlestick3 position={mirror ? [-1, 1, 0] : [1, 1, 0]} scale={1.7} glassColor={candlestickColor} />


        </group>

      </Suspense>
    </>
  )

  return (
    <Canvas className="h-full w-full block" gl={{ antialias: false }}>
      <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={35} />
      <Environment preset="night" />

      {/* <ambientLight intensity={0.2} /> */}

      {/* Scene Content - Only one version shown */}
      <SceneContent />

      <EffectComposer enableNormalPass={false}>
        <Bloom luminanceThreshold={1} mipmapBlur intensity={1.5} />
      </EffectComposer>

      {/* Optional: Limit rotation so user doesn't get lost */}
      <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />
    </Canvas>
  )
}