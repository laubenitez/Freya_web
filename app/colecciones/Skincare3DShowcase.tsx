"use client";

import { useMemo, useState, useEffect, Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Canvas, useLoader } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Limpieza de escena: deja SOLO el producto (y el splash del sérum)  */
/* ------------------------------------------------------------------ */

// Nombres de mallas que se consideran "entorno" y se ocultan.
const HIDE_NAMES =
  /plane|floor|ground|backdrop|background|bg|shadow|stage|podium|pedestal|table|wall|studio|cyclorama|platform|disc|base_?plate|stand/i;

// Versión estricta (sérum): solo palabras claras de entorno, para no ocultar el splash por error.
const HIDE_STRICT =
  /\b(plane|floor|ground|backdrop|background|shadow|stage|podium|pedestal|table|wall)\b/i;

// Esferas decorativas (solo se aplican a la crema).
const SPHERE_NAMES = /sphere|ball|orb|globe|bola|esfera|disco/i;

// Nombres que NUNCA se ocultan (el splash del sérum).
const KEEP_NAMES = /splash|drop|droplet|liquid|fluid|water|burst|serum/i;

type PruneOptions = {
  /** true = el splash/gotas deben conservarse */
  keepSplash: boolean;
  /** true = además oculta mallas planas grandes y objetos alejados del producto */
  aggressive: boolean;
  /** oculta esferas sueltas (decoración) */
  hideSpheres?: boolean;
  label: string;
};

