import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Billboard, Html } from "@react-three/drei";
import * as THREE from "three";
import {
  BODIES, bodyPosition, focusFraming, overviewDistance,
  type BodyId, type CelestialBody, type HallPhase, type HallRig,
} from "./day18-sala";
import {
  BEAM_FRAG, BEAM_VERT, CORONA_FRAG, DISK_FRAG, DISK_VERT, GLOW_VERT, LENS_FRAG, NEBULA_FRAG,
  PROMINENCE_FRAG, RING_FRAG, RING_VERT, SATURN_FRAG, SPHERE_VERT, STARS_FRAG, STARS_VERT, STAR_FRAG, UV_VERT,
} from "./day18-shaders";

const FOV = 45;
const DPR: [number, number] = [1, 1.75];
const SPACE = "#02030a";

/** Per-frame values the scene shares between its own components. */
type Live = {
  glow: number;
  spins: Partial<Record<BodyId, THREE.Group>>;
  centers: Partial<Record<BodyId, THREE.Vector3>>;
};

type Props = {
  rig: MutableRefObject<HallRig>;
  phase: HallPhase;
  focus: BodyId | null;
  onSelect: (id: BodyId) => void;
  onReady: () => void;
};

export default function HallScene(props: Props) {
  return (
    <Canvas
      dpr={DPR}
      camera={{ fov: FOV, near: 0.1, far: 900, position: [0, 6, 90] }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
    >
      <color attach="background" args={[SPACE]} />
      <World {...props} />
    </Canvas>
  );
}

function World({ rig, phase, focus, onSelect, onReady }: Props) {
  const live = useRef<Live>({ glow: 1, spins: {}, centers: {} });
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const sun = BODIES[0] as CelestialBody;
  const sunPos = useMemo(() => new THREE.Vector3(...bodyPosition(sun, aspect)), [aspect, sun]);

  useEffect(() => () => { document.body.style.cursor = ""; }, []);

  return (
    <>
      <Starfield live={live} />
      <Nebulae live={live} />
      {BODIES.map((b, i) => (
        <BodyRoot key={b.id} body={b} index={i} aspect={aspect} live={live} phase={phase} focused={focus === b.id} onSelect={onSelect}>
          {b.id === "sol" && <Sun live={live} />}
          {b.id === "saturno" && <Saturn live={live} sun={sunPos} />}
          {b.id === "sirio" && <Sirius live={live} />}
          {b.id === "pulsar" && <Pulsar live={live} />}
          {b.id === "ton618" && <BlackHole live={live} />}
        </BodyRoot>
      ))}
      <Rig rig={rig} live={live} aspect={aspect} />
      <Ready onReady={onReady} />
    </>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 2) { done.current = true; onReady(); }
  });
  return null;
}

/* ---------------- camera rig and drag ---------------- */

