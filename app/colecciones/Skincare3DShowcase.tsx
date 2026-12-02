"use client";

// Las animaciones (clases `fx-*`) están definidas en page.tsx.

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import * as THREE from "three";
import Reveal from "./Reveal";

/* ------------------------------------------------------------------ */
/* Limpieza de escena: deja SOLO el producto                          */
/* ------------------------------------------------------------------ */

const HIDE_NAMES =
  /plane|floor|ground|backdrop|background|bg|shadow|stage|podium|pedestal|table|wall|studio|cyclorama|platform|disc|base_?plate|stand/i;

const HIDE_STRICT =
  /\b(plane|floor|ground|backdrop|background|shadow|stage|podium|pedestal|table|wall)\b/i;

const SPHERE_NAMES = /sphere|ball|orb|globe|bola|esfera|disco/i;

const KEEP_SERUM_PARTS =
  /splash|ribbon|wave|swirl|drop|droplet|liquid|fluid|serum|bottle|frasco|cap|lid|collar|bulb|dropper|label|etiqueta/i;

type PruneOptions = {
  keepSplash: boolean;
  aggressive: boolean;
  hideSpheres?: boolean;
  label: string;
};

function pruneScene(root: THREE.Object3D, opts: PruneOptions) {
  const toRemove: THREE.Object3D[] = [];
  const meshes: THREE.Mesh[] = [];

  root.updateMatrixWorld(true);

  root.traverse((child) => {
    const anyChild = child as any;
    if (
      anyChild.isLight ||
      anyChild.isCamera ||
      anyChild.isLine ||
      anyChild.isPoints ||
      anyChild.isSprite
    ) {
      toRemove.push(child);
      return;
    }
    if (anyChild.isMesh) meshes.push(child as THREE.Mesh);
  });

  toRemove.forEach((o) => o.parent?.remove(o));

  if (meshes.length === 0) return;

  const info = meshes.map((mesh) => {
    const box = new THREE.Box3().setFromObject(mesh);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxSide = Math.max(size.x, size.y, size.z, 1e-6);
    const minSide = Math.min(size.x, size.y, size.z);
    const volume = size.x * size.y * size.z;
    const verts = mesh.geometry?.getAttribute("position")?.count ?? 0;
    const nameChain = `${mesh.name} ${mesh.parent?.name ?? ""} ${
      (mesh.material as THREE.Material | undefined)?.name ?? ""
    }`;
    return { mesh, size, center, maxSide, minSide, volume, verts, nameChain };
  });

  const total = new THREE.Box3();
  info.forEach((i) => total.expandByObject(i.mesh));
  const totalSize = new THREE.Vector3();
  total.getSize(totalSize);
  const totalMax = Math.max(totalSize.x, totalSize.y, totalSize.z, 1e-6);

  const nameRe = opts.keepSplash ? HIDE_STRICT : HIDE_NAMES;

  const isSphere = (m: THREE.Mesh) => {
    const pos = m.geometry?.getAttribute("position");
    if (!pos || pos.count < 12) return false;
    m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox!;
    const s = new THREE.Vector3();
    const c = new THREE.Vector3();
    b.getSize(s);
    b.getCenter(c);
    if (Math.min(s.x, s.y, s.z) / Math.max(s.x, s.y, s.z, 1e-9) < 0.9)
      return false;
    let sum = 0;
    let sum2 = 0;
    const v = new THREE.Vector3();
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      const d = v.distanceTo(c);
      sum += d;
      sum2 += d * d;
    }
    const mean = sum / pos.count;
    const variance = Math.max(sum2 / pos.count - mean * mean, 0);
    return mean > 0 && Math.sqrt(variance) / mean < 0.05;
  };

  const candidates = info.filter((i) => !nameRe.test(i.nameChain));
  const anchor = (candidates.length ? candidates : info).reduce((a, b) =>
    opts.keepSplash
      ? b.verts > a.verts
        ? b
        : a
      : b.volume > a.volume
      ? b
      : a
  );

  for (const i of info) {
    const isProtectedSerumPart =
      opts.keepSplash && KEEP_SERUM_PARTS.test(i.nameChain);
    let hide = false;

    if (!isProtectedSerumPart) {
      if (nameRe.test(i.nameChain)) {
        hide = true;
      } else if (opts.hideSpheres && SPHERE_NAMES.test(i.nameChain)) {
        hide = true;
      } else if (opts.hideSpheres && isSphere(i.mesh)) {
        hide = true;
      } else if (opts.aggressive) {
        const isFlat = i.minSide < i.maxSide * 0.06;
        const isBig = i.maxSide > totalMax * 0.5;
        const farAway =
          i.center.distanceTo(anchor.center) > anchor.maxSide * 1.8 &&
          i !== anchor;
        if ((isFlat && isBig) || farAway) {
          hide = true;
        }
      } else {
        const isFlat = i.minSide < i.maxSide * 0.04;
        const isHuge =
          i.maxSide > anchor.maxSide * 2.2 || i.volume > anchor.volume * 6;
        const farAway =
          i.center.distanceTo(anchor.center) > anchor.maxSide * 2.2 &&
          i !== anchor;
        if (i !== anchor && ((isFlat && isHuge) || isHuge || farAway)) {
          hide = true;
        }
      }
    }

    i.mesh.visible = !hide;
  }
}