function pruneScene(root: THREE.Object3D, opts: PruneOptions) {
  const toRemove: THREE.Object3D[] = [];
  const meshes: THREE.Mesh[] = [];

  root.updateMatrixWorld(true);

  root.traverse((child) => {
    const anyChild = child as any;
    // Luces, cámaras, líneas y puntos embebidos en el archivo: fuera.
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

  // Ancla: la malla más voluminosa que no es "entorno" por nombre.
  const nameRe = opts.keepSplash ? HIDE_STRICT : HIDE_NAMES;

  // ¿La malla es una esfera? (todos sus vértices equidistan del centro)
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
  // Sérum: el ancla es la malla más detallada (botella/splash), no la más grande,
  // porque un plano de fondo suele ser el objeto de mayor volumen.
  const anchor = (candidates.length ? candidates : info).reduce((a, b) =>
    opts.keepSplash
      ? b.verts > a.verts
        ? b
        : a
      : b.volume > a.volume
      ? b
      : a
  );

  const log: string[] = [];

  for (const i of info) {
    const protectedByName = opts.keepSplash && KEEP_NAMES.test(i.nameChain);
    let hide = false;
    let reason = "";

    if (!protectedByName) {
      if (nameRe.test(i.nameChain)) {
        hide = true;
        reason = "nombre de entorno";
      } else if (opts.hideSpheres && SPHERE_NAMES.test(i.nameChain)) {
        hide = true;
        reason = "esfera (nombre)";
      } else if (opts.hideSpheres && isSphere(i.mesh)) {
        hide = true;
        reason = "esfera (forma)";
      } else if (opts.aggressive) {
        const isFlat = i.minSide < i.maxSide * 0.06;
        const isBig = i.maxSide > totalMax * 0.5;
        const farAway =
          i.center.distanceTo(anchor.center) > anchor.maxSide * 1.8 &&
          i !== anchor;
        if (isFlat && isBig) {
          hide = true;
          reason = "plano grande";
        } else if (farAway) {
          hide = true;
          reason = "alejado del producto";
        }
      } else {
        // Modo sérum: fuera planos/cajas de pocos vértices (fondos, rectángulos)
        // y cualquier malla gigante comparada con la botella.
        const isLowPoly = i.verts <= 40;
        const isOversized = i.maxSide > anchor.maxSide * 2.5;
        if (i !== anchor && (isLowPoly || isOversized)) {
          hide = true;
          reason = isLowPoly ? "plano/caja de pocos vértices" : "demasiado grande";
        }
      }
    }

    i.mesh.visible = !hide;
    log.push(
      `${hide ? "OCULTA " : "visible"} · "${i.mesh.name || "(sin nombre)"}" · ${i.verts} vértices${
        reason ? ` · ${reason}` : ""
      }`
    );
  }

  if (process.env.NODE_ENV !== "production") {
    // Si algo sobra o falta, copia el nombre desde aquí y ajusta HIDE_NAMES / KEEP_NAMES.
    // eslint-disable-next-line no-console
    console.log(`[${opts.label}] mallas:\n` + log.join("\n"));
  }
}

/** Diagonal final (unidades de escena) del producto: así cabe girando en cualquier ángulo. */
const FIT_SIZE = 2.4;

/**
 * Centra el objeto en el origen usando solo las mallas visibles y devuelve
 * la escala que lo normaliza a FIT_SIZE, sin importar las unidades del archivo.
 */
function centerAndFit(root: THREE.Object3D): number {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  root.traverse((c) => {
    if ((c as THREE.Mesh).isMesh && c.visible) box.expandByObject(c);
  });
  if (box.isEmpty()) return 1;
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  root.position.sub(center);
  const diag = Math.max(size.length(), 1e-6);
  return FIT_SIZE / diag;
}

/* ------------------------------------------------------------------ */
/* Modelos                                                            */
/* ------------------------------------------------------------------ */

/* Crema: solo el empaque, sin ningún objeto a su alrededor */
function CremaObjModel({ onReady }: { onReady: () => void }) {
  const rawObj = useLoader(OBJLoader, "/models/crema.obj");

  const prepared = useMemo(() => {
    const cloned = rawObj.clone(true);

    pruneScene(cloned, {
      keepSplash: false,
      aggressive: true,
      hideSpheres: true,
      label: "crema.obj",
    });

    const lidWineMat = new THREE.MeshPhysicalMaterial({
      color: "#7a1622",
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
    const jarBoneMat = new THREE.MeshPhysicalMaterial({
      color: "#f7efe6",
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#fff7ef"),
    });
    const creamSilkMat = new THREE.MeshPhysicalMaterial({
      color: "#ebd8c7",
      roughness: 0.48,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color("#fffaf5"),
    });
    const goldAccentMat = new THREE.MeshPhysicalMaterial({
      color: "#cfa874",
      roughness: 0.18,
      metalness: 0.85,
      clearcoat: 0.6,
      clearcoatRoughness: 0.1,
    });
    const materials = [lidWineMat, jarBoneMat, creamSilkMat, goldAccentMat];

    let idx = 0;
    cloned.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      mesh.geometry?.computeVertexNormals();
      mesh.material = materials[idx % materials.length];
      idx += 1;
    });

    const s = centerAndFit(cloned);
    return { obj: cloned, s };
  }, [rawObj]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <group scale={prepared.s}>
      <primitive object={prepared.obj} />
    </group>
  );
}

/* Sérum: botella + splash; se elimina todo lo demás */
function SerumGlbModel({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF("/models/serum.glb");

  const prepared = useMemo(() => {
    const cloned = scene.clone(true);

    pruneScene(cloned, {
      keepSplash: true,
      aggressive: false,
      label: "serum.glb",
    });

    cloned.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      mesh.geometry?.computeVertexNormals();

      if (mesh.material && !Array.isArray(mesh.material)) {
        const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
        if ("clearcoat" in mat) {
          (mat as THREE.MeshPhysicalMaterial).clearcoat = 0.95;
          (mat as THREE.MeshPhysicalMaterial).clearcoatRoughness = 0.08;
        }
        mat.envMapIntensity = 1.6;
        mat.needsUpdate = true;
        mesh.material = mat;
      }
    });

    const s = centerAndFit(cloned);
    return { obj: cloned, s };
  }, [scene]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <group scale={prepared.s}>
      <primitive object={prepared.obj} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Escena                                                             */
/* ------------------------------------------------------------------ */

/* Iluminación solo para reflejos: no dibuja ningún objeto visible */
function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.85} color="#fffaf5" />
      <directionalLight position={[4, 6, 5]} intensity={1.9} color="#fff7ee" />
      <directionalLight
        position={[-4, 2, -3]}
        intensity={0.9}
        color="#f2d6c9"
      />
      <pointLight position={[0, -1.5, 2.5]} intensity={0.65} color="#9e1b24" />
      {/* Sin prop "background": el entorno solo ilumina, no se ve */}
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
          intensity={1.7}
          color="#fae3d7"
          position={[4, 1.5, 3]}
          scale={3}
        />
        <Lightformer
          form="ring"
          intensity={1.15}
          color="#9e1b24"
          position={[-4, 2, -2]}
          scale={3.2}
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
    />
  );
}

