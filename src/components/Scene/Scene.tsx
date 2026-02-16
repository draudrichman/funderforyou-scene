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
  // Mobile positioning controls - adjust these to move the scene on phone screens (2D CSS positioning)
  const mobileOffsetX = -150  // Negative = move left, Positive = move right (in pixels)
  const mobileOffsetY = 200 // Negative = move up, Positive = move down (in pixels)

  // Responsive scaling based on screen size with smooth transitions
  const [scale, setScale] = useState(1)
  const [cameraZ, setCameraZ] = useState(8)
  const [scenePosition, setScenePosition] = useState<[number, number, number]>([0, 0, 0])

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth

      // Smooth scaling using clamp and linear interpolation
      // Scale from 0.6 (mobile) to 1.0 (desktop) based on viewport width
      const minWidth = 320
      const maxWidth = 1920
      const minScale = 0.6
      const maxScale = 1.0
      const minCameraZ = 11
      const maxCameraZ = 8

      // Clamp width between min and max
      const clampedWidth = Math.max(minWidth, Math.min(maxWidth, width))

      // Linear interpolation for smooth scaling
      const normalizedWidth = (clampedWidth - minWidth) / (maxWidth - minWidth)
      const smoothScale = minScale + (maxScale - minScale) * normalizedWidth
      const smoothCameraZ = minCameraZ + (maxCameraZ - minCameraZ) * normalizedWidth

      setScale(smoothScale)
      setCameraZ(smoothCameraZ)

      // Apply mobile offsets as 3D position only on mobile screens (width < 768px)
      if (width < 768) {
        // Convert pixel offsets to 3D units (divide by 100 for reasonable scale)
        setScenePosition([mobileOffsetX / 100, mobileOffsetY / 100, 0])
      } else {
        setScenePosition([0, 0, 0])
      }
    }

    // Initial check
    handleResize()

    // Add event listener
    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Create a reusable scene content component
  const SceneContent = () => (
    <>
      <OscillatingSpotlight color={spotlightColor} mirror={mirror} />

      <pointLight position={mirror ? [2, 5, -2] : [-2, 5, -2]} intensity={80} color="#fff" />

      <Suspense fallback={null}>

        {/* --- The Hero Stack (Coins) --- */}
        {/* Each coin has its own Float animation with different settings for randomness */}
        <group scale={5 * scale} position={mirror ? [-2.5 * scale, 0, 0] : [2.5 * scale, 0, 0]}>
          <CoinStack />
        </group>

        {/* --- The Background Elements (Candlesticks) --- */}
        {/* Scattered randomly in the back */}
        <group position={mirror ? [-2.5 * scale, 0, 0] : [2.5 * scale, 0, 0]}> {/* Push them down and back */}

          <Candlestick position={mirror ? [-1.2, -0.5, 0] : [1.2, -0.5, 0]} scale={1.7 * scale} glassColor={candlestickColor} />
          <Candlestick2 position={mirror ? [1, 0, 0] : [-1, 0, 0]} scale={1.7 * scale} glassColor={candlestickColor} />
          <Candlestick3 position={mirror ? [-1, 1, 0] : [1, 1, 0]} scale={1.7 * scale} glassColor={candlestickColor} />


        </group>

      </Suspense>
    </>
  )

  return (
    <Canvas
      className="h-full w-full block"
      gl={{ antialias: false }}
    >
      <PerspectiveCamera makeDefault position={[0, 0, cameraZ]} fov={35} />
      <Environment preset="night" environmentIntensity={0.3} />

      {/* <ambientLight intensity={0.2} /> */}

      {/* Scene Content - Wrapped in group for mobile positioning */}
      <group position={scenePosition}>
        <SceneContent />
      </group>

      <EffectComposer enableNormalPass={false}>
        <Bloom luminanceThreshold={1} mipmapBlur intensity={0.8} />
      </EffectComposer>

      {/* Optional: Limit rotation so user doesn't get lost */}
      <OrbitControls enableZoom={false} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />
    </Canvas>
  )
}