const VIEW = new THREE.Vector3(0.24, 0.14, 1).normalize();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function Rig({ rig, live, aspect }: { rig: MutableRefObject<HallRig>; live: MutableRefObject<Live>; aspect: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const s = useMemo(() => ({
    pos: new THREE.Vector3(0, 6, 90),
    look: new THREE.Vector3(),
    tPos: new THREE.Vector3(),
    tLook: new THREE.Vector3(),
    fwd: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    yaw: 0, pitch: 0.08,
    spin: new THREE.Vector2(),
    q: new THREE.Quaternion(),
    t: 0,
  }), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    s.t += dt;
    const r = rig.current;
    const { dx, dy } = r.drag;
    r.drag.dx = 0; r.drag.dy = 0;

    const focused = r.phase === "focus" && r.focus ? BODIES.find((b) => b.id === r.focus) : undefined;
    const tan = Math.tan((FOV * Math.PI) / 360);

    if (focused) {
      // drag spins the focused body in 360 degrees, with inertia
      if (dx || dy) s.spin.set(dx * 0.0085, dy * 0.0085);
      else s.spin.multiplyScalar(Math.exp(-3.2 * dt));
      const g = live.current.spins[focused.id];
      if (g && s.spin.lengthSq() > 1e-8) {
        camera.getWorldDirection(s.fwd);
        s.right.crossVectors(s.fwd, camera.up).normalize();
        s.up.crossVectors(s.right, s.fwd).normalize();
        s.q.setFromAxisAngle(s.up, s.spin.x); g.quaternion.premultiply(s.q);
        s.q.setFromAxisAngle(s.right, s.spin.y); g.quaternion.premultiply(s.q);
      }
      const p = live.current.centers[focused.id];
      const fr = focusFraming(focused.frameRadius, FOV, aspect);
      if (p) {
        s.tPos.copy(p).addScaledVector(VIEW, fr.distance);
        s.fwd.copy(VIEW).negate();
        s.right.crossVectors(s.fwd, WORLD_UP).normalize();
        s.up.crossVectors(s.right, s.fwd).normalize();
        s.tLook.copy(p)
          .addScaledVector(s.right, -fr.ndcX * fr.distance * tan * aspect)
          .addScaledVector(s.up, -fr.ndcY * fr.distance * tan);
      }
    } else {
      // overview: drag looks around the hall a little
      s.yaw = THREE.MathUtils.clamp(s.yaw + dx * 0.0022, -0.55, 0.55);
      s.pitch = THREE.MathUtils.clamp(s.pitch + dy * 0.0016, -0.3, 0.38);
      const drift = Math.sin(s.t * 0.05) * 0.04;
      const base = overviewDistance(FOV, aspect);
      const dist = r.phase === "intro" ? base * 2.3 : r.phase === "letter" ? base * 1.18 : base;
      const yaw = s.yaw + drift + (r.phase === "intro" ? s.t * 0.01 : 0);
      s.tPos.set(Math.sin(yaw) * Math.cos(s.pitch) * dist, Math.sin(s.pitch) * dist, Math.cos(yaw) * Math.cos(s.pitch) * dist);
      s.tLook.set(0, r.phase === "letter" ? -0.4 : 0, 0);
    }

    const k = 1 - Math.exp(-(r.phase === "intro" ? 0.8 : 2.1) * dt);
    s.pos.lerp(s.tPos, k);
    s.look.lerp(s.tLook, k);
    camera.position.copy(s.pos);
    camera.lookAt(s.look);

    const glowTarget = r.phase === "letter" ? 1.4 : 1;
    live.current.glow += (glowTarget - live.current.glow) * (1 - Math.exp(-1.2 * dt));
  });
  return null;
}

/* ---------------- body wrapper ---------------- */

