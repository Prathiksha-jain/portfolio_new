import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Html, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { pointer, scrollState } from "../lib/scroll.js";

/* ---------------------------------------------------------------
 * Per-section scene settings. Index matches the order of the
 * [data-scene] sections: hero, about, skills, projects, experience,
 * contact. Values are blended continuously as you scroll.
 * ------------------------------------------------------------- */
// About (1) sits behind the photo card on the left, away from the text.
const SECTION_X = [1.9, -3.2, 0, 0, -3.4, 0];
// Particles stay bright in the hero, then dim behind text-heavy sections.
const SECTION_OPACITY = [0.95, 0.32, 0.42, 0.55, 0.4, 0.45];
const CAM_Z = [8, 9, 10.5, 9.5, 9, 8.5];
const PALETTE = [
  ["#8b7bff", "#4de1ff"],
  ["#c084fc", "#ff8fb1"],
  ["#4de1ff", "#7cffc4"],
  ["#ff8fb1", "#8b7bff"],
  ["#7cffc4", "#4de1ff"],
  ["#8b7bff", "#ff8fb1"],
];
const SHAPES = 6;

const isMobile = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 820px)").matches;

function blend(arr, t) {
  const i = Math.max(0, Math.min(arr.length - 1, Math.floor(t)));
  const j = Math.min(arr.length - 1, i + 1);
  const f = Math.min(1, Math.max(0, t - i));
  return arr[i] + (arr[j] - arr[i]) * f;
}

/* ---------------------- Shape generators ---------------------- */
function buildShapes(count) {
  const shapes = Array.from({ length: SHAPES }, () => new Float32Array(count * 3));
  const rand = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // Neural network layout: layers of nodes left → right
  const LAYERS = [4, 6, 7, 6, 3];
  const nodes = LAYERS.map((n, l) =>
    Array.from({ length: n }, (_, j) => [
      (l / (LAYERS.length - 1) - 0.5) * 11,
      (j / (n - 1 || 1) - 0.5) * Math.min(6.4, n * 1.05),
      0,
    ])
  );

  // Embedding space: semantic clusters floating in 3D
  const clusters = Array.from({ length: 9 }, () => [
    (Math.random() - 0.5) * 7,
    (Math.random() - 0.5) * 5,
    (Math.random() - 0.5) * 4 - 2,
    0.45 + Math.random() * 0.5,
  ]);

  for (let i = 0; i < count; i++) {
    const r = Math.random();
    rand[i] = r;
    const k = i * 3;
    const t = i / count;

    // 0 — Hero: luminous shell around the core with a dusty halo
    {
      const y = 1 - t * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      const R = r < 0.7 ? 2.4 + Math.random() * 0.25 : 3 + Math.random() * 3.5;
      shapes[0].set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], k);
    }

    // 1 — About: embedding space — dense semantic clusters + sparse noise
    {
      if (r < 0.7) {
        const c = clusters[i % clusters.length];
        shapes[1].set([c[0] + gauss() * c[3], c[1] + gauss() * c[3], c[2] + gauss() * c[3]], k);
      } else {
        shapes[1].set([(Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5], k);
      }
    }

    // 2 — Skills: a neural network — glowing nodes joined by weighted edges
    {
      if (r < 0.4) {
        const layer = nodes[i % nodes.length];
        const n = layer[Math.floor(Math.random() * layer.length)];
        shapes[2].set([n[0] + gauss() * 0.16, n[1] + gauss() * 0.16, n[2] + gauss() * 0.16 - 3], k);
      } else {
        const l = Math.floor(Math.random() * (nodes.length - 1));
        const a = nodes[l][Math.floor(Math.random() * nodes[l].length)];
        const b = nodes[l + 1][Math.floor(Math.random() * nodes[l + 1].length)];
        const p = Math.random();
        shapes[2].set(
          [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, (Math.random() - 0.5) * 0.05 - 3],
          k
        );
      }
    }

    // 3 — Projects: a portal ring / torus
    {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 4.2;
      const tube = 0.35 + Math.pow(Math.random(), 3) * 1.2;
      shapes[3].set(
        [(R + tube * Math.cos(v)) * Math.cos(u), (R + tube * Math.cos(v)) * Math.sin(u), tube * Math.sin(v) - 2],
        k
      );
    }

    // 4 — Experience: double helix (the journey)
    {
      const strand = i % 2;
      const h = t * 14 - 7;
      const ang = h * 1.1 + strand * Math.PI;
      const jitter = 0.18;
      let x = Math.cos(ang) * 1.6;
      let z = Math.sin(ang) * 1.6;
      if (r > 0.85) {
        // rungs between strands
        const p = Math.random();
        x = Math.cos(ang) * 1.6 * (1 - 2 * p);
        z = Math.sin(ang) * 1.6 * (1 - 2 * p);
      }
      shapes[4].set(
        [x + (Math.random() - 0.5) * jitter, h, z + (Math.random() - 0.5) * jitter],
        k
      );
    }

    // 5 — Contact: big calm sphere enclosing the page
    {
      const y = 1 - t * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      const R = 4.4 + (Math.random() - 0.5) * 0.2;
      shapes[5].set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], k);
    }
  }
  return { shapes, rand };
}