/**
 * Canvas totalmente transparente, sin caja ni borde, que aparece con un
 * fade-in solo cuando el modelo ya cargó (evita el efecto "cargando"/GIF).
 */
function ModelStage({
  className = "",
  exposure = 1.08,
  children,
}: {
  className?: string;
  exposure?: number;
  children: (onReady: () => void) => ReactNode;
}) {
  const [ready, setReady] = useState(false);

  return (
    <div
      className={`relative min-h-[26rem] sm:min-h-[34rem] w-full overflow-visible transition-opacity duration-700 ease-out ${
        ready ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      <Canvas
        className="!absolute -inset-x-10 -inset-y-24 !w-[calc(100%+5rem)] !h-[calc(100%+12rem)] !bg-transparent touch-none cursor-grab active:cursor-grabbing"
        style={{ background: "transparent" }}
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
        <Suspense fallback={null}>{children(() => setReady(true))}</Suspense>
        <ModelControls />
      </Canvas>
    </div>
  );
}

export default function Skincare3DShowcase() {
  return (
    <section
      id="coleccion-3d"
      className="relative z-20 -mt-6 rounded-t-[2.5rem] bg-[#faf6f1] border-t border-[#5c1322]/10 pt-20 sm:pt-28 pb-32"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-32">
        {/* FILA 1: CREMA FACIAL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ModelStage className="lg:col-span-7" exposure={1.08}>
            {(onReady) => <CremaObjModel onReady={onReady} />}
          </ModelStage>

          <div className="lg:col-span-5 relative z-10">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9e1b24] font-medium">
              01 · Hidratación &amp; Velo Sedoso
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-medium tracking-tight text-ink">
              Crema Facial{" "}
              <span className="font-editorial-accent text-[#9e1b24] font-normal text-4xl sm:text-5xl">
                seda real
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ink/75 leading-relaxed max-w-md">
              Textura fundente y confortable que prepara la piel antes del
              maquillaje con un acabado suave y luminoso, sin sensación pesada.
            </p>
            <div className="mt-6 pt-5 border-t border-[#5c1322]/10 flex items-center gap-6">
              <span className="text-lg font-semibold text-[#5c1322]">
                $28.00
              </span>
              <Link
                href="/productos"
                className="rounded-md bg-[#5c1322] text-[#faf6f1] px-5 py-2.5 text-xs font-medium tracking-wide hover:bg-[#9e1b24] transition-colors"
              >
                Ver en catálogo
              </Link>
            </div>
          </div>
        </div>

        {/* FILA 2: SÉRUM ELIXIR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1 relative z-10">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9e1b24] font-medium">
              02 · Luminosidad &amp; Frescura
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl font-medium tracking-tight text-ink">
              Sérum Elixir{" "}
              <span className="font-editorial-accent text-[#9e1b24] font-normal text-4xl sm:text-5xl">
                gotas de luz
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ink/75 leading-relaxed max-w-md">
              Fórmula ligera de absorción rápida que revitaliza el rostro y deja
              un brillo natural listo para acompañar el color.
            </p>
            <div className="mt-6 pt-5 border-t border-[#5c1322]/10 flex items-center gap-6">
              <span className="text-lg font-semibold text-[#5c1322]">
                $26.50
              </span>
              <Link
                href="/productos"
                className="rounded-md bg-[#9e1b24] text-[#faf6f1] px-5 py-2.5 text-xs font-medium tracking-wide hover:bg-[#5c1322] transition-colors"
              >
                Ver en catálogo
              </Link>
            </div>
          </div>

          <ModelStage className="lg:col-span-7 order-1 lg:order-2" exposure={1.1}>
            {(onReady) => <SerumGlbModel onReady={onReady} />}
          </ModelStage>
        </div>
      </div>
    </section>
  );
}

useGLTF.preload("/models/serum.glb");
useLoader.preload(OBJLoader, "/models/crema.obj");