/* ------------------------------------------------------------------ */
/* Encuadre                                                           */
/* ------------------------------------------------------------------ */

const MAX_TILT = THREE.MathUtils.degToRad(36);

function centerModel(root: THREE.Object3D): THREE.Vector3 {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  root.traverse((c) => {
    if ((c as THREE.Mesh).isMesh && c.visible) box.expandByObject(c);
  });
  const size = new THREE.Vector3(1, 1, 1);
  if (box.isEmpty()) return size;
  const center = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  root.position.sub(center);
  root.updateMatrixWorld(true);
  return size;
}

function tiltedHeight(hdiag: number) {
  return Math.max(1, Math.cos(MAX_TILT) + Math.sin(MAX_TILT) * hdiag);
}

function FitGroup({
  extentW,
  extentH,
  fill,
  children,
}: {
  extentW: number;
  extentH: number;
  fill: number;
  children: ReactNode;
}) {
  const viewport = useThree((s) => s.viewport);
  const k =
    fill * Math.min(viewport.width / extentW, viewport.height / extentH);
  return <group scale={k}>{children}</group>;
}

/* ------------------------------------------------------------------ */
/* Crema                                                              */
/* ------------------------------------------------------------------ */

function CremaScene({ onReady }: { onReady: () => void }) {
  const rawObj = useLoader(OBJLoader, "/models/crema.obj");
  const clock = useThree((s) => s.clock);
  const spinRef = useRef<THREE.Group>(null);
  const kickAt = useRef(-10);

  const prepared = useMemo(() => {
    const cloned = rawObj.clone(true);

    pruneScene(cloned, {
      keepSplash: false,
      aggressive: true,
      hideSpheres: true,
      label: "crema.obj",
    });

    const lidRoseMat = new THREE.MeshPhysicalMaterial({
      color: "#d7978a",
      roughness: 0.22,
      metalness: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.8,
    });
    const jarPearlMat = new THREE.MeshPhysicalMaterial({
      color: "#fdf1ec",
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const creamPeachMat = new THREE.MeshPhysicalMaterial({
      color: "#f4bf9d",
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
    });
    const caramelGoldMat = new THREE.MeshPhysicalMaterial({
      color: "#c9955f",
      roughness: 0.18,
      metalness: 0.85,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1,
    });
    const materials = [
      lidRoseMat,
      jarPearlMat,
      creamPeachMat,
      caramelGoldMat,
    ];

    let idx = 0;
    cloned.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      mesh.geometry?.computeVertexNormals();
      mesh.material = materials[idx % materials.length];
      idx += 1;
    });

    const size = centerModel(cloned);
    return { obj: cloned, size };
  }, [rawObj]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((state) => {
    const g = spinRef.current;
    if (!g) return;
    const p = Math.min((state.clock.elapsedTime - kickAt.current) / 1.1, 1);
    if (p < 1) {
      const e = 1 - Math.pow(1 - p, 3);
      g.rotation.y = e * Math.PI * 2;
      g.position.y = Math.sin(p * Math.PI) * 0.12;
    } else {
      g.rotation.y = 0;
      g.position.y = 0;
    }
  });

  const unit = 1 / Math.max(prepared.size.y, 1e-6);
  const hdiag = Math.hypot(prepared.size.x, prepared.size.z) * unit;

  return (
    <FitGroup
      extentW={Math.max(hdiag, 1)}
      extentH={tiltedHeight(hdiag)}
      fill={0.94}
    >
      <Sparkles
        count={38}
        scale={[hdiag * 1.5, 1.5, hdiag * 1.2]}
        size={4}
        speed={0.35}
        opacity={0.9}
        color="#ffd9b8"
      />
      <Float
        speed={1.5}
        rotationIntensity={0.25}
        floatIntensity={0.5}
        floatingRange={[-0.04, 0.04]}
      >
        <group
          ref={spinRef}
          onClick={(e) => {
            e.stopPropagation();
            kickAt.current = clock.elapsedTime;
          }}
        >
          <group scale={unit}>
            <primitive object={prepared.obj} />
          </group>
        </group>
      </Float>
    </FitGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Sérum: diseño original exacto + etiqueta de marca en el frasco     */
/* ------------------------------------------------------------------ */

function createBrandingLabelTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#faf6f1";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#caa052";
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.fillStyle = "#5c1322";
  ctx.font = "italic 600 62px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Freya", canvas.width / 2, canvas.height / 2 - 14);

  ctx.fillStyle = "#9e1b24";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("SÉRUM ELIXIR", canvas.width / 2, canvas.height / 2 + 42);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function styleOriginalSerum(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    mesh.geometry?.computeVertexNormals();

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((mat) => {
      if (!mat) return;
      const m = mat as THREE.MeshPhysicalMaterial;
      const name = `${mesh.name} ${m.name ?? ""}`.toLowerCase();

      if (m.map) {
        m.envMapIntensity = 1.6;
        m.needsUpdate = true;
        return;
      }

      if (
        m.transparent ||
        m.opacity < 0.95 ||
        (m.transmission ?? 0) > 0 ||
        /glass|vidrio|cristal|bottle|frasco|vial/i.test(name)
      ) {
        m.transparent = true;
        m.opacity = Math.min(m.opacity ?? 0.35, 0.38);
        m.depthWrite = false;
        m.side = THREE.DoubleSide;
        if ("roughness" in m) m.roughness = 0.06;
        if ("metalness" in m) m.metalness = 0;
        if ("clearcoat" in m) m.clearcoat = 1;
        if ("ior" in m) m.ior = 1.5;
        m.envMapIntensity = 2.6;
        m.needsUpdate = true;
        return;
      }

      if (/oil|aceite|liquid|liquido|serum|elixir|fluid/i.test(name)) {
        m.color = new THREE.Color("#e8a63d");
        m.transparent = true;
        m.opacity = 0.9;
        if ("roughness" in m) m.roughness = 0.12;
        if ("clearcoat" in m) m.clearcoat = 1;
        m.envMapIntensity = 2.2;
        m.needsUpdate = true;
        return;
      }

      if (/metal|gold|oro|cap|lid|collar|neck|ring/i.test(name)) {
        m.color = new THREE.Color("#caa052");
        if ("metalness" in m) m.metalness = 0.88;
        if ("roughness" in m) m.roughness = 0.24;
        if ("clearcoat" in m) m.clearcoat = 0.6;
        m.envMapIntensity = 2.0;
        m.needsUpdate = true;
        return;
      }

      m.envMapIntensity = 1.65;
      m.needsUpdate = true;
    });
  });
}

