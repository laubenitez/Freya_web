"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface ShadeOption {
  id: string;
  name: string;
  code: string;
  hex: string;
  finish: "Satinado" | "Mate" | "Gloss";
  roughness: number;
  clearcoat: number;
}

function createPressedPowderTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const imgData = ctx.createImageData(256, 256);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const grain = 115 + Math.random() * 45;
    imgData.data[i] = grain;
    imgData.data[i + 1] = grain;
    imgData.data[i + 2] = grain;
    imgData.data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  texture.needsUpdate = true;
  return texture;
}

export default function BlushCompactModel({
  selectedShade,
}: {
  selectedShade: ShadeOption;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  const powderTexture = useMemo(() => createPressedPowderTexture(), []);

  const compactCaseMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#141212"),
        metalness: 0.2,
        roughness: 0.34,
        clearcoat: 0.5,
        clearcoatRoughness: 0.18,
      }),
    []
  );

  const silverRimMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#d4d8dd"),
        metalness: 0.94,
        roughness: 0.2,
        clearcoat: 0.5,
      }),
    []
  );

  const mirrorMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#eef2f6"),
        metalness: 0.98,
        roughness: 0.05,
      }),
    []
  );

  useEffect(() => {
    return () => {
      powderTexture.dispose();
      compactCaseMaterial.dispose();
      silverRimMaterial.dispose();
      mirrorMaterial.dispose();
    };
  }, [
    powderTexture,
    compactCaseMaterial,
    silverRimMaterial,
    mirrorMaterial,
  ]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    elapsedRef.current += step;
    if (groupRef.current) {
      groupRef.current.rotation.y += step * 0.32;
    }
  });

  // Base inferior del compact en y = 0 para pegarlo exacto a la superficie del podio
  return (
    <group ref={groupRef} rotation={[0, 0, 0]}>
      {/* Base del compact negro (altura 0.24 -> centro en +0.12, base inferior en 0) */}
      <mesh
        position={[0, 0.12, 0]}
        material={compactCaseMaterial}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[1.15, 1.12, 0.24, 64]} />
      </mesh>

      {/* Aro metálico plateado encajado encima de la base */}
      <mesh
        position={[0, 0.25, 0]}
        material={silverRimMaterial}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[1.03, 1.03, 0.04, 64]} />
      </mesh>

      {/* Pan de rubor prensado con color y acabado dinámicos */}
      <mesh position={[0, 0.275, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.96, 0.94, 0.06, 64]} />
        <meshPhysicalMaterial
          color={selectedShade.hex}
          roughness={selectedShade.roughness}
          metalness={0.04}
          clearcoat={selectedShade.clearcoat}
          clearcoatRoughness={0.25}
          sheen={0.45}
          sheenRoughness={0.55}
          sheenColor="#ffe5e8"
          bumpMap={powderTexture}
          bumpScale={0.008}
        />
      </mesh>

      {/* Bisagra trasera: gira limpiamente sobre el borde z = -1.12 */}
      <group position={[0, 0.22, -1.12]} rotation={[-0.95, 0, 0]}>
        <mesh
          position={[0, 0.04, 1.12]}
          material={compactCaseMaterial}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[1.15, 1.15, 0.1, 64]} />
        </mesh>
        <mesh
          position={[0, -0.012, 1.12]}
          material={mirrorMaterial}
          receiveShadow
        >
          <cylinderGeometry args={[0.9, 0.9, 0.015, 64]} />
        </mesh>
      </group>
    </group>
  );
}