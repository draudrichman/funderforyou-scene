"use client"


import { type JSX } from 'react'
import { useGLTF } from '@react-three/drei'
import type { GLTF } from 'three-stdlib'
import * as THREE from 'three'

type GLTFResult = GLTF & {
    nodes: {
        pCylinder7_standardSurface1_0: THREE.Mesh
    }
}

export default function Coin(props: JSX.IntrinsicElements['group']) {
    const { nodes } = useGLTF('/coinplain.glb') as unknown as GLTFResult

    return (
        <group {...props} dispose={null}>
            <group scale={0.01}>
                <mesh
                    geometry={nodes.pCylinder7_standardSurface1_0.geometry}
                    scale={[9.86, 1.458, 9.86]}
                >
                    <meshStandardMaterial
                        color="#ffffff"
                        metalness={0.8}       // Fully metallic
                        roughness={0.05}    // Polished silver
                        envMapIntensity={0} // Strong reflections
                    />
                </mesh>
            </group>
        </group>
    )
}

useGLTF.preload('/coinplain.glb')