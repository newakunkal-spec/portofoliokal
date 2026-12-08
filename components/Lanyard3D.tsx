"use client";

/**
 * Lanyard 3D — diadaptasi dari komponen "Lanyard" milik React Bits (reactbits.dev).
 * Perbedaan: model kartu (card.glb) diganti kartu buatan kode yang memakai
 * gambar kartu depan/belakang dan tekstur tali milik pemilik website.
 *
 * Kanvas memenuhi seluruh section hero (id="home") dan tidak menangkap klik,
 * jadi kartu bisa digerakkan bebas tanpa terpotong dan teks/tombol tetap bisa diklik.
 */

import { Environment, Lightformer, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Props = {
  front: string;
  back: string;
  strap: string;
  /** Berapa kali pola tali diulang sepanjang tali (negatif = arah teks dibalik). */
  strapRepeat?: number;
  gravity?: [number, number, number];
};

const CARD_W = 1.4;
const CARD_H = 2.23;
const DEPTH = 0.04;
const ANCHOR_Y = 1.45; // titik tali menempel di badan kartu
const CARD_TOP_Y = 1.05;
const CARD_CENTER_Y = CARD_TOP_Y - CARD_H / 2;
const ROPE = 0.55; // panjang tiap ruas tali (3 ruas)

// Tali digambar sebagai pita dengan lebar tetap, dan gambar tali dipetakan dengan
// proporsi aslinya (tidak ditekan/gepeng).
const STRAP_W = 0.2; // lebar tali (satuan dunia)
// Posisi awal tulisan "DEVELOPER WEB APK" pada lanyard.jpg (0 = tepi kiri, 1 = tepi kanan).
// Jika gambar tali diganti, sesuaikan angka ini agar tulisan yang diinginkan tampil di bagian yang terlihat.
const STRAP_START_U = 3214 / 4096;
// Tulisan mulai pada jarak segini (satuan dunia) dari titik gantung di atas layar.
const STRAP_START_D = 0.66;
const FOV = 20;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function faceGeometry(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 8);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
  return g;
}

