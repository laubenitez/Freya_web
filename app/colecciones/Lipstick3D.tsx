"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Medidas del labial (silueta esbelta / slim)                        */
/* ------------------------------------------------------------------ */

const TUBE_R = 0.36;
const TUBE_H = 1.62;
const COLLAR_R = 0.325;
const COLLAR_H = 0.54;
const BULLET_R = 0.285;
const STRAIGHT = 0.54; // tramo recto de la bala
const DOME = 0.38; // altura de la punta redondeada
const SLOPE = 0.55; // inclinación del corte de la bala
const TOTAL_H = TUBE_H + COLLAR_H - 0.06 + STRAIGHT + DOME;

const BASE_YAW = 0.55;
const BASE_PITCH = 0.12;

/* ------------------------------------------------------------------ */
/* Geometrías                                                         */
/* ------------------------------------------------------------------ */

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

/** Envase inferior color hueso, con los bordes biselados. */
function makeTubeGeometry() {
  const pts = [
    v2(0.0001, 0),
    v2(TUBE_R - 0.04, 0),
    v2(TUBE_R - 0.015, 0.012),
    v2(TUBE_R, 0.045),
    v2(TUBE_R, TUBE_H - 0.035),
    v2(TUBE_R - 0.015, TUBE_H - 0.012),
    v2(TUBE_R - 0.04, TUBE_H),
    v2(0.0001, TUBE_H),
  ];
  return new THREE.LatheGeometry(pts, 96);
}

/** Cuello metálico con bordes suaves. */
function makeCollarGeometry() {
  const pts = [
    v2(0.0001, 0),
    v2(COLLAR_R + 0.01, 0),
    v2(COLLAR_R + 0.01, 0.028),
    v2(COLLAR_R, 0.05),
    v2(COLLAR_R, COLLAR_H - 0.05),
    v2(COLLAR_R - 0.01, COLLAR_H - 0.022),
    v2(COLLAR_R - 0.024, COLLAR_H),
    v2(BULLET_R + 0.012, COLLAR_H),
    v2(0.0001, COLLAR_H),
  ];
  return new THREE.LatheGeometry(pts, 96);
}

/** Bala del labial: cilindro esbelto con punta redondeada y corte inclinado. */
function makeBulletGeometry() {
  const pts: THREE.Vector2[] = [
    v2(0.0001, 0),
    v2(BULLET_R, 0),
    v2(BULLET_R, STRAIGHT),
  ];
  const steps = 24;
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * (Math.PI / 2);
    pts.push(v2(Math.cos(t) * BULLET_R, STRAIGHT + Math.sin(t) * DOME));
  }

  const geo = new THREE.LatheGeometry(pts, 96);
  const pos = geo.attributes.position;
  const from = STRAIGHT * 0.55;
  const to = STRAIGHT + DOME;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const w = THREE.MathUtils.smoothstep(y, from, to);
    pos.setY(i, y - x * SLOPE * w);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** Rótulo "FREYA" para pegar sobre el envase. */
function makeLabelTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 316;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#5c1322";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = '600 72px Georgia, "Times New Roman", serif';

  const text = "FREYA";
  const spacing = 18;
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
  let x = (canvas.width - total) / 2;
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, x, canvas.height / 2);
    x += widths[i] + spacing;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ------------------------------------------------------------------ */
/* Acabado según el tipo de labial                                    */
/* ------------------------------------------------------------------ */

function finishParams(finish: string) {
  const f = finish.toLowerCase();
  if (f.includes("terciopelo"))
    return { roughness: 0.82, clearcoat: 0, clearcoatRoughness: 0.5, sheen: 1 };
  if (f.includes("sedoso"))
    return { roughness: 0.6, clearcoat: 0.08, clearcoatRoughness: 0.5, sheen: 0.6 };
  if (f.includes("satinado"))
    return { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, sheen: 0.2 };
  if (f.includes("cremoso"))
    return { roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.3, sheen: 0.3 };
  return { roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.35, sheen: 0.3 };
}

/* ------------------------------------------------------------------ */
/* Modelo                                                             */
/* ------------------------------------------------------------------ */

type Look = { x: number; y: number };