function BodyRoot({ body, index, aspect, live, phase, focused, onSelect, children }: {
  body: CelestialBody; index: number; aspect: number; live: MutableRefObject<Live>; phase: HallPhase; focused: boolean;
  onSelect: (id: BodyId) => void; children: React.ReactNode;
}) {
  const root = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const center = useMemo(() => new THREE.Vector3(), []);
  const pos = bodyPosition(body, aspect);

  useEffect(() => {
    const l = live.current;
    if (spin.current) l.spins[body.id] = spin.current;
    l.centers[body.id] = center;
    return () => { delete l.spins[body.id]; delete l.centers[body.id]; };
  }, [body.id, center, live]);

  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const t = clock.elapsedTime;
    g.position.set(pos[0], pos[1] + Math.sin(t * 0.35 + index * 1.7) * 0.18, pos[2] + Math.cos(t * 0.27 + index) * 0.1);
    center.copy(g.position);
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 8) return;
    onSelect(body.id);
  };

  return (
    <group ref={root} position={pos as unknown as [number, number, number]}>
      <group ref={spin}>{children}</group>
      <mesh
        onClick={click}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { document.body.style.cursor = ""; }}
      >
        <sphereGeometry args={[body.frameRadius * 0.72, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      {phase === "overview" && (
        <Html position={[0, -body.frameRadius * 0.86, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
          <span className={`a-label${focused ? " is-on" : ""}`}>{body.name}</span>
        </Html>
      )}
    </group>
  );
}

/* ---------------- shared pieces ---------------- */

function Glow({ size, uniforms, frag = CORONA_FRAG }: { size: number; uniforms: Record<string, THREE.IUniform>; frag?: string }) {
  return (
    <Billboard>
      <mesh renderOrder={2}>
        <planeGeometry args={[size, size]} />
        <shaderMaterial uniforms={uniforms} vertexShader={GLOW_VERT} fragmentShader={frag} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </Billboard>
  );
}

function starUniforms(hot: [number, number, number], mid: [number, number, number], cool: [number, number, number], scale: number, spots: number) {
  return {
    uTime: { value: 0 }, uHot: { value: new THREE.Color(...hot) }, uMid: { value: new THREE.Color(...mid) }, uCool: { value: new THREE.Color(...cool) },
    uScale: { value: scale }, uSpots: { value: spots }, uGlow: { value: 1 },
  };
}
function coronaUniforms(color: [number, number, number], core: [number, number, number], ratio: number, rays: number, spikes: number) {
  return {
    uTime: { value: 0 }, uColor: { value: new THREE.Color(...color) }, uCore: { value: new THREE.Color(...core) },
    uRatio: { value: ratio }, uIntensity: { value: 1 }, uRays: { value: rays }, uSpikes: { value: spikes },
  };
}

/* ---------------- the Sun ---------------- */

const SUN_R = 1.6;
function Sun({ live }: { live: MutableRefObject<Live> }) {
  const surface = useMemo(() => starUniforms([1, 0.95, 0.72], [1, 0.62, 0.16], [0.72, 0.18, 0.02], 2.2, 1), []);
  const corona = useMemo(() => coronaUniforms([1, 0.42, 0.08], [1, 0.86, 0.55], 3.4, 1, 0), []);
  const arcs = useMemo(() => {
    const out: { curve: THREE.QuadraticBezierCurve3; phase: number }[] = [];
    const seeds: [number, number, number][] = [[0.9, 0.3, 0.3], [-0.5, 0.7, 0.5], [0.2, -0.6, 0.8], [-0.7, -0.2, -0.7], [0.3, 0.9, -0.4]];
    seeds.forEach(([x, y, z], i) => {
      const a = new THREE.Vector3(x, y, z).normalize();
      const t = new THREE.Vector3().crossVectors(a, new THREE.Vector3(0.3, 1, 0.2)).normalize();
      const b = a.clone().addScaledVector(t, 0.32).normalize();
      const mid = a.clone().add(b).normalize().multiplyScalar(SUN_R * (1.36 + (i % 3) * 0.08));
      out.push({ curve: new THREE.QuadraticBezierCurve3(a.multiplyScalar(SUN_R * 0.97), mid, b.multiplyScalar(SUN_R * 0.97)), phase: i * 1.9 });
    });
    return out;
  }, []);
  const arcUniforms = useMemo(() => arcs.map((a) => ({ uTime: { value: 0 }, uPhase: { value: a.phase } })), [arcs]);
  const arcItems = useMemo(() => arcs.map((a, i) => ({ curve: a.curve, u: arcUniforms[i] ?? { uTime: { value: 0 }, uPhase: { value: 0 } } })), [arcs, arcUniforms]);
  const body = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    surface.uTime.value = t;
    surface.uGlow.value = live.current.glow;
    corona.uTime.value = t;
    corona.uIntensity.value = (0.95 + Math.sin(t * 0.8) * 0.06) * live.current.glow;
    arcUniforms.forEach((u) => { u.uTime.value = t; });
    if (body.current) body.current.rotation.y += Math.min(delta, 0.05) * 0.05;
  });

  return (
    <>
      <group ref={body}>
        <mesh>
          <sphereGeometry args={[SUN_R, 96, 64]} />
          <shaderMaterial uniforms={surface} vertexShader={SPHERE_VERT} fragmentShader={STAR_FRAG} />
        </mesh>
        {arcItems.map((a, i) => (
          <mesh key={i}>
            <tubeGeometry args={[a.curve, 40, 0.045 + (i % 2) * 0.02, 8, false]} />
            <shaderMaterial uniforms={a.u} vertexShader={UV_VERT} fragmentShader={PROMINENCE_FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        ))}
      </group>
      <Glow size={SUN_R * 3.4 * 2} uniforms={corona} />
    </>
  );
}

/* ---------------- Saturn ---------------- */

const SAT_R = 1.12;
function Saturn({ live, sun }: { live: MutableRefObject<Live>; sun: THREE.Vector3 }) {
  const planet = useRef<THREE.Mesh>(null);
  const u = useMemo(() => ({ uTime: { value: 0 }, uSun: { value: new THREE.Vector3() } }), []);
  const ring = useMemo(() => ({
    uSun: { value: new THREE.Vector3() }, uCenter: { value: new THREE.Vector3() },
    uPlanetR: { value: SAT_R }, uInner: { value: 1.42 }, uOuter: { value: 2.75 },
  }), []);
  useFrame(({ clock }, delta) => {
    u.uTime.value = clock.elapsedTime;
    const sunNow = live.current.centers.sol ?? sun;
    u.uSun.value.copy(sunNow);
    ring.uSun.value.copy(sunNow);
    if (planet.current) {
      planet.current.rotation.y += Math.min(delta, 0.05) * 0.22;
      planet.current.getWorldPosition(ring.uCenter.value);
    }
  });
  return (
    <group rotation={[0.18, 0, 0.47]}>
      <mesh ref={planet} scale={[1, 0.91, 1]}>
        <sphereGeometry args={[SAT_R, 96, 64]} />
        <shaderMaterial uniforms={u} vertexShader={SPHERE_VERT} fragmentShader={SATURN_FRAG} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <ringGeometry args={[1.42, 2.75, 192, 1]} />
        <shaderMaterial uniforms={ring} vertexShader={RING_VERT} fragmentShader={RING_FRAG} transparent depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------------- Sirius A and B ---------------- */

const SIR_R = 0.85;
function Sirius({ live }: { live: MutableRefObject<Live> }) {
  const surface = useMemo(() => starUniforms([0.98, 0.99, 1], [0.8, 0.88, 1], [0.6, 0.72, 1], 3.6, 0), []);
  const corona = useMemo(() => coronaUniforms([0.42, 0.6, 1], [0.9, 0.95, 1], 4, 0.6, 1), []);
  const bGlow = useMemo(() => coronaUniforms([0.7, 0.8, 1], [1, 1, 1], 7, 0.3, 0.5), []);
  const orbit = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    surface.uTime.value = t; surface.uGlow.value = live.current.glow;
    corona.uTime.value = t; bGlow.uTime.value = t;
    corona.uIntensity.value = (0.95 + Math.sin(t * 2.3) * 0.05 + Math.sin(t * 5.1) * 0.04) * live.current.glow;
    bGlow.uIntensity.value = live.current.glow;
    if (orbit.current) orbit.current.rotation.y += Math.min(delta, 0.05) * 0.32;
  });
  return (
    <>
      <mesh>
        <sphereGeometry args={[SIR_R, 80, 56]} />
        <shaderMaterial uniforms={surface} vertexShader={SPHERE_VERT} fragmentShader={STAR_FRAG} />
      </mesh>
      <Glow size={SIR_R * 4 * 2} uniforms={corona} />
      <group rotation={[0.55, 0, 0.2]}>
        <group ref={orbit}>
          <group position={[2.05, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.11, 24, 16]} />
              <meshBasicMaterial color="#f4f8ff" />
            </mesh>
            <Glow size={0.11 * 7 * 2} uniforms={bGlow} />
          </group>
        </group>
      </group>
    </>
  );
}

/* ---------------- Crab pulsar ---------------- */

const PUL_R = 0.32;
const BEAM_H = 3.3;
function Pulsar({ live }: { live: MutableRefObject<Live> }) {
  const surface = useMemo(() => starUniforms([1, 1, 1], [0.78, 0.88, 1], [0.5, 0.62, 1], 5, 0), []);
  const glow = useMemo(() => coronaUniforms([0.45, 0.62, 1], [0.95, 0.97, 1], 6.5, 0.4, 0.35), []);
  const beam = useMemo(() => ({ uHeight: { value: BEAM_H }, uColor: { value: new THREE.Color(0.62, 0.8, 1) }, uGlow: { value: 1 } }), []);
  const nebula = useMemo(() => ({
    uTime: { value: 0 }, uA: { value: new THREE.Color(0.08, 0.42, 0.55) }, uB: { value: new THREE.Color(0.95, 0.42, 0.16) },
    uSeed: { value: 3.7 }, uAlpha: { value: 0.36 },
  }), []);
  const spinner = useRef<THREE.Group>(null);
  const magnet = useRef<THREE.Group>(null);
  const axis = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const wp = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime;
    surface.uTime.value = t; glow.uTime.value = t; nebula.uTime.value = t;
    if (spinner.current) spinner.current.rotation.y += Math.min(delta, 0.05) * 3.4;
    let pulse = 0;
    if (magnet.current) {
      magnet.current.getWorldQuaternion(q);
      magnet.current.getWorldPosition(wp);
      axis.set(0, 1, 0).applyQuaternion(q);
      toCam.copy(camera.position).sub(wp).normalize();
      pulse = Math.pow(Math.abs(axis.dot(toCam)), 10);
    }
    const g = live.current.glow;
    glow.uIntensity.value = (0.85 + pulse * 2.6) * g;
    surface.uGlow.value = (1 + pulse * 0.5) * g;
    beam.uGlow.value = g;
    nebula.uAlpha.value = 0.36 * g;
  });

  return (
    <>
      <Glow size={5.4} uniforms={nebula} frag={NEBULA_FRAG} />
      <group ref={spinner}>
        <mesh>
          <sphereGeometry args={[PUL_R, 48, 32]} />
          <shaderMaterial uniforms={surface} vertexShader={SPHERE_VERT} fragmentShader={STAR_FRAG} />
        </mesh>
        <group ref={magnet} rotation={[0, 0, 0.5]}>
          <mesh rotation={[Math.PI, 0, 0]} position={[0, BEAM_H / 2, 0]}>
            <coneGeometry args={[0.5, BEAM_H, 40, 1, true]} />
            <shaderMaterial uniforms={beam} vertexShader={BEAM_VERT} fragmentShader={BEAM_FRAG} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
          </mesh>
          <mesh position={[0, -BEAM_H / 2, 0]}>
            <coneGeometry args={[0.5, BEAM_H, 40, 1, true]} />
            <shaderMaterial uniforms={beam} vertexShader={BEAM_VERT} fragmentShader={BEAM_FRAG} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      </group>
      <Glow size={PUL_R * 6.5 * 2} uniforms={glow} />
    </>
  );
}

