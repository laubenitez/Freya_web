"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useFBX,
} from "@react-three/drei";
import * as THREE from "three";
import BlushCompactModel, { type ShadeOption } from "./BlushCompactModel";

const LIPSTICK_SHADES: ShadeOption[] = [
  {
    id: "rouge-rubi",
    name: "Rojo Rubí",
    code: "01",
    hex: "#9e1b24",
    finish: "Satinado",
    roughness: 0.28,
    clearcoat: 0.45,
  },
  {
    id: "terracota-marea",
    name: "Terracota Tibia",
    code: "02",
    hex: "#b54b38",
    finish: "Mate",
    roughness: 0.55,
    clearcoat: 0.12,
  },
  {
    id: "rosa-nude",
    name: "Rosa Pétalo",
    code: "03",
    hex: "#c96f74",
    finish: "Satinado",
    roughness: 0.3,
    clearcoat: 0.4,
  },
  {
    id: "vino-merlot",
    name: "Vino Merlot",
    code: "04",
    hex: "#5c1322",
    finish: "Gloss",
    roughness: 0.14,
    clearcoat: 0.85,
  },
];

const BLUSH_SHADES: ShadeOption[] = [
  {
    id: "petalo-suave",
    name: "Rosa Pétalo",
    code: "01",
    hex: "#e28b96",
    finish: "Satinado",
    roughness: 0.42,
    clearcoat: 0.25,
  },
  {
    id: "coral-amanecer",
    name: "Coral Amanecer",
    code: "02",
    hex: "#e37b5d",
    finish: "Gloss",
    roughness: 0.25,
    clearcoat: 0.6,
  },
  {
    id: "durazno-calido",
    name: "Durazno Cálido",
    code: "03",
    hex: "#d98a6c",
    finish: "Mate",
    roughness: 0.65,
    clearcoat: 0.08,
  },
  {
    id: "berry-brisa",
    name: "Berry Brisa",
    code: "04",
    hex: "#a8465d",
    finish: "Satinado",
    roughness: 0.38,
    clearcoat: 0.3,
  },
];

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { errorMessage: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { errorMessage: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { errorMessage: error.message || "Error al cargar el modelo 3D" };
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div className="h-full w-full flex items-center justify-center p-4 text-xs text-rouge">
          {this.state.errorMessage}
        </div>
      );
    }
    return this.props.children;
  }
}

function createWaxBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const imgData = ctx.createImageData(256, 256);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const grain = 120 + Math.random() * 35;
    imgData.data[i] = grain;
    imgData.data[i + 1] = grain;
    imgData.data[i + 2] = grain;
    imgData.data[i + 3] = 255;
  }

  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.needsUpdate = true;
  return texture;
}

function FrontPedestal() {
  return (
    <mesh receiveShadow position={[0, -1.28, 0]}>
      <cylinderGeometry args={[1.65, 1.72, 0.12, 72]} />
      <meshStandardMaterial
        color="#efe7dc"
        roughness={0.82}
        metalness={0.03}
      />
    </mesh>
  );
}

function LipstickModel({ selectedShade }: { selectedShade: ShadeOption }) {
  const fbx = useFBX("/models/lipstick.fbx");
  const spinRef = useRef<THREE.Group>(null);
  const bumpMap = useMemo(() => createWaxBumpTexture(), []);

  const { normalizedScale, normalizedPosition } = useMemo(() => {
    fbx.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(fbx);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.05 / maxDim;
    const minYAfterScale = box.min.y * scale;

    return {
      normalizedScale: scale,
      normalizedPosition: [
        -center.x * scale,
        -1.22 - minYAfterScale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [fbx]);

  useEffect(() => {
    const meshes: THREE.Mesh[] = [];
    const createdMaterials: THREE.Material[] = [];

    fbx.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshes.push(child as THREE.Mesh);
      }
    });

    meshes.forEach((mesh, index) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];

      const upgradedMaterials = materials.map((mat) => {
        const stdMat = mat as THREE.MeshStandardMaterial;
        const name = `${mesh.name} ${mat?.name ?? ""}`.toLowerCase();
        const color = stdMat?.color ?? new THREE.Color("#9e1b24");

        const isLipstickTip =
          name.includes("lip") ||
          name.includes("tip") ||
          name.includes("wax") ||
          name.includes("rouge") ||
          name.includes("color") ||
          name.includes("stick") ||
          (color.r > 0.35 && color.r > color.g * 1.3);

        if (isLipstickTip) {
          const waxMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(selectedShade.hex),
            roughness: selectedShade.roughness,
            metalness: 0.02,
            clearcoat: selectedShade.clearcoat,
            clearcoatRoughness: 0.18,
            sheen: 0.35,
            sheenRoughness: 0.5,
            sheenColor: new THREE.Color("#ffd6d9"),
            bumpMap,
            bumpScale: 0.004,
            side: THREE.DoubleSide,
          });
          createdMaterials.push(waxMaterial);
          return waxMaterial;
        }

        const isPackagingBox =
          name.includes("box") ||
          name.includes("case") ||
          name.includes("pack") ||
          index === meshes.length - 1;

        if (isPackagingBox) {
          const caseMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#141212"),
            metalness: 0.18,
            roughness: 0.36,
            clearcoat: 0.45,
            clearcoatRoughness: 0.2,
            side: THREE.DoubleSide,
          });
          createdMaterials.push(caseMat);
          return caseMat;
        }

        const metalMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color("#d4d8dd"),
          metalness: 0.94,
          roughness: 0.2,
          clearcoat: 0.5,
          clearcoatRoughness: 0.12,
          side: THREE.DoubleSide,
        });
        createdMaterials.push(metalMat);
        return metalMat;
      });

      mesh.material = Array.isArray(mesh.material)
        ? upgradedMaterials
        : upgradedMaterials[0];
    });

    return () => {
      createdMaterials.forEach((m) => m.dispose());
    };
  }, [fbx, bumpMap, selectedShade]);

  useEffect(() => {
    return () => {
      bumpMap.dispose();
    };
  }, [bumpMap]);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    if (spinRef.current) {
      spinRef.current.rotation.y += step * 0.3;
    }
  });

  return (
    <group ref={spinRef}>
      <primitive
        object={fbx}
        scale={normalizedScale}
        position={normalizedPosition}
      />
    </group>
  );
}