function LipstickModel({
  hex,
  finish,
  active,
  hovered,
  look,
}: {
  hex: string;
  finish: string;
  active: boolean;
  hovered: boolean;
  look: Look;
}) {
  const group = useRef<THREE.Group>(null);
  const reduce = useRef(false);
  const invalidate = useThree((s) => s.invalidate);

  const geos = useMemo(
    () => ({
      tube: makeTubeGeometry(),
      band: new THREE.CylinderGeometry(TUBE_R + 0.003, TUBE_R + 0.003, 0.075, 96),
      collar: makeCollarGeometry(),
      bullet: makeBulletGeometry(),
      label: new THREE.CylinderGeometry(
        TUBE_R + 0.0025,
        TUBE_R + 0.0025,
        0.28,
        48,
        1,
        true,
        -0.62,
        1.24
      ),
    }),
    []
  );

  const labelTex = useMemo(() => makeLabelTexture(), []);

  const mats = useMemo(() => {
    const bone = new THREE.MeshPhysicalMaterial({
      color: "#f3eadc",
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
    });

    const gold = new THREE.MeshPhysicalMaterial({
      color: "#dcc08f",
      roughness: 0.2,
      metalness: 1,
      clearcoat: 0.4,
      clearcoatRoughness: 0.1,
    });

    const p = finishParams(finish);
    const color = new THREE.Color(hex);
    const bullet = new THREE.MeshPhysicalMaterial({
      color,
      roughness: p.roughness,
      metalness: 0,
      clearcoat: p.clearcoat,
      clearcoatRoughness: p.clearcoatRoughness,
      sheen: p.sheen,
      sheenRoughness: 0.5,
      sheenColor: color.clone().lerp(new THREE.Color("#ffffff"), 0.45),
    });

    const label = new THREE.MeshBasicMaterial({
      map: labelTex ?? undefined,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    return { bone, gold, bullet, label };
  }, [hex, finish, labelTex]);

  // Libera memoria de GPU al desmontar.
  useEffect(
    () => () => {
      Object.values(geos).forEach((g) => g.dispose());
    },
    [geos]
  );
  useEffect(
    () => () => {
      labelTex?.dispose();
    },
    [labelTex]
  );
  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
    [mats]
  );

  // Pose inicial y primer render (el canvas solo dibuja cuando hace falta).
  useEffect(() => {
    reduce.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    group.current?.rotation.set(BASE_PITCH, BASE_YAW, 0);
    invalidate();
    const t = window.setTimeout(invalidate, 120);
    return () => window.clearTimeout(t);
  }, [invalidate]);

  useEffect(() => {
    invalidate();
  }, [invalidate, hovered, active, look.x, look.y, mats]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;

    const spinning = active && !hovered && !reduce.current;

    let targetYaw = BASE_YAW;
    let targetPitch = BASE_PITCH;
    if (hovered) {
      targetYaw = BASE_YAW + look.x * 1.5;
      targetPitch = BASE_PITCH + look.y * 0.4;
    }

    const k = 1 - Math.exp(-8 * dt);
    let moving = spinning;

    if (spinning) {
      g.rotation.y += dt * 0.7;
    } else {
      const d = Math.atan2(
        Math.sin(targetYaw - g.rotation.y),
        Math.cos(targetYaw - g.rotation.y)
      );
      g.rotation.y += d * k;
      if (Math.abs(d) > 0.002) moving = true;
    }

    const dp = targetPitch - g.rotation.x;
    g.rotation.x += dp * k;
    if (Math.abs(dp) > 0.002) moving = true;

    if (moving) state.invalidate();
  });

  return (
    <group ref={group}>
      <group position={[0, -TOTAL_H / 2, 0]}>
        {/* envase hueso */}
        <mesh geometry={geos.tube} material={mats.bone} />
        {/* banda dorada */}
        <mesh geometry={geos.band} material={mats.gold} position={[0, 0.46, 0]} />
        {/* logo */}
        <mesh geometry={geos.label} material={mats.label} position={[0, 1.02, 0]} />
        {/* cuello metálico */}
        <mesh geometry={geos.collar} material={mats.gold} position={[0, TUBE_H, 0]} />
        {/* bala */}
        <mesh
          geometry={geos.bullet}
          material={mats.bullet}
          position={[0, TUBE_H + COLLAR_H - 0.06, 0]}
        />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Canvas                                                             */
/* ------------------------------------------------------------------ */

export default function Lipstick3D({
  hex,
  finish,
  active,
  hovered,
  look,
}: {
  hex: string;
  finish: string;
  /** la tarjeta seleccionada gira lentamente */
  active: boolean;
  /** el cursor está sobre la tarjeta: el labial sigue al cursor */
  hovered: boolean;
  /** posición del cursor dentro de la tarjeta, de -0.5 a 0.5 */
  look: Look;
}) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 7.2], fov: 27, near: 0.1, far: 50 }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl, scene }) => {
        scene.background = null;
        gl.setClearColor(0x000000, 0);
      }}
      className="!pointer-events-none !absolute inset-0"
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.65} color="#fffaf5" />
      <directionalLight position={[3, 5, 4]} intensity={1.7} color="#fff6ea" />
      <directionalLight position={[-4, 2, -2]} intensity={0.85} color="#f3d8cc" />
      <pointLight position={[0, -1.8, 3]} intensity={0.5} color="#e6c3b5" />

      <LipstickModel
        hex={hex}
        finish={finish}
        active={active}
        hovered={hovered}
        look={look}
      />
    </Canvas>
  );
}