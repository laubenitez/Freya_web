"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { OBJLoader } from "three-stdlib";
import * as THREE from "three";

const PALETTE_SHADES = [
  "#e28b96", // Rosa Pétalo
  "#c96f74", // Malva Suave
  "#b54b38", // Terracota Tibia
  "#9e1b24", // Rojo Rubí
  "#5c1322", // Vino Merlot
];

interface ScrollyPose {
  x: number;
  y: number;
  rotX: number;
  rotY: number;
  rotZ: number;
}

function easeInOutCubic(x: number): number {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function computeScrollyPose(rawProgress: number): ScrollyPose {
  const raw = THREE.MathUtils.clamp(rawProgress, 0, 1);

  if (raw < 0.5) {
    const t = easeInOutCubic(raw / 0.5);
    return {
      x: THREE.MathUtils.lerp(1.85, -1.85, t),
      y: 0.05,
      rotX: THREE.MathUtils.lerp(0.58, 0.64, t),
      rotY: THREE.MathUtils.lerp(-1.15, -0.85, t),
      rotZ: THREE.MathUtils.lerp(0.0, 0.02, t),
    };
  }

  const t = easeInOutCubic((raw - 0.5) / 0.5);
  return {
    x: THREE.MathUtils.lerp(-1.85, 1.85, t),
    y: 0.05,
    rotX: THREE.MathUtils.lerp(0.64, 0.56, t),
    rotY: THREE.MathUtils.lerp(-0.85, -1.1, t),
    rotZ: THREE.MathUtils.lerp(0.02, -0.02, t),
  };
}

function createGrainTexture(
  size = 256,
  contrast = 28,
  baseValue = 128,
  repeat = 6
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const grain = (Math.random() - 0.5) * 2 * contrast;
      const val = THREE.MathUtils.clamp(Math.round(baseValue + grain), 0, 255);
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.needsUpdate = true;
  return texture;
}

function PaletteMesh({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const obj = useLoader(OBJLoader, "/models/rose-palette.obj");
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  const textures = useMemo(() => {
    const powderBump = createGrainTexture(256, 36, 128, 10);
    const powderRoughness = createGrainTexture(256, 24, 165, 10);
    const caseBump = createGrainTexture(256, 12, 128, 5);
    return { powderBump, powderRoughness, caseBump };
  }, []);

  const { normalizedScale, normalizedOffset } = useMemo(() => {
    const clone = obj.clone(true);
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.25 / maxDim;

    return {
      normalizedScale: scale,
      normalizedOffset: [
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [obj]);

  const paletteModel = useMemo(() => {
    const clone = obj.clone(true);
    clone.updateMatrixWorld(true);

    const overallBox = new THREE.Box3().setFromObject(clone);
    const overallCenter = new THREE.Vector3();
    const overallSize = new THREE.Vector3();
    overallBox.getCenter(overallCenter);
    overallBox.getSize(overallSize);

    let shadeIndex = 0;

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;

        if (!mesh.geometry.attributes.normal) {
          mesh.geometry.computeVertexNormals();
        }

        const meshBox = new THREE.Box3().setFromObject(mesh);
        const meshSize = new THREE.Vector3();
        const meshCenter = new THREE.Vector3();
        meshBox.getSize(meshSize);
        meshBox.getCenter(meshCenter);

        const name = mesh.name.toLowerCase();

        const isInUpperLid =
          meshCenter.y > overallCenter.y + overallSize.y * 0.08;
        const isFlatPlate =
          meshSize.x > overallSize.x * 0.45 &&
          meshSize.y > overallSize.y * 0.25 &&
          meshSize.z < overallSize.z * 0.55;

        const isMirror =
          name.includes("mirror") ||
          name.includes("glass") ||
          name.includes("espejo") ||
          (isInUpperLid && isFlatPlate);

        const isShadePan =
          !isMirror &&
          (name.includes("pan") ||
            name.includes("shadow") ||
            name.includes("powder") ||
            name.includes("color") ||
            (meshCenter.y <= overallCenter.y &&
              meshSize.x < overallSize.x * 0.85 &&
              meshSize.z < overallSize.z * 0.85));

        if (isMirror) {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#eef3f8"),
            emissive: new THREE.Color("#d5dfe9"),
            emissiveIntensity: 0.22,
            metalness: 0.92,
            roughness: 0.06,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            reflectivity: 1.0,
            side: THREE.DoubleSide,
          });
        } else if (isShadePan) {
          const hex = PALETTE_SHADES[shadeIndex % PALETTE_SHADES.length];
          shadeIndex++;

          const baseColor = new THREE.Color(hex).multiplyScalar(0.92);

          mesh.material = new THREE.MeshPhysicalMaterial({
            color: baseColor,
            roughness: 0.68,
            roughnessMap: textures.powderRoughness,
            bumpMap: textures.powderBump,
            bumpScale: 0.008,
            metalness: 0.02,
            clearcoat: 0.08,
            clearcoatRoughness: 0.6,
            sheen: 0.65,
            sheenRoughness: 0.55,
            sheenColor: new THREE.Color("#fff0f2"),
            side: THREE.DoubleSide,
          });
        } else {
          mesh.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#e8c8cb"),
            roughness: 0.36,
            bumpMap: textures.caseBump,
            bumpScale: 0.003,
            metalness: 0.05,
            clearcoat: 0.5,
            clearcoatRoughness: 0.2,
            reflectivity: 0.75,
            side: THREE.DoubleSide,
          });
        }
      }
    });

    return clone;
  }, [obj, textures]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    const container = containerRef.current;
    if (!group || !container) return;

    const safeDelta = Math.min(delta, 0.05);
    elapsedRef.current += safeDelta;

    const rect = container.getBoundingClientRect();
    const scrollableDistance = rect.height - window.innerHeight;
    const raw =
      scrollableDistance > 0 ? -rect.top / scrollableDistance : 0;

    const pose = computeScrollyPose(raw);
    const floatOffset = Math.sin(elapsedRef.current * 1.3) * 0.035;
    const factor = 1 - Math.exp(-safeDelta * 11);

    group.position.x = THREE.MathUtils.lerp(group.position.x, pose.x, factor);
    group.position.y = THREE.MathUtils.lerp(
      group.position.y,
      pose.y + floatOffset,
      factor
    );
    group.rotation.x = THREE.MathUtils.lerp(
      group.rotation.x,
      pose.rotX,
      factor
    );
    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      pose.rotY,
      factor
    );
    group.rotation.z = THREE.MathUtils.lerp(
      group.rotation.z,
      pose.rotZ,
      factor
    );
  });

  return (
    <group
      ref={groupRef}
      position={[1.85, 0.05, 0]}
      rotation={[0.58, -1.15, 0]}
    >
      <primitive
        object={paletteModel}
        scale={normalizedScale}
        position={normalizedOffset}
      />
    </group>
  );
}

