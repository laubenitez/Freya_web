"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  useFBX,
} from "@react-three/drei";
import * as THREE from "three";
import BlushCompactModel, { type ShadeOption } from "./BlushCompactModel";

export type ProductType = "lipstick" | "blush";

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
  {
    id: "caramelo-piel",
    name: "Canela Nude",
    code: "05",
    hex: "#9c5a4c",
    finish: "Mate",
    roughness: 0.52,
    clearcoat: 0.15,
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
  {
    id: "bronce-luz",
    name: "Bronce Luz",
    code: "05",
    hex: "#c47d64",
    finish: "Gloss",
    roughness: 0.22,
    clearcoat: 0.65,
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

  componentDidCatch(error: Error) {
    console.error("LipstickScene Error:", error);
  }

  render() {
    if (this.state.errorMessage) {
      return (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-sm text-rouge bg-bone/90 rounded-2xl">
          <p className="font-semibold mb-1">No se pudo mostrar el modelo 3D</p>
          <p className="text-muted text-xs">{this.state.errorMessage}</p>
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
    const scale = 2.2 / maxDim;

    return {
      normalizedScale: scale,
      normalizedPosition: [
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [fbx]);

  useEffect(() => {
    const createdMaterials: THREE.Material[] = [];
    const meshes: THREE.Mesh[] = [];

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
      spinRef.current.rotation.y += step * 0.35;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.3}>
      <group ref={spinRef}>
        <primitive
          object={fbx}
          scale={normalizedScale}
          position={normalizedPosition}
        />
      </group>
    </Float>
  );
}

export default function LipstickScene() {
  const [selectedProduct, setSelectedProduct] = useState<ProductType>("lipstick");
  const [lipstickShade, setLipstickShade] = useState<ShadeOption>(
    LIPSTICK_SHADES[0]
  );
  const [blushShade, setBlushShade] = useState<ShadeOption>(BLUSH_SHADES[0]);

  const activeShades =
    selectedProduct === "lipstick" ? LIPSTICK_SHADES : BLUSH_SHADES;
  const selectedShade =
    selectedProduct === "lipstick" ? lipstickShade : blushShade;

  const handleSelectShade = (shade: ShadeOption) => {
    if (selectedProduct === "lipstick") {
      setLipstickShade(shade);
    } else {
      setBlushShade(shade);
    }
  };

  return (
    <div className="w-full rounded-3xl bg-sand/80 border border-ink/10 p-4 sm:p-6 flex flex-col gap-4 shadow-sm">
      {/* Selector de 2 productos: Labial y Rubor */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="inline-flex rounded-full bg-bone p-1 border border-ink/10"
          role="tablist"
          aria-label="Elegir producto 3D"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedProduct === "lipstick"}
            onClick={() => setSelectedProduct("lipstick")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedProduct === "lipstick"
                ? "bg-ink text-bone"
                : "text-muted hover:text-ink"
            }`}
          >
            Labial
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedProduct === "blush"}
            onClick={() => setSelectedProduct("blush")}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              selectedProduct === "blush"
                ? "bg-ink text-bone"
                : "text-muted hover:text-ink"
            }`}
          >
            Rubor
          </button>
        </div>

        <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
          {selectedProduct === "lipstick" ? "Rouge Signature" : "Velvet Blush"}
        </span>
      </div>

      {/* Visor 3D */}
      <div className="w-full h-[360px] sm:h-[430px] rounded-2xl bg-gradient-to-b from-[#f7f1e8] to-[#ebe0d2] overflow-hidden relative">
        <div className="absolute top-4 left-4 z-10 bg-bone/85 backdrop-blur px-3 py-1.5 rounded-full border border-ink/10 text-xs flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full inline-block"
            style={{ backgroundColor: selectedShade.hex }}
          />
          <span className="font-medium text-ink">{selectedShade.name}</span>
          <span className="text-muted">· {selectedShade.finish}</span>
        </div>

        <span className="absolute bottom-3 right-4 z-10 text-[11px] text-muted/80 pointer-events-none">
          Arrastra para girar 360°
        </span>

        <CanvasErrorBoundary>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 1.15, 4.2], fov: 38 }}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
          >
            <ambientLight intensity={0.45} />
            <spotLight
              position={[4, 7, 5]}
              angle={0.35}
              penumbra={0.8}
              intensity={2.2}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            <directionalLight
              position={[-4, 2, -3]}
              intensity={0.9}
              color="#fff2e6"
            />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.5}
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

            <Suspense
              fallback={
                <mesh>
                  <boxGeometry args={[0.4, 0.4, 0.4]} />
                  <meshStandardMaterial color="#9e2a2b" wireframe />
                </mesh>
              }
            >
              {selectedProduct === "lipstick" ? (
                <LipstickModel selectedShade={selectedShade} />
              ) : (
                <BlushCompactModel selectedShade={selectedShade} />
              )}
            </Suspense>

            <ContactShadows
              position={[0, -1.35, 0]}
              opacity={0.35}
              scale={5}
              blur={2.4}
              far={3}
              color="#2b1d19"
            />

            <OrbitControls
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 1.75}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Muestrario de tonos del producto seleccionado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <p className="text-[11px] uppercase tracking-[0.15em] text-muted">
            Muestrario {selectedProduct === "lipstick" ? "Labial" : "Rubor"}
          </p>
          <p className="text-sm font-medium text-ink">
            Tono {selectedShade.code} — {selectedShade.name} (
            {selectedShade.finish})
          </p>
        </div>

        <div
          className="flex items-center gap-2.5"
          role="radiogroup"
          aria-label="Seleccionar tono"
        >
          {activeShades.map((shade) => {
            const isSelected = shade.id === selectedShade.id;
            return (
              <button
                key={shade.id}
                type="button"
                onClick={() => handleSelectShade(shade)}
                aria-label={`${shade.name} (${shade.finish})`}
                aria-checked={isSelected}
                role="radio"
                title={`${shade.name} · ${shade.finish}`}
                className={`w-8 h-8 rounded-full transition-transform cursor-pointer border-2 ${
                  isSelected
                    ? "scale-115 border-ink ring-2 ring-ink/20"
                    : "border-white/80 hover:scale-105"
                }`}
                style={{ backgroundColor: shade.hex }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}