export default function Lanyard3D(props: Props) {
  // HP: resolusi dibatasi dan animasi dijeda saat hero tidak terlihat (lebih ringan, tidak lag)
  const lowEnd = useMemo(
    () => typeof window !== "undefined" && window.innerWidth < 768,
    []
  );
  const [visible, setVisible] = useState(true);
  // Selama layar loading tampil, kartu hanya digambar sekali (ringan); fisika jalan setelah loading selesai
  const [ready, setReady] = useState(
    () => typeof document === "undefined" || !document.documentElement.dataset.loading
  );
  useEffect(() => {
    if (ready) return;
    const on = () => setReady(true);
    window.addEventListener("kalldev:revealed", on);
    const t = setTimeout(on, 12000); // cadangan
    return () => {
      window.removeEventListener("kalldev:revealed", on);
      clearTimeout(t);
    };
  }, [ready]);
  useEffect(() => {
    const host = document.getElementById("home");
    if (!host) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: "120px",
    });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  return (
    <div className="h-full w-full">
      <Canvas
        flat
        frameloop={!ready ? "demand" : visible ? "always" : "never"}
        eventPrefix="client"
        camera={{ position: [0, 0, 20], fov: FOV }}
        dpr={lowEnd ? [1, 1.5] : [1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl, events }) => {
          gl.setClearColor(new THREE.Color(0x000000), 0);
          // Kanvas tidak menangkap pointer; event dibaca dari section hero.
          const host = document.getElementById("home");
          if (host) events.connect?.(host);
        }}
      >
        <ambientLight intensity={Math.PI} />
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
        <Environment blur={0.75} resolution={lowEnd ? 64 : 256}>
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

/**
 * Menghitung ukuran kartu dalam piksel (sama di semua layar), posisi kamera,
 * dan titik gantung tali, lalu memasang fisika.
 */
function Scene({ front, back, strap, strapRepeat = -1, gravity = [0, -40, 0] }: Props) {
  const { size, camera } = useThree();
  const mobile = size.width < 768;
  const viewportH = typeof window !== "undefined" ? window.innerHeight : 800;

  // Tinggi kartu di layar (px)
  const cardPx = mobile
    ? Math.min(size.width * 0.53 * (CARD_H / CARD_W), 340)
    : Math.min(Math.max(viewportH * 0.58, 360), 640);
  const qCard = Math.max(Math.round(cardPx / 10) * 10, 100);
  const qH = Math.max(Math.round(size.height / 50) * 50, 100);
  const qW = Math.max(Math.round(size.width / 20) * 20, 100);

  const unitsPerPx = CARD_H / qCard;
  const viewH = size.height * unitsPerPx;
  const z = viewH / (2 * TAN_HALF_FOV);

  useLayoutEffect(() => {
    camera.position.set(0, 0, z);
    camera.updateProjectionMatrix();
  }, [camera, z]);

  // Titik gantung: tepat di atas tepi atas hero. Desktop: sekitar 72% dari kiri.
  const originX = mobile ? 0 : (0.72 - 0.5) * qW * unitsPerPx;
  const originY = (qH * unitsPerPx) / 2 + 0.6;

  return (
    <Physics gravity={gravity} timeStep={mobile ? 1 / 30 : 1 / 60}>
      <Band
        key={`${mobile}-${qCard}-${qH}-${qW}`}
        front={front}
        back={back}
        strap={strap}
        strapRepeat={strapRepeat}
        isMobile={mobile}
        cardPx={qCard}
        origin={[originX, originY, 0]}
      />
    </Physics>
  );
}

type BandProps = {
  front: string;
  back: string;
  strap: string;
  strapRepeat: number;
  isMobile: boolean;
  /** Tinggi kartu di layar (px), dipakai untuk area sentuh di HP. */
  cardPx: number;
  origin: [number, number, number];
};

function Band({ front, back, strap, strapRepeat, isMobile, cardPx, origin }: BandProps) {
  const maxSpeed = 50;
  const minSpeed = 0;

  const band = useRef<THREE.Mesh>(null);
  const fixed = useRef<RapierRigidBody>(null);
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const card = useRef<RapierRigidBody>(null);
  const lerp1 = useRef<THREE.Vector3 | null>(null);
  const lerp2 = useRef<THREE.Vector3 | null>(null);

  // Animasi membalik kartu (pegas): angle mengejar target; tiap klik bergantian 0 <-> 180 derajat (tali terpilin lalu terurai)
  const flipGroup = useRef<THREE.Group>(null);
  const flip = useRef({ angle: 0, vel: 0, target: 0 });
  const downInfo = useRef<{ x: number; y: number; t: number } | null>(null);

  // Area sentuh kartu di layar (HP): jika sentuhan dimulai di sini, scroll halaman
  // dicegah supaya kartu bisa ditarik; di luar area ini halaman tetap bisa di-scroll.
  const bodyMesh = useRef<THREE.Mesh>(null);
  const hit = useRef({ cx: -9999, cy: -9999, w: 0, h: 0 });
  const wp = useMemo(() => new THREE.Vector3(), []);

  const vec = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  const [frontTex, backTex, strapTex] = useTexture([front, back, strap]);

  useMemo(() => {
    for (const t of [frontTex, backTex]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = isMobile ? 4 : 16;
    }
    strapTex.colorSpace = THREE.SRGBColorSpace;
    strapTex.wrapS = strapTex.wrapT = THREE.RepeatWrapping;
    strapTex.anisotropy = 8;
  }, [frontTex, backTex, strapTex, isMobile]);

  // Sisi belakang tali: tekstur yang sama, dibalik vertikal agar tulisan terbaca benar saat terlihat dari belakang
  const strapBack = useMemo(() => {
    const t = strapTex.clone();
    t.repeat.y = -1;
    t.offset.y = 1;
    t.needsUpdate = true;
    return t;
  }, [strapTex]);

  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    c.curveType = "chordal";
    return c;
  });

  const [dragged, drag] = useState<false | THREE.Vector3>(false);
  const [hovered, hover] = useState(false);

  const geo = useMemo(() => {
    const shape = roundedRect(CARD_W, CARD_H, 0.07);
    const body = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: false,
    });
    body.translate(0, 0, -DEPTH / 2);
    return { body, face: faceGeometry(CARD_W, CARD_H, 0.07) };
  }, []);

  // Pita tali: deretan titik sepanjang kurva, tiap titik punya sisi kiri & kanan
  const ribbonN = isMobile ? 16 : 32;
  const ribbon = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(ribbonN * 2 * 3), 3)
    );
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(ribbonN * 2 * 2), 2));
    const idx: number[] = [];
    for (let i = 0; i < ribbonN - 1; i++) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    g.setIndex(idx);
    return g;
  }, [ribbonN]);

  useEffect(
    () => () => {
      ribbon.dispose();
      geo.body.dispose();
      geo.face.dispose();
    },
    [ribbon, geo]
  );

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], ROPE]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], ROPE]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], ROPE]);
  useSphericalJoint(j3, card, [[0, 0, 0], [0, ANCHOR_Y, 0]]);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = dragged ? "grabbing" : "grab";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, dragged]);

  // HP: sentuhan yang mulai di atas kartu tidak men-scroll halaman (kartu bisa ditarik)
  useEffect(() => {
    if (!isMobile) return;
    const host = document.getElementById("home");
    if (!host) return;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      const h = hit.current;
      if (!t || e.touches.length > 1) return;
      if (Math.abs(t.clientX - h.cx) < h.w / 2 && Math.abs(t.clientY - h.cy) < h.h / 2) {
        if (e.cancelable) e.preventDefault();
      }
    };
    host.addEventListener("touchstart", onTouchStart, { passive: false });
    return () => host.removeEventListener("touchstart", onTouchStart);
  }, [isMobile]);

  // Lepas kartu walau pointer dilepas di luar kartu / dibatalkan browser
  useEffect(() => {
    if (!dragged) return;
    const up = () => drag(false);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragged]);

  useFrame((state, delta) => {
    // Pegas pembalik kartu: sedikit memantul di akhir, terasa hidup
    const f = flip.current;
    const dt = Math.min(delta, 0.05);
    f.vel += ((f.target - f.angle) * 140 - f.vel * 14) * dt;
    f.angle += f.vel * dt;
    if (flipGroup.current) flipGroup.current.rotation.y = f.angle;

    if (!fixed.current || !j1.current || !j2.current || !j3.current || !card.current) {
      return;
    }

    // Perbarui area sentuh kartu (hanya HP)
    if (isMobile && bodyMesh.current) {
      bodyMesh.current.getWorldPosition(wp).project(state.camera);
      const r = state.gl.domElement.getBoundingClientRect();
      const h = hit.current;
      h.cx = r.left + (wp.x * 0.5 + 0.5) * r.width;
      h.cy = r.top + (-wp.y * 0.5 + 0.5) * r.height;
      h.w = ((cardPx * CARD_W) / CARD_H) * 1.18;
      h.h = cardPx * 1.1;
    }

    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));
      [card, j1, j2, j3, fixed].forEach((r) => r.current?.wakeUp());
      card.current.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }

    const smooth = (
      body: RapierRigidBody,
      store: React.MutableRefObject<THREE.Vector3 | null>
    ) => {
      const t = body.translation();
      if (!store.current) store.current = new THREE.Vector3(t.x, t.y, t.z);
      const d = Math.max(0.1, Math.min(1, store.current.distanceTo(t as THREE.Vector3)));
      store.current.lerp(t as THREE.Vector3, delta * (minSpeed + d * (maxSpeed - minSpeed)));
      return store.current;
    };
    const p1 = smooth(j1.current, lerp1);
    const p2 = smooth(j2.current, lerp2);

    curve.points[0].copy(j3.current.translation() as THREE.Vector3);
    curve.points[1].copy(p2);
    curve.points[2].copy(p1);
    curve.points[3].copy(fixed.current.translation() as THREE.Vector3);

    // Bangun pita tali. pts[0] = ujung kartu, pts[last] = titik gantung (atas).
    const pts = curve.getPoints(ribbonN - 1);
    const img = strapTex.image as { width: number; height: number } | undefined;
    const aspect = img ? img.width / img.height : 45;
    const perU = 1 / (STRAP_W * aspect); // kenaikan u per satuan panjang = proporsi asli gambar
    const u0 = STRAP_START_U - STRAP_START_D * perU;
    const pos = ribbon.attributes.position as THREE.BufferAttribute;
    const uv = ribbon.attributes.uv as THREE.BufferAttribute;
    let dist = 0;
    for (let i = 0; i < ribbonN; i++) {
      const p = pts[ribbonN - 1 - i]; // dari atas ke kartu
      const prev = pts[ribbonN - 1 - Math.max(i - 1, 0)];
      const next = pts[ribbonN - 1 - Math.min(i + 1, ribbonN - 1)];
      if (i > 0) dist += p.distanceTo(prev);
      let tx = next.x - prev.x;
      let ty = next.y - prev.y;
      const len = Math.hypot(tx, ty) || 1;
      tx /= len;
      ty /= len;
      // Tali terpilin mengikuti putaran kartu: 0 di titik gantung, penuh di ujung kartu
      const twist = -f.angle * (i / (ribbonN - 1));
      const c = Math.cos(twist);
      const sn = Math.sin(twist);
      const px = ((-ty * STRAP_W) / 2) * c; // tegak lurus arah tali
      const py = ((tx * STRAP_W) / 2) * c;
      const pz = (STRAP_W / 2) * sn;
      const u = u0 + dist * perU;
      pos.setXYZ(i * 2, p.x - px, p.y - py, p.z - pz);
      pos.setXYZ(i * 2 + 1, p.x + px, p.y + py, p.z + pz);
      uv.setXY(i * 2, u, 0);
      uv.setXY(i * 2 + 1, u, 1);
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;

    ang.copy(card.current.angvel() as THREE.Vector3);
    rot.copy(card.current.rotation() as unknown as THREE.Vector3);
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
  });

  const metal = (
    <meshStandardMaterial color="#c3c8d2" metalness={1} roughness={0.25} />
  );
  const body = { canSleep: true, colliders: false as const, angularDamping: 4, linearDamping: 4 };

  return (
    <>
      <group position={origin}>
        <RigidBody ref={fixed} type="fixed" colliders={false} />
        <RigidBody position={[ROPE, 0, 0]} ref={j1} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[ROPE * 2, 0, 0]} ref={j2} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[ROPE * 3, 0, 0]} ref={j3} {...body}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[ROPE * 3 + 0.5, 0, 0]}
          ref={card}
          {...body}
          type={dragged ? "kinematicPosition" : "dynamic"}
        >
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.02]} position={[0, CARD_CENTER_Y, 0]} />
          <group
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => {
              const ne = e.nativeEvent as PointerEvent;
              const cap = e.target as unknown as {
                releasePointerCapture?: (id: number) => void;
              };
              cap.releasePointerCapture?.(e.pointerId);
              drag(false);

              // Klik / ketuk singkat tanpa menggeser = balik kartu (depan <-> belakang)
              const d = downInfo.current;
              downInfo.current = null;
              if (
                d &&
                Math.hypot(ne.clientX - d.x, ne.clientY - d.y) < 8 &&
                performance.now() - d.t < 500
              ) {
                flip.current.target = flip.current.target === 0 ? Math.PI : 0;
              }
            }}
            onPointerDown={(e) => {
              const ne = e.nativeEvent as PointerEvent;
              downInfo.current = { x: ne.clientX, y: ne.clientY, t: performance.now() };
              const cap = e.target as unknown as {
                setPointerCapture?: (id: number) => void;
              };
              cap.setPointerCapture?.(e.pointerId);
              const t = card.current?.translation();
              if (!t) return;
              drag(new THREE.Vector3().copy(e.point).sub(vec.set(t.x, t.y, t.z)));
            }}
          >
            {/* Badan + kedua sisi kartu: berputar saat dibalik */}
            <group ref={flipGroup}>
            {/* Badan kartu */}
            <mesh ref={bodyMesh} geometry={geo.body} position={[0, CARD_CENTER_Y, 0]}>
              <meshStandardMaterial color="#0b1230" roughness={0.6} metalness={0.2} />
            </mesh>
            {/* Sisi depan */}
            <mesh geometry={geo.face} position={[0, CARD_CENTER_Y, DEPTH / 2 + 0.001]}>
              <meshBasicMaterial map={frontTex} toneMapped={false} />
            </mesh>
            {/* Sisi belakang */}
            <mesh
              geometry={geo.face}
              position={[0, CARD_CENTER_Y, -DEPTH / 2 - 0.001]}
              rotation={[0, Math.PI, 0]}
            >
              <meshBasicMaterial map={backTex} toneMapped={false} />
            </mesh>
            </group>
            {/* Klip & cincin logam (tidak ikut berputar) */}
            <mesh position={[0, 1.17, 0]}>
              <boxGeometry args={[0.3, 0.2, 0.05]} />
              {metal}
            </mesh>
            <mesh position={[0, ANCHOR_Y - 0.04, 0]}>
              <torusGeometry args={[0.09, 0.025, 12, 24]} />
              {metal}
            </mesh>
          </group>
        </RigidBody>
      </group>

      {/* Tali: sisi depan dan sisi belakang (terlihat saat tali terpilin) */}
      <mesh geometry={ribbon} frustumCulled={false}>
        <meshBasicMaterial map={strapTex} side={THREE.FrontSide} toneMapped={false} />
      </mesh>
      <mesh geometry={ribbon} frustumCulled={false}>
        <meshBasicMaterial map={strapBack} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </>
  );
}