export default function DualMakeupShowcase() {
  const [selectedProduct, setSelectedProduct] = useState<"lipstick" | "blush">(
    "lipstick"
  );
  const [lipstickShade, setLipstickShade] = useState<ShadeOption>(
    LIPSTICK_SHADES[0]
  );
  const [blushShade, setBlushShade] = useState<ShadeOption>(BLUSH_SHADES[0]);

  const activeShades =
    selectedProduct === "lipstick" ? LIPSTICK_SHADES : BLUSH_SHADES;
  const activeShade =
    selectedProduct === "lipstick" ? lipstickShade : blushShade;

  const handleSelectShade = (shade: ShadeOption) => {
    if (selectedProduct === "lipstick") {
      setLipstickShade(shade);
    } else {
      setBlushShade(shade);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {/* Opción A: Labial / Opción B: Rubor */}
      <div className="flex flex-wrap items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => setSelectedProduct("lipstick")}
          className={`text-sm uppercase tracking-[0.14em] pb-1 border-b-2 transition-colors cursor-pointer ${
            selectedProduct === "lipstick"
              ? "border-rouge text-ink font-semibold"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Opción A: Labial
        </button>

        <button
          type="button"
          onClick={() => setSelectedProduct("blush")}
          className={`text-sm uppercase tracking-[0.14em] pb-1 border-b-2 transition-colors cursor-pointer ${
            selectedProduct === "blush"
              ? "border-rouge text-ink font-semibold"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Opción B: Rubor
        </button>
      </div>

      {/* Selector de colores libre según la opción elegida */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-xs text-muted">
          {selectedProduct === "lipstick" ? "Labial" : "Rubor"} ·{" "}
          <strong className="text-ink">{activeShade.name}</strong> (
          {activeShade.finish})
        </span>
        <div
          className="flex items-center gap-3"
          role="radiogroup"
          aria-label="Seleccionar color"
        >
          {activeShades.map((shade) => {
            const isSelected = shade.id === activeShade.id;
            return (
              <button
                key={shade.id}
                type="button"
                onClick={() => handleSelectShade(shade)}
                aria-label={`${shade.name} (${shade.finish})`}
                aria-checked={isSelected}
                role="radio"
                title={`${shade.name} · ${shade.finish}`}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer border ${
                  isSelected
                    ? "scale-120 border-ink ring-2 ring-ink/30"
                    : "border-ink/20 hover:scale-105"
                }`}
                style={{ backgroundColor: shade.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Producto 3D pegado al podio de frente con sombra en labial y rubor */}
      <div className="w-full h-[380px] sm:h-[440px] relative">
        <CanvasErrorBoundary>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.35, 4.3], fov: 38 }}
            gl={{
              alpha: true,
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
          >
            <ambientLight intensity={0.42} />
            <directionalLight
              position={[2.5, 5.5, 3.2]}
              intensity={2.2}
              color="#fff8f0"
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-camera-near={1}
              shadow-camera-far={16}
              shadow-camera-left={-3}
              shadow-camera-right={3}
              shadow-camera-top={3}
              shadow-camera-bottom={-3}
              shadow-bias={-0.0002}
            />
            <directionalLight
              position={[-3.5, 2.5, 2]}
              intensity={0.7}
              color="#ffe8d6"
            />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.4}
                color="#ffffff"
                scale={[6, 2, 1]}
                position={[0, 5, 3]}
                rotation={[Math.PI / 3, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#ffe8d6"
                scale={[3, 8, 1]}
                position={[-5, 1, 2]}
                rotation={[0, Math.PI / 2, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                color="#ffffff"
                scale={[2, 8, 1]}
                position={[5, 1, 2]}
                rotation={[0, -Math.PI / 2, 0]}
              />
            </Environment>

            <FrontPedestal />

            <ContactShadows
              position={[0, -1.218, 0]}
              opacity={0.42}
              scale={3.1}
              blur={1.9}
              far={1.5}
              color="#2b1d19"
              frames={1}
            />

            <Suspense fallback={null}>
              {selectedProduct === "lipstick" ? (
                <LipstickModel selectedShade={lipstickShade} />
              ) : (
                <group position={[0, -1.22, 0]} scale={0.92}>
                  <BlushCompactModel selectedShade={blushShade} />
                </group>
              )}
            </Suspense>

            <OrbitControls
              target={[0, -0.35, 0]}
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI / 2.15}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>
    </div>
  );
}