export default function RosePaletteScrolly({
  children,
}: {
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        aria-hidden="true"
        className="sticky top-0 h-screen w-full pointer-events-none z-10 overflow-hidden"
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.75, 6.2], fov: 35 }}
          gl={{
            alpha: true,
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <ambientLight intensity={0.65} />
          <hemisphereLight args={["#fffaf5", "#e8cfd3", 0.7]} />
          <directionalLight
            position={[3, 6.5, 5]}
            intensity={2.2}
            color="#fff7ee"
          />
          <directionalLight
            position={[-3.5, 2.5, 3]}
            intensity={1.0}
            color="#ffe4d6"
          />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#ffffff"
              scale={[10, 5, 1]}
              position={[0, 4.5, 4]}
              rotation={[Math.PI / 4, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#fdfbf7"
              scale={[8, 7, 1]}
              position={[0, 1.2, 6.5]}
              rotation={[0, Math.PI, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              color="#ffe5d4"
              scale={[4, 8, 1]}
              position={[-5.5, 2, 2.5]}
              rotation={[0, Math.PI / 2, 0]}
            />
          </Environment>

          <Suspense fallback={null}>
            <PaletteMesh containerRef={containerRef} />
          </Suspense>
        </Canvas>
      </div>

      <div className="relative z-20 -mt-[100vh]">{children}</div>
    </div>
  );
}