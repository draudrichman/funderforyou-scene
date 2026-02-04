"use client"


import { type JSX, useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'
import * as THREE from 'three'
import gsap from 'gsap'

type CandlestickProps = JSX.IntrinsicElements['group'] & {
    glassColor?: string
}

type GLTFResult = GLTF & {
    nodes: {
        Cylinder: THREE.Mesh
        Cube: THREE.Mesh
    }
    materials: {
        Metal: THREE.MeshStandardMaterial
        Glass: THREE.MeshStandardMaterial
    }
}

export default function Candlestick3(props: CandlestickProps) {
    const { glassColor = "#4ae79e", ...groupProps } = props
    const { nodes } = useGLTF('/candlestick3.glb') as unknown as GLTFResult
    const groupRef = useRef<THREE.Group>(null)

    useEffect(() => {
        if (groupRef.current) {
            // Rotate back and forth on Y-axis: -80 degrees to +80 degrees
            gsap.to(groupRef.current.rotation, {
                y: Math.PI * 80 / 180, // 80 degrees in radians
                duration: 2.6,
                ease: 'power1.inOut',
                yoyo: true,
                repeat: -1,
            })
        }
    }, [])

    return (
        <group ref={groupRef} {...groupProps} dispose={null}>
            {/* 1. The Inner Stick (Metal) */}
            <mesh
                geometry={nodes.Cylinder.geometry}
                scale={[0.393, 0.272, 0.393]}
            >
                <meshStandardMaterial
                    color="#a0a0a0"
                    metalness={1}
                    roughness={0.2}
                    emissive="#4f46e5"     // Make the metal glow blue
                    emissiveIntensity={0}  // Strength of the glow
                    toneMapped={false}
                />
            </mesh>

            {/* 2. The Outer Block (Glass) */}
            <mesh
                geometry={nodes.Cube.geometry}
                rotation={[-Math.PI, 0, -Math.PI]}
                scale={[0.045, 0.112, 0.045]}
            >
                <meshPhysicalMaterial
                    color={glassColor}
                    metalness={0.8}
                    roughness={0.05}
                    transmission={1}
                    thickness={0.5}
                    ior={1.5}
                />
            </mesh>
        </group>
    )
}

useGLTF.preload('/candlestick3.glb')