/**
 * Añade la etiqueta como hija directa del cuerpo del frasco,
 * centrada de frente (+Z) hacia la cámara al cargar.
 */
function attachCurvedLabelToBottle(root: THREE.Object3D) {
  const labelTex = createBrandingLabelTexture();
  if (!labelTex) return;

  let bottleMesh: THREE.Mesh | null = null;
  let bestScore = 0;

  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible || !mesh.geometry) return;
    const name = `${mesh.name} ${mesh.parent?.name ?? ""} ${
      (mesh.material as THREE.Material | undefined)?.name ?? ""
    }`.toLowerCase();
    if (/splash|ribbon|wave|swirl|cream|fluid|flow|cap|lid|bulb|dropper/i.test(name)) {
      return;
    }
    mesh.geometry.computeBoundingBox();
    const b = mesh.geometry.boundingBox;
    if (!b) return;
    const s = b.getSize(new THREE.Vector3());
    const maxHorizontal = Math.max(s.x, s.z);
    const score = maxHorizontal * maxHorizontal * s.y;
    if (score > bestScore) {
      bestScore = score;
      bottleMesh = mesh;
    }
  });

  if (!bottleMesh || !(bottleMesh as THREE.Mesh).geometry.boundingBox) return;

  const target = bottleMesh as THREE.Mesh;
  const localBox = target.geometry.boundingBox!;
  const localSize = localBox.getSize(new THREE.Vector3());
  const localCenter = localBox.getCenter(new THREE.Vector3());

  const radius = Math.max(localSize.x, localSize.z) * 0.5 * 1.015;
  const height = Math.max(localSize.y * 0.24, 0.002);
  const thetaLength = Math.PI * 0.62;

  const geo = new THREE.CylinderGeometry(
    radius,
    radius,
    height,
    48,
    1,
    true,
    -thetaLength / 2,
    thetaLength
  );

  const mat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.42,
    metalness: 0.05,
    side: THREE.FrontSide,
    depthTest: true,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const labelMesh = new THREE.Mesh(geo, mat);
  labelMesh.name = "FreyaBrandingLabel";
  labelMesh.position.set(localCenter.x, localCenter.y, localCenter.z);
  labelMesh.renderOrder = 4;
  target.add(labelMesh);
}