/* -------------------------- Shaders --------------------------- */
const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uVelocity;
  uniform vec3 uMouse;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  attribute vec3 p1;
  attribute vec3 p2;
  attribute vec3 p3;
  attribute vec3 p4;
  attribute vec3 p5;
  attribute float aRand;

  varying vec3 vColor;
  varying float vAlpha;

  float w(float i) { return clamp(1.0 - abs(uMorph - i), 0.0, 1.0); }

  void main() {
    float w0 = w(0.0), w1 = w(1.0), w2 = w(2.0), w3 = w(3.0), w4 = w(4.0), w5 = w(5.0);
    vec3 pos = position * w0 + p1 * w1 + p2 * w2 + p3 * w3 + p4 * w4 + p5 * w5;

    // Signals travelling along the neural network's edges
    pos.z += w2 * sin(pos.x * 0.9 - uTime * 1.6) * 0.25;

    // Gentle breathing for everything
    float ph = aRand * 6.2831;
    pos += vec3(sin(uTime * 0.6 + ph), cos(uTime * 0.5 + ph * 1.3), sin(uTime * 0.4 + ph * 0.7)) * 0.05;

    // Scatter mid-transition and with scroll speed
    float m = abs(fract(uMorph) - 0.5) * 2.0;
    vec3 dir = normalize(vec3(sin(aRand * 91.7), cos(aRand * 47.3), sin(aRand * 13.1 + 1.0)));
    pos += dir * ((1.0 - m) * 0.9 + uVelocity) * (0.4 + aRand);

    vec4 world = modelMatrix * vec4(pos, 1.0);

    // Push particles away from the cursor
    vec3 d = world.xyz - uMouse;
    float dist = length(d.xy);
    world.xyz += normalize(d + 0.0001) * smoothstep(1.6, 0.0, dist) * 0.8;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.35 + aRand) * (1.0 / -mv.z);

    vColor = mix(uColorA, uColorB, clamp(aRand * 0.8 + pos.y * 0.08 + 0.1, 0.0, 1.0));
    // Fade particles that drift close to the camera so they never smear over text
    vAlpha = (0.35 + 0.65 * fract(aRand * 7.31)) * smoothstep(2.5, 6.5, -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.6);
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`;

/* ------------------------ Morphing cloud ----------------------- */
function MorphParticles() {
  const mobile = isMobile();
  const count = mobile ? 5000 : 12000;
  const group = useRef();
  const mat = useRef();
  const { camera } = useThree();

  const geometry = useMemo(() => {
    const { shapes, rand } = buildShapes(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(shapes[0], 3));
    for (let s = 1; s < SHAPES; s++) {
      g.setAttribute(`p${s}`, new THREE.BufferAttribute(shapes[s], 3));
    }
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: mobile ? 50 : 60 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 0) },
      uColorA: { value: new THREE.Color(PALETTE[0][0]) },
      uColorB: { value: new THREE.Color(PALETTE[0][1]) },
      uOpacity: { value: mobile ? 0.75 : 0.95 },
    }),
    [mobile]
  );

  const tmpA = useMemo(() => new THREE.Color(), []);
  const tmpB = useMemo(() => new THREE.Color(), []);
  const mouse3 = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const u = mat.current.uniforms;
    const s = scrollState.section;
    u.uTime.value = state.clock.elapsedTime;
    u.uMorph.value = THREE.MathUtils.damp(u.uMorph.value, s, 3.2, dt);
    u.uOpacity.value = THREE.MathUtils.damp(
      u.uOpacity.value,
      // Dimmer on phones, where text sits right over the particles
      blend(SECTION_OPACITY, s) * (mobile ? (s < 0.5 ? 0.85 : 0.6) : 1),
      3,
      dt
    );
    u.uVelocity.value = THREE.MathUtils.damp(
      u.uVelocity.value,
      Math.min(Math.abs(scrollState.velocity) * 0.02, 0.6),
      4,
      dt
    );

    // Colours
    const i = Math.min(PALETTE.length - 1, Math.floor(s));
    const j = Math.min(PALETTE.length - 1, i + 1);
    const f = s - i;
    tmpA.set(PALETTE[i][0]).lerp(tmpB.set(PALETTE[j][0]), f);
    u.uColorA.value.lerp(tmpA, 0.08);
    tmpA.set(PALETTE[i][1]).lerp(tmpB.set(PALETTE[j][1]), f);
    u.uColorB.value.lerp(tmpA, 0.08);

    // Mouse in world space on the z=0 plane
    mouse3.set(pointer.x, pointer.y, 0.5).unproject(camera);
    mouse3.sub(camera.position).normalize();
    const dist = -camera.position.z / mouse3.z;
    u.uMouse.value.copy(camera.position).addScaledVector(mouse3, dist);

    // Group placement + rotation
    const g = group.current;
    const targetX = mobile ? 0 : blend(SECTION_X, s);
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 2.5, dt);
    // Spin with scroll; the neural net (2) and portal (3) face the camera.
    const portal = Math.max(0, 1 - Math.abs(s - 3));
    const net = Math.max(0, 1 - Math.abs(s - 2));
    const facing = Math.min(1, portal + net);
    const spin = s * 0.9 + state.clock.elapsedTime * 0.05;
    const sway = Math.sin(state.clock.elapsedTime * 0.3) * 0.25 * net;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, spin * (1 - facing) + sway, 1.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.15 * (1 - facing), 2, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, portal * state.clock.elapsedTime * 0.15, 2, dt);
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

/* ------------------------- AI Agent ---------------------------- *
 * A glowing agent "brain" that orchestrates tools: six tool nodes
 * orbit the core, each wired to it by a beam. Pulses run out along
 * a beam (a tool call), the node lights up, and a result pulse runs
 * back — like an agent planning, retrieving and reasoning.
 * ------------------------------------------------------------- */
const TOOLS = [
  { name: "plan()", color: "#8b7bff", r: 2.75, tilt: [0.5, 0, 0.2], speed: 0.32, off: 0.0 },
  { name: "retrieve()", color: "#4de1ff", r: 3.05, tilt: [-0.35, 0, -0.4], speed: 0.27, off: 0.17 },
  { name: "memory()", color: "#7cffc4", r: 2.9, tilt: [1.1, 0, 0.5], speed: 0.3, off: 0.33 },
  { name: "tools()", color: "#ff8fb1", r: 3.2, tilt: [-0.9, 0, 0.9], speed: 0.24, off: 0.5 },
  { name: "reason()", color: "#c084fc", r: 2.65, tilt: [0.2, 0, -1.0], speed: 0.35, off: 0.67 },
  { name: "evaluate()", color: "#ffd27c", r: 3.1, tilt: [-0.6, 0, -0.1], speed: 0.29, off: 0.83 },
];

function Core() {
  const mobile = isMobile();
  const root = useRef();
  const shell = useRef();
  const ringA = useRef();
  const ringB = useRef();
  const scan = useRef();
  const intro = useRef(0);
  const nodeRefs = useRef([]);
  const outRefs = useRef([]);
  const backRefs = useRef([]);
  const labelRefs = useRef([]);
  const lines = useRef();

  const orbits = useMemo(
    () =>
      TOOLS.map((t) => ({
        ...t,
        q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...t.tilt)),
        col: new THREE.Color(t.color),
      })),
    []
  );
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TOOLS.length * 6), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(TOOLS.length * 6), 3));
    return g;
  }, []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const pos = lineGeo.attributes.position.array;
    const colr = lineGeo.attributes.color.array;

    orbits.forEach((o, i) => {
      const a = t * o.speed * 0.9 + o.off * Math.PI * 2;
      tmp.set(Math.cos(a) * o.r, Math.sin(a * 1.7) * 0.35, Math.sin(a) * o.r).applyQuaternion(o.q);

      // Call cycle: out (0–.42) → node active (.42–.58) → result back (.58–1)
      const p = (t * 0.22 + o.off) % 1;
      const active = Math.max(0, 1 - Math.abs(p - 0.5) / 0.12);
      const node = nodeRefs.current[i];
      node.position.copy(tmp);
      node.scale.setScalar(1 + active * 0.9);
      node.rotation.x += dt * 1.2;
      node.rotation.y += dt * 0.8;

      const out = outRefs.current[i];
      out.visible = p < 0.42;
      out.position.copy(tmp).multiplyScalar(p / 0.42);
      const back = backRefs.current[i];
      back.visible = p > 0.58;
      back.position.copy(tmp).multiplyScalar(1 - (p - 0.58) / 0.42);

      pos.set([0, 0, 0, tmp.x, tmp.y, tmp.z], i * 6);
      const b = 0.25 + active * 0.75 + (p < 0.42 || p > 0.58 ? 0.15 : 0);
      colr.set([o.col.r * b * 0.6, o.col.g * b * 0.6, o.col.b * b * 0.6, o.col.r * b, o.col.g * b, o.col.b * b], i * 6);

      const label = labelRefs.current[i];
      if (label) label.classList.toggle("is-active", active > 0.2);
    });
    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.attributes.color.needsUpdate = true;

    // "Thinking" scan ring sweeping the core
    const sy = Math.sin(t * 1.4) * 1.05;
    scan.current.position.y = sy;
    scan.current.scale.setScalar(Math.sqrt(Math.max(0.05, 1 - (sy / 1.3) ** 2)));
  });

  useFrame((state, dt) => {
    const s = scrollState.section;
    intro.current = Math.min(1, intro.current + dt * 0.6);
    const ease = 1 - Math.pow(1 - intro.current, 3);
    const vis = Math.max(0, 1 - s * 1.2);
    const scale = (mobile ? 0.62 : 0.95) * ease * (0.2 + 0.8 * vis);
    const r = root.current;
    r.scale.setScalar(Math.max(scale, 0.0001));
    r.visible = vis > 0.01;
    const baseX = mobile ? 0 : 2.9;
    r.position.x = THREE.MathUtils.damp(r.position.x, baseX + s * 2, 3, dt);
    r.position.y = THREE.MathUtils.damp(r.position.y, (mobile ? 3.1 : 0) + s * 2.5, 3, dt);
    r.rotation.y = state.clock.elapsedTime * 0.12 + pointer.x * 0.4;
    r.rotation.x = -pointer.y * 0.3;
    labelRefs.current.forEach((el) => el && (el.style.opacity = String(vis)));

    shell.current.rotation.x += dt * 0.15;
    shell.current.rotation.z -= dt * 0.1;
    ringA.current.rotation.z += dt * 0.4;
    ringB.current.rotation.x += dt * 0.3;
  });

  return (
    <group ref={root}>
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.6}>
        {/* Beams from the agent to each tool */}
        <lineSegments ref={lines} geometry={lineGeo}>
          <lineBasicMaterial vertexColors transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </lineSegments>

        {orbits.map((o, i) => (
          <group key={o.name}>
            <group ref={(el) => (nodeRefs.current[i] = el)}>
              <mesh>
                <octahedronGeometry args={[0.15, 0]} />
                <meshBasicMaterial color={o.color} toneMapped={false} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.32, 16, 16]} />
                <meshBasicMaterial
                  color={o.color}
                  transparent
                  opacity={0.18}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              {!mobile && (
                <Html center distanceFactor={9} zIndexRange={[1, 0]} style={{ pointerEvents: "none" }}>
                  <div
                    className="agent-label"
                    style={{ "--c": o.color }}
                    ref={(el) => (labelRefs.current[i] = el)}
                  >
                    {o.name}
                  </div>
                </Html>
              )}
            </group>
            <mesh ref={(el) => (outRefs.current[i] = el)}>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh ref={(el) => (backRefs.current[i] = el)}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshBasicMaterial color={o.color} />
            </mesh>
          </group>
        ))}

        <mesh ref={scan} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.3, 0.015, 8, 96]} />
          <meshBasicMaterial color="#7cffc4" transparent opacity={0.9} />
        </mesh>

        <mesh>
          <icosahedronGeometry args={[1.25, 20]} />
          <MeshDistortMaterial
            color="#6d5dfc"
            emissive="#2a1b7a"
            emissiveIntensity={0.6}
            roughness={0.12}
            metalness={0.35}
            clearcoat={1}
            clearcoatRoughness={0.1}
            iridescence={1}
            iridescenceIOR={1.6}
            distort={0.38}
            speed={1.8}
          />
        </mesh>
        <mesh ref={shell} scale={1.75}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#9d8fff" wireframe transparent opacity={0.22} />
        </mesh>
        <mesh ref={ringA} rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.25, 0.012, 16, 160]} />
          <meshBasicMaterial color="#4de1ff" transparent opacity={0.8} />
        </mesh>
        <mesh ref={ringB} rotation={[0, Math.PI / 3, 0]}>
          <torusGeometry args={[2.55, 0.008, 16, 160]} />
          <meshBasicMaterial color="#ff8fb1" transparent opacity={0.6} />
        </mesh>
      </Float>
    </group>
  );
}

/* --------------------------- Camera ---------------------------- */
function CameraRig() {
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    const cam = state.camera;
    const s = scrollState.section;
    const z = blend(CAM_Z, s) + (isMobile() ? 2.5 : 0);
    cam.position.x = THREE.MathUtils.damp(cam.position.x, pointer.x * 0.6, 2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, pointer.y * 0.4, 2, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, z, 2, dt);
    cam.lookAt(look);
  });
  return null;
}

export default function World() {
  return (
    <div className="world" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 100 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 5, 5]} intensity={2.2} />
        <pointLight position={[-4, 2, 3]} intensity={30} color="#8b7bff" />
        <pointLight position={[4, -2, 2]} intensity={24} color="#4de1ff" />
        <pointLight position={[0, 4, -3]} intensity={16} color="#ff8fb1" />
        <CameraRig />
        <MorphParticles />
        <Core />
      </Canvas>
    </div>
  );
}