/* ---------------- TON 618 ---------------- */

const BH_R = 0.78;
function BlackHole({ live }: { live: MutableRefObject<Live> }) {
  const disk = useRef<THREE.Mesh>(null);
  const du = useMemo(() => ({ uTime: { value: 0 }, uInner: { value: 1.08 }, uOuter: { value: 3.7 }, uGlow: { value: 1 } }), []);
  const lu = useMemo(() => ({ uTime: { value: 0 }, uUp: { value: new THREE.Vector2(0, 1) }, uRatio: { value: 3.1 }, uGlow: { value: 1 } }), []);
  const n = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    du.uTime.value = t; lu.uTime.value = t;
    du.uGlow.value = live.current.glow; lu.uGlow.value = live.current.glow;
    if (disk.current) {
      disk.current.getWorldQuaternion(q);
      n.set(0, 0, 1).applyQuaternion(q).transformDirection(camera.matrixWorldInverse);
      if (n.z < 0) n.negate();
      const len = Math.hypot(n.x, n.y);
      if (len > 0.04) lu.uUp.value.set(n.x / len, n.y / len);
    }
  });
  return (
    <>
      <mesh renderOrder={0}>
        <sphereGeometry args={[BH_R, 64, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh ref={disk} rotation={[-Math.PI / 2 + 0.24, 0, 0.12]} renderOrder={1}>
        <ringGeometry args={[1.08, 3.7, 256, 12]} />
        <shaderMaterial uniforms={du} vertexShader={DISK_VERT} fragmentShader={DISK_FRAG} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <Glow size={BH_R * 3.1 * 2} uniforms={lu} frag={LENS_FRAG} />
    </>
  );
}

/* ---------------- deep sky ---------------- */

function Starfield({ live }: { live: MutableRefObject<Live> }) {
  const gl = useThree((s) => s.gl);
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const small = typeof window !== "undefined" && window.innerWidth < 700;
    const n = small ? 2200 : 3600;
    const pos = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const phase = new Float32Array(n);
    const col = new Float32Array(n * 3);
    const tints: [number, number, number][] = [[1, 1, 1], [0.78, 0.86, 1], [1, 0.9, 0.78], [0.9, 0.85, 1]];
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const r = i < n * 0.15 ? 45 + Math.random() * 60 : 140 + Math.random() * 220;
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(th) * s * r, u * r * 0.7, Math.sin(th) * s * r], i * 3);
      size[i] = Math.random() < 0.04 ? 2.4 + Math.random() * 1.6 : 0.6 + Math.random() * 1.2;
      phase[i] = Math.random();
      const c = tints[Math.floor(Math.random() * tints.length)] ?? [1, 1, 1];
      col.set(c, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const u = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uBright: { value: 1 } }), []);
  useFrame(({ clock }, delta) => {
    u.uTime.value = clock.elapsedTime;
    u.uPixel.value = gl.getPixelRatio();
    u.uBright.value = 0.85 + (live.current.glow - 1) * 0.8;
    if (group.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.004;
  });
  return (
    <group ref={group}>
      <points geometry={geo} frustumCulled={false}>
        <shaderMaterial uniforms={u} vertexShader={STARS_VERT} fragmentShader={STARS_FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

const NEBULAE: { pos: [number, number, number]; size: number; a: [number, number, number]; b: [number, number, number]; seed: number; alpha: number }[] = [
  { pos: [-70, 24, -160], size: 150, a: [0.22, 0.1, 0.42], b: [0.05, 0.2, 0.42], seed: 1.3, alpha: 0.32 },
  { pos: [90, -30, -190], size: 170, a: [0.06, 0.24, 0.36], b: [0.3, 0.1, 0.36], seed: 4.1, alpha: 0.26 },
  { pos: [10, 60, -230], size: 190, a: [0.32, 0.1, 0.26], b: [0.1, 0.12, 0.38], seed: 7.7, alpha: 0.2 },
  { pos: [-120, -50, -120], size: 130, a: [0.08, 0.16, 0.4], b: [0.25, 0.08, 0.3], seed: 2.9, alpha: 0.22 },
];

function Nebulae({ live }: { live: MutableRefObject<Live> }) {
  const us = useMemo(() => NEBULAE.map((n) => ({
    uTime: { value: 0 }, uA: { value: new THREE.Color(...n.a) }, uB: { value: new THREE.Color(...n.b) }, uSeed: { value: n.seed }, uAlpha: { value: n.alpha },
  })), []);
  useFrame(({ clock }) => {
    us.forEach((u, i) => { u.uTime.value = clock.elapsedTime; u.uAlpha.value = (NEBULAE[i]?.alpha ?? 0.2) * (0.9 + (live.current.glow - 1) * 0.6); });
  });
  return (
    <>
      {NEBULAE.map((n, i) => (
        <group key={i} position={n.pos}>
          <Glow size={n.size} uniforms={us[i] as Record<string, THREE.IUniform>} frag={NEBULA_FRAG} />
        </group>
      ))}
    </>
  );
}