function SerumScene({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF("/models/serum.glb");
  const clock = useThree((s) => s.clock);
  const burst = useRef(0);
  const bottleRef = useRef<THREE.Group>(null);

  const prepared = useMemo(() => {
    const cloned = scene.clone(true);

    pruneScene(cloned, {
      keepSplash: true,
      aggressive: false,
      label: "serum.glb",
    });

    styleOriginalSerum(cloned);
    attachCurvedLabelToBottle(cloned);

    const size = centerModel(cloned);

    return { obj: cloned, size };
  }, [scene]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useFrame((state) => {
    const g = bottleRef.current;
    if (!g) return;
    const age = state.clock.elapsedTime - burst.current;
    if (burst.current > 0 && age < 1.8) {
      g.rotation.z = Math.sin(age * 16) * 0.08 * Math.exp(-age * 2.6);
    } else {
      g.rotation.z = 0;
    }
  });

  const unit = 1 / Math.max(prepared.size.y, 1e-6);
  const hdiag = Math.hypot(prepared.size.x, prepared.size.z) * unit;

  return (
    <FitGroup
      extentW={Math.max(hdiag * 0.95, 0.95)}
      extentH={tiltedHeight(hdiag)}
      fill={1.08}
    >
      <Float
        speed={1.5}
        rotationIntensity={0.22}
        floatIntensity={0.45}
        floatingRange={[-0.03, 0.03]}
      >
        <group
          ref={bottleRef}
          onClick={(e) => {
            e.stopPropagation();
            burst.current = clock.elapsedTime;
          }}
        >
          <group scale={unit}>
            <primitive object={prepared.obj} />
          </group>
        </group>
      </Float>
    </FitGroup>
  );
}

/* ------------------------------------------------------------------ */
/* Escena                                                             */
/* ------------------------------------------------------------------ */

function StudioLighting() {
  return (
    <>
      <ambientLight intensity={1.05} color="#fffaf5" />
      <directionalLight position={[4, 6, 5]} intensity={2.0} color="#fff7ee" />
      <directionalLight
        position={[-4, 2, -3]}
        intensity={1.15}
        color="#f2d6c9"
      />
      <pointLight position={[0, -1.5, 2.5]} intensity={0.65} color="#e6a43c" />
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffffff"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 3.5, 1]}
        />
        <Lightformer
          form="circle"
          intensity={1.8}
          color="#fae3d7"
          position={[4, 1.5, 3]}
          scale={3}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          position={[-5, 0.5, 1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[1.2, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffe9d6"
          position={[5, 0.5, 1.5]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[0.9, 7, 1]}
        />
      </Environment>
    </>
  );
}

function ModelControls() {
  return (
    <OrbitControls
      makeDefault
      enableRotate
      enableZoom={false}
      enablePan={false}
      target={[0, 0, 0]}
      autoRotate={false}
      enableDamping={false}
      rotateSpeed={0.9}
      minPolarAngle={Math.PI / 2 - MAX_TILT}
      maxPolarAngle={Math.PI / 2 + MAX_TILT}
    />
  );
}

function ModelStage({
  className = "",
  exposure = 1.08,
  hint,
  children,
}: {
  className?: string;
  exposure?: number;
  hint?: string;
  children: (onReady: () => void) => ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const handleReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={boxRef}
      className={`relative min-h-[30rem] w-full overflow-visible transition-all duration-1000 ease-out sm:min-h-[38rem] lg:min-h-[46rem] ${
        ready ? "scale-100 opacity-100" : "scale-95 opacity-0"
      } ${className}`}
    >
      <Canvas
        className="!absolute -inset-x-10 -inset-y-24 !w-[calc(100%+5rem)] !h-[calc(100%+12rem)] lg:-inset-x-16 lg:!w-[calc(100%+8rem)] !bg-transparent touch-none cursor-grab active:cursor-grabbing"
        style={{ background: "transparent" }}
        frameloop={inView ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0.5, 7.5], fov: 35, near: 0.1, far: 100 }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: exposure,
        }}
        onCreated={({ gl, scene }) => {
          scene.background = null;
          gl.setClearColor(0x000000, 0);
        }}
      >
        <StudioLighting />
        <Suspense fallback={null}>{children(handleReady)}</Suspense>
        <ModelControls />
      </Canvas>

      {hint && (
        <p className="fx-float-soft pointer-events-none absolute bottom-2 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-[0.28em] text-[#5c1322]/55">
          {hint}
        </p>
      )}
    </div>
  );
}

function DetailList({
  items,
  startDelay,
}: {
  items: { label: string; text: string }[];
  startDelay: number;
}) {
  return (
    <dl className="mt-6 max-w-md space-y-3">
      {items.map((d, i) => (
        <Reveal
          key={d.label}
          from="left"
          delay={startDelay + i * 110}
          className="flex items-baseline gap-4 border-l-2 border-[#c96f74]/70 pl-4"
        >
          <dt className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9e1b24]">
            {d.label}
          </dt>
          <dd className="text-sm leading-relaxed text-ink/75">{d.text}</dd>
        </Reveal>
      ))}
    </dl>
  );
}

const CREMA_DETAILS = [
  { label: "Textura", text: "Fundente: se derrite al contacto con la piel." },
  { label: "Acabado", text: "Velo sedoso y luminoso, sin sensación pesada." },
  {
    label: "Ritual",
    text: "Mañana y noche, como último paso, con masaje ascendente.",
  },
];

const SERUM_DETAILS = [
  { label: "Textura", text: "Aceitosa y ligera, de absorción rápida." },
  { label: "Acabado", text: "Resplandor natural y piel jugosa." },
  {
    label: "Ritual",
    text: "3 gotas sobre la piel limpia, antes de la crema.",
  },
];

export default function Skincare3DShowcase() {
  return (
    <section
      id="coleccion-3d"
      className="relative z-20 -mt-6 overflow-x-clip rounded-t-[2.5rem] border-t border-[#faf6f1]/10 bg-[#faf6f1] pb-32 pt-20 sm:pt-28"
    >
      <div className="mx-auto max-w-3xl px-6 text-center">
        <Reveal from="down">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9e1b24]">
            Colección Skincare
          </p>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="mt-3 text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            El ritual Freya{" "}
            <span className="fx-gradient-wine font-editorial-accent text-5xl font-normal sm:text-6xl">
              en dos gestos
            </span>
          </h2>
        </Reveal>
        <Reveal delay={240}>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink/70 sm:text-base">
            Una colección pensada para preparar, cuidar y dejar luminosa la piel
            antes de que llegue el color. Dos piezas que se complementan: un
            sérum que ilumina y una crema que envuelve.
          </p>
        </Reveal>
      </div>

      <div className="mx-auto mt-20 max-w-7xl space-y-24 px-6 md:px-12 lg:mt-24 lg:space-y-32">
        {/* FILA 1: CREMA FACIAL */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <ModelStage
            className="lg:col-span-7"
            exposure={1.08}
            hint="Arrastra para girar · toca para dar una vuelta"
          >
            {(onReady) => <CremaScene onReady={onReady} />}
          </ModelStage>

          <div className="relative z-10 lg:col-span-5">
            <Reveal from="down">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9e1b24]">
                Colección Ritual Freya · Pieza 01
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="mt-2.5 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Crema Facial{" "}
                <span className="fx-gradient-wine font-editorial-accent text-4xl font-normal sm:text-5xl">
                  seda real
                </span>
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                El último paso de la colección y su pieza más envolvente. Una
                textura fundente que se derrite al contacto y cubre la piel con
                un velo sedoso, confortable y luminoso, sin dejar sensación
                pesada ni brillo graso.
              </p>
            </Reveal>
            <Reveal delay={280}>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                Su tapa en tono rosé y su crema durazno perlado la hacen tan
                bonita en el tocador como en la piel. Pensada para la mañana y
                la noche, prepara el lienzo antes del maquillaje.
              </p>
            </Reveal>
            <DetailList items={CREMA_DETAILS} startDelay={360} />
            <Reveal
              delay={560}
              className="mt-6 flex items-center gap-6 border-t border-[#5c1322]/10 pt-5"
            >
              <span className="text-lg font-semibold text-[#5c1322]">
                $28.00
              </span>
              <Link
                href="/productos"
                className="fx-btn rounded-md bg-[#5c1322] px-5 py-2.5 text-xs font-medium tracking-wide text-[#faf6f1] hover:bg-[#9e1b24]"
              >
                Ver en catálogo
              </Link>
            </Reveal>
          </div>
        </div>

        {/* FILA 2: SÉRUM ELIXIR */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="relative z-10 order-2 lg:order-1 lg:col-span-5">
            <Reveal from="down">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#9e1b24]">
                Colección Ritual Freya · Pieza 02
              </p>
            </Reveal>
            <Reveal delay={100}>
              <h2 className="mt-2.5 text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Sérum Elixir{" "}
                <span className="fx-gradient-wine font-editorial-accent text-4xl font-normal sm:text-5xl">
                  gotas de luz
                </span>
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                El primer gesto del ritual. Un elixir de reflejos dorados y
                textura aceitosa y ligera que se desliza como seda líquida: cada
                gota se funde con la piel y deja un resplandor natural, listo
                para acompañar el color.
              </p>
            </Reveal>
            <Reveal delay={280}>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/75 sm:text-base">
                Su frasco de vidrio transparente deja ver el aceite por dentro y
                el gotero dosifica justo lo necesario: unas gotas, calentadas
                entre las palmas, bastan para todo el rostro.
              </p>
            </Reveal>
            <DetailList items={SERUM_DETAILS} startDelay={360} />
            <Reveal
              delay={560}
              className="mt-6 flex items-center gap-6 border-t border-[#5c1322]/10 pt-5"
            >
              <span className="text-lg font-semibold text-[#5c1322]">
                $26.50
              </span>
              <Link
                href="/productos"
                className="fx-btn rounded-md bg-[#9e1b24] px-5 py-2.5 text-xs font-medium tracking-wide text-[#faf6f1] hover:bg-[#5c1322]"
              >
                Ver en catálogo
              </Link>
            </Reveal>
          </div>

          <ModelStage
            className="order-1 lg:order-2 lg:col-span-7"
            exposure={1.08}
            hint="Arrastra para girar · toca para salpicar"
          >
            {(onReady) => <SerumScene onReady={onReady} />}
          </ModelStage>
        </div>
      </div>
    </section>
  );
}

useGLTF.preload("/models/serum.glb");
useLoader.preload(OBJLoader, "/models/crema.obj");