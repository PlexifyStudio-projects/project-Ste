import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

function GoldenDNA() {
  const pointsRef = useRef();
  const mouseNDC = useRef(new THREE.Vector2(0, 0));
  const mouse3D = useRef(new THREE.Vector3(0, 0, 0));
  const raycaster = useRef(new THREE.Raycaster());
  const { camera } = useThree();

  const { positions, colors, sizes, basePositions, baseColors, count } = useMemo(() => {
    const H = 28, R = 2.0, TWISTS = 10;
    const allBase = [], allCol = [], allSize = [];

    function add(x, y, z, r, g, b, s) {
      allBase.push(x, y, z); allCol.push(r, g, b); allSize.push(s);
    }

    // ── Dense strands: 10 layers × 800 = 16K per strand = 32K total
    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      for (let layer = 0; layer < 10; layer++) {
        const spread = layer * 0.035;
        const core = layer < 4;
        const ppl = core ? 800 : 500;
        for (let i = 0; i < ppl; i++) {
          const prog = i / ppl;
          const t = prog * H - H / 2;
          const angle = prog * Math.PI * 2 * TWISTS + phase;
          const fA = (layer / 10) * Math.PI * 2;
          const fx = Math.cos(fA) * spread, fz = Math.sin(fA) * spread;
          const j = core ? 0.012 : 0.025;
          const x = Math.sin(angle) * (R + fx) + (Math.random() - 0.5) * j;
          const y = t + (Math.random() - 0.5) * j * 2;
          const z = Math.cos(angle) * (R + fz) + (Math.random() - 0.5) * j;
          const depth = (Math.cos(angle) + 1) / 2;
          const w = 0.65 + depth * 0.35;
          add(x, y, z,
            (0.95 + Math.random() * 0.05) * w,
            (0.5 + depth * 0.15 + Math.random() * 0.1) * w,
            (0.04 + Math.random() * 0.06) * w,
            core ? 0.06 + Math.random() * 0.04 + depth * 0.025 : 0.022 + Math.random() * 0.02
          );
        }
      }
    }

    // ── Rungs: 150 × 50 = 7.5K
    for (let r = 0; r < 150; r++) {
      const prog = r / 150;
      const t = prog * H - H / 2;
      const angle = prog * Math.PI * 2 * TWISTS;
      const x1 = Math.sin(angle) * R, z1 = Math.cos(angle) * R;
      const x2 = Math.sin(angle + Math.PI) * R, z2 = Math.cos(angle + Math.PI) * R;
      for (let p = 0; p < 50; p++) {
        const l = p / 50;
        const atCenter = Math.abs(l - 0.5) < 0.12;
        add(
          x1 + (x2 - x1) * l + (Math.random() - 0.5) * 0.02,
          t + (Math.random() - 0.5) * 0.025,
          z1 + (z2 - z1) * l + (Math.random() - 0.5) * 0.02,
          atCenter ? 0.2 : 0.85, atCenter ? 0.65 : 0.48, atCenter ? 0.35 : 0.06,
          0.02 + Math.random() * 0.015
        );
      }
    }

    // ── Bright glow: 800 along strands
    for (let strand = 0; strand < 2; strand++) {
      for (let i = 0; i < 400; i++) {
        const prog = i / 400;
        const t = prog * H - H / 2;
        const angle = prog * Math.PI * 2 * TWISTS + strand * Math.PI;
        add(
          Math.sin(angle) * R + (Math.random() - 0.5) * 0.1,
          t + (Math.random() - 0.5) * 0.06,
          Math.cos(angle) * R + (Math.random() - 0.5) * 0.1,
          1.0, 0.78 + Math.random() * 0.2, 0.25 + Math.random() * 0.2,
          0.1 + Math.random() * 0.08
        );
      }
    }

    // ── Ambient: 1500
    for (let i = 0; i < 1500; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r2 = R + 0.5 + Math.random() * 6;
      const isAlt = Math.random() > 0.7;
      add(
        Math.sin(theta) * r2,
        (Math.random() - 0.5) * H * 1.4,
        Math.cos(theta) * r2,
        isAlt ? 0.1 : 0.78, isAlt ? 0.6 : 0.42, isAlt ? 0.4 : 0.06,
        0.015 + Math.random() * 0.025
      );
    }

    const n = allBase.length / 3;
    return {
      positions: new Float32Array(allBase),
      colors: new Float32Array(allCol),
      sizes: new Float32Array(allSize),
      basePositions: new Float32Array(allBase),
      baseColors: new Float32Array(allCol),
      count: n,
    };
  }, []);

  const offsets = useMemo(() => new Float32Array(count * 3), [count]);

  // Spark system — particles that fly off on collision
  const MAX_SPARKS = 200;
  const sparks = useRef({
    pos: new Float32Array(MAX_SPARKS * 3),
    vel: new Float32Array(MAX_SPARKS * 3),
    life: new Float32Array(MAX_SPARKS),
    idx: 0,
  });
  const sparkPointsRef = useRef();

  const sparkMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) } },
    vertexShader: `
      attribute float life;
      varying float vLife;
      uniform float uPixelRatio;
      void main() {
        vLife = life;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = mix(0.0, 12.0, life) * uPixelRatio / max(-mv.z, 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5 || vLife <= 0.0) discard;
        float a = smoothstep(0.5, 0.0, d) * vLife;
        // Hot white → orange → red as life decreases
        vec3 c = mix(vec3(1.0, 0.3, 0.1), vec3(1.0, 1.0, 0.9), vLife);
        gl_FragColor = vec4(c, a);
      }
    `,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);

  const sparkPositions = useMemo(() => new Float32Array(MAX_SPARKS * 3), []);
  const sparkLifes = useMemo(() => new Float32Array(MAX_SPARKS), []);

  useEffect(() => {
    const handler = (e) => {
      mouseNDC.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNDC.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  const shaderMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uMouse: { value: new THREE.Vector3(0, 0, 0) },
    },
    vertexShader: `
      attribute float size;
      attribute vec3 color;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uMouse;

      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float depth = -mv.z;
        vAlpha = smoothstep(26.0, 2.0, depth);

        // Mouse proximity glow — particles near mouse get brighter + shift color
        vec3 worldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        float mouseDist = length(worldPos - uMouse);
        float mouseGlow = smoothstep(3.5, 0.0, mouseDist);
        vAlpha = min(vAlpha + mouseGlow * 0.5, 1.0);
        // Color shift near mouse: gold → white-hot → cyan at edges
        float hue = mouseGlow * 0.8;
        vec3 hotColor = mix(vec3(1.0, 0.95, 0.85), vec3(0.6, 0.95, 1.0), smoothstep(0.3, 0.8, mouseGlow));
        vColor = mix(vColor, hotColor, hue);

        // Sparkle + collision flash (particles being pushed emit light)
        float sparkle = pow(sin(uTime * 3.0 + position.x * 40.0 + position.y * 25.0), 32.0) * 0.4;
        // Collision glow: brightens when particles are displaced (pushed together)
        float displacement = length(position - vec3(position.x, position.y, position.z));
        float collisionFlash = mouseGlow * mouseGlow * 1.5; // strong flash near mouse
        vAlpha = min(vAlpha + sparkle + collisionFlash, 1.0);

        float pulse = sin(uTime * 1.5 + position.y * 2.0) * 0.12 + 0.88;
        gl_PointSize = size * 400.0 * uPixelRatio * pulse / max(depth, 1.0);
        // Enlarge near mouse
        gl_PointSize *= (1.0 + mouseGlow * 0.8);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float dist = length(gl_PointCoord - vec2(0.5));
        if (dist > 0.5) discard;
        float alpha = smoothstep(0.5, 0.01, dist) * vAlpha;
        float core = exp(-dist * 12.0);
        vec3 c = vColor + vec3(1.0, 0.95, 0.85) * core * 0.6;
        gl_FragColor = vec4(c, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const geo = pointsRef.current.geometry;
    const pos = geo.attributes.position.array;
    const col = geo.attributes.color.array;
    const base = basePositions;
    const baseCol = baseColors;

    // Slow rotation
    pointsRef.current.rotation.y = time * 0.04;

    // Mouse 3D position
    raycaster.current.setFromCamera(mouseNDC.current, camera);
    const dir = raycaster.current.ray.direction;
    const orig = raycaster.current.ray.origin;
    const tRay = -orig.z / (dir.z || 0.001);
    mouse3D.current.set(orig.x + dir.x * tRay, orig.y + dir.y * tRay, 0);
    shaderMat.uniforms.uMouse.value.copy(mouse3D.current);

    // Local mouse in helix space
    const parentMat = pointsRef.current.parent.matrixWorld;
    const invMat = new THREE.Matrix4().copy(parentMat).invert();
    const localMouse = new THREE.Vector3().copy(mouse3D.current).applyMatrix4(invMat);

    const repR = 2.5;
    const repF = 1.4;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = base[i3], by = base[i3 + 1], bz = base[i3 + 2];
      const wave = Math.sin(by * 0.4 + time * 0.8) * 0.02;
      let px = bx + wave;
      let py = by;
      let pz = bz + wave * 0.3;

      // Mouse repulsion — stronger, wider
      const dx = px - localMouse.x;
      const dy = py - localMouse.y;
      const dz = pz - localMouse.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < repR && dist > 0.01) {
        const f = Math.pow(1 - dist / repR, 1.5) * repF;
        offsets[i3] += (dx / dist * f - offsets[i3]) * 0.08;
        offsets[i3 + 1] += (dy / dist * f - offsets[i3 + 1]) * 0.08;
        offsets[i3 + 2] += (dz / dist * f - offsets[i3 + 2]) * 0.08;
      } else {
        offsets[i3] *= 0.92;
        offsets[i3 + 1] *= 0.92;
        offsets[i3 + 2] *= 0.92;
      }

      // Color shift: displaced particles glow cyan/white
      const speed = Math.abs(offsets[i3]) + Math.abs(offsets[i3 + 1]) + Math.abs(offsets[i3 + 2]);
      const colorShift = Math.min(1, speed * 3);
      col[i3] = baseCol[i3] + (1.0 - baseCol[i3]) * colorShift * 0.7;
      col[i3 + 1] = baseCol[i3 + 1] + (0.95 - baseCol[i3 + 1]) * colorShift * 0.5;
      col[i3 + 2] = baseCol[i3 + 2] + (0.9 - baseCol[i3 + 2]) * colorShift * 0.8;

      pos[i3] = px + offsets[i3];
      pos[i3 + 1] = py + offsets[i3 + 1];
      pos[i3 + 2] = pz + offsets[i3 + 2];
    }

    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    shaderMat.uniforms.uTime.value = time;

    // ── Spark collision particles ──
    const sp = sparks.current;
    const dt = 0.016;

    // Emit sparks from highly displaced particles
    for (let i = 0; i < count; i += 40) {
      const i3 = i * 3;
      const speed = Math.abs(offsets[i3]) + Math.abs(offsets[i3+1]) + Math.abs(offsets[i3+2]);
      if (speed > 0.15) {
        const si = sp.idx % MAX_SPARKS;
        const si3 = si * 3;
        sp.pos[si3] = pos[i3]; sp.pos[si3+1] = pos[i3+1]; sp.pos[si3+2] = pos[i3+2];
        sp.vel[si3] = offsets[i3] * 8 + (Math.random()-0.5)*2;
        sp.vel[si3+1] = offsets[i3+1] * 8 + (Math.random()-0.5)*2;
        sp.vel[si3+2] = offsets[i3+2] * 8 + (Math.random()-0.5)*2;
        sp.life[si] = 0.8 + Math.random() * 0.2;
        sp.idx++;
      }
    }

    // Update sparks
    for (let i = 0; i < MAX_SPARKS; i++) {
      if (sp.life[i] <= 0) continue;
      const i3 = i * 3;
      sp.life[i] -= dt * 1.5;
      sp.vel[i3] *= 0.97; sp.vel[i3+1] *= 0.97; sp.vel[i3+2] *= 0.97;
      sp.pos[i3] += sp.vel[i3] * dt;
      sp.pos[i3+1] += sp.vel[i3+1] * dt;
      sp.pos[i3+2] += sp.vel[i3+2] * dt;
      sparkPositions[i3] = sp.pos[i3];
      sparkPositions[i3+1] = sp.pos[i3+1];
      sparkPositions[i3+2] = sp.pos[i3+2];
      sparkLifes[i] = Math.max(0, sp.life[i]);
    }

    // Spark updates removed — collision atoms handle their own sparks
  });

  return (
    // Diagonal: extends far past viewport edges (top-left ↘ bottom-right)
    <group position={[-3, 1, -1]} rotation={[0.08, -0.15, 0.72]}>
      <points ref={pointsRef} material={shaderMat}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={count} array={sizes} itemSize={1} />
        </bufferGeometry>
      </points>
      <pointLight position={[0, 5, 3]} color="#F59E0B" intensity={5} distance={14} decay={2} />
      <pointLight position={[0, -5, -2]} color="#D97706" intensity={4} distance={12} decay={2} />
      <pointLight position={[3, 0, 4]} color="#FBBF24" intensity={3} distance={10} decay={2} />
      <pointLight position={[-2, -6, 1]} color="#10B981" intensity={1.5} distance={8} decay={2} />
    </group>
  );
}

/* ═══ Particle Accelerator Collision ═══ */
function CollisionAtoms() {
  const groupRef = useRef();
  const atom1Ref = useRef();
  const atom2Ref = useRef();
  const burstRef = useRef();
  const trail1Ref = useRef();
  const trail2Ref = useRef();

  const BURST_N = 120;
  const TRAIL_N = 60;
  const burstVel = useRef(new Float32Array(BURST_N * 3));
  const burstLife = useRef(new Float32Array(BURST_N));
  const burstPos = useMemo(() => new Float32Array(BURST_N * 3), []);
  const burstLifeAttr = useMemo(() => new Float32Array(BURST_N), []);

  const trail1Pos = useMemo(() => new Float32Array(TRAIL_N * 3), []);
  const trail1Life = useMemo(() => new Float32Array(TRAIL_N), []);
  const trail2Pos = useMemo(() => new Float32Array(TRAIL_N * 3), []);
  const trail2Life = useMemo(() => new Float32Array(TRAIL_N), []);
  const trailIdx = useRef({ a: 0, b: 0 });

  const atomMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uPR: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: `
      attribute float life;
      varying float vL;
      uniform float uPR;
      void main(){
        vL = life;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = mix(0.0, 8.0, life) * uPR / max(-mv.z,1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vL;
      void main(){
        float d = length(gl_PointCoord-vec2(0.5));
        if(d>0.5||vL<=0.0) discard;
        float a = smoothstep(0.5,0.0,d)*vL;
        vec3 c = mix(vec3(1.0,0.4,0.1), vec3(1.0,1.0,0.95), vL*vL);
        gl_FragColor = vec4(c, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);

  const burstMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uPR: { value: Math.min(devicePixelRatio, 2) } },
    vertexShader: `
      attribute float life;
      varying float vL;
      uniform float uPR;
      void main(){
        vL = life;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = mix(0.0, 18.0, life) * uPR / max(-mv.z,1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vL;
      void main(){
        float d = length(gl_PointCoord-vec2(0.5));
        if(d>0.5||vL<=0.0) discard;
        float a = smoothstep(0.5,0.0,d)*vL;
        vec3 c = mix(vec3(1.0,0.2,0.05), vec3(1.0,1.0,0.9), vL);
        gl_FragColor = vec4(c, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!atom1Ref.current || !atom2Ref.current) return;

    // Atoms orbit INSIDE the DNA helix, following the strands
    // DNA helix params: H=28, R=2.0, TWISTS=10, group pos=[-5,3,-6], rot=[0.06,-0.1,0.68]
    const H = 28, R = 2.0, TW = 10;
    const speed = 0.6;
    // Atom 1 travels along strand 1, atom 2 along strand 2 (opposite phase)
    const prog1 = ((t * speed) % 1 + 1) % 1; // 0→1 looping
    const prog2 = ((t * speed + 0.5) % 1 + 1) % 1; // offset by half
    const y1 = prog1 * H - H / 2;
    const angle1 = prog1 * Math.PI * 2 * TW;
    const a1x = Math.sin(angle1) * R * 0.6; // inside, not on surface
    const a1y = y1;
    const a1z = Math.cos(angle1) * R * 0.6;
    const y2 = prog2 * H - H / 2;
    const angle2 = prog2 * Math.PI * 2 * TW + Math.PI;
    const a2x = Math.sin(angle2) * R * 0.6;
    const a2y = y2;
    const a2z = Math.cos(angle2) * R * 0.6;

    atom1Ref.current.position.set(a1x, a1y, a1z);
    atom2Ref.current.position.set(a2x, a2y, a2z);

    // Distance between atoms
    const dx = a1x - a2x, dy = a1y - a2y, dz = a1z - a2z;
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

    // Atom glow scales up as they approach
    const proximity = Math.max(0, 1 - dist / (orbitR * 2));
    const scale1 = 0.08 + proximity * 0.12;
    const scale2 = 0.06 + proximity * 0.1;
    atom1Ref.current.scale.setScalar(scale1);
    atom2Ref.current.scale.setScalar(scale2);

    // Trail particles
    const ti = trailIdx.current;
    const ai = ti.a % TRAIL_N, bi = ti.b % TRAIL_N;
    trail1Pos[ai*3] = a1x; trail1Pos[ai*3+1] = a1y; trail1Pos[ai*3+2] = a1z;
    trail1Life[ai] = 1;
    trail2Pos[bi*3] = a2x; trail2Pos[bi*3+1] = a2y; trail2Pos[bi*3+2] = a2z;
    trail2Life[bi] = 1;
    ti.a++; ti.b++;
    for (let i = 0; i < TRAIL_N; i++) {
      trail1Life[i] = Math.max(0, trail1Life[i] - 0.025);
      trail2Life[i] = Math.max(0, trail2Life[i] - 0.025);
    }

    if (trail1Ref.current) {
      trail1Ref.current.geometry.attributes.position.needsUpdate = true;
      trail1Ref.current.geometry.attributes.life.needsUpdate = true;
    }
    if (trail2Ref.current) {
      trail2Ref.current.geometry.attributes.position.needsUpdate = true;
      trail2Ref.current.geometry.attributes.life.needsUpdate = true;
    }

    // COLLISION — when atoms cross paths inside the helix
    if (dist < 1.2) {
      const bv = burstVel.current;
      const bl = burstLife.current;
      const midX = (a1x+a2x)/2, midY = (a1y+a2y)/2, midZ = (a1z+a2z)/2;
      for (let i = 0; i < BURST_N; i++) {
        if (bl[i] > 0.1) continue; // don't overwrite active
        const i3 = i * 3;
        burstPos[i3] = midX; burstPos[i3+1] = midY; burstPos[i3+2] = midZ;
        const sp = 2 + Math.random() * 4;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.random() * Math.PI;
        bv[i3] = Math.sin(ph) * Math.cos(th) * sp;
        bv[i3+1] = Math.sin(ph) * Math.sin(th) * sp;
        bv[i3+2] = Math.cos(ph) * sp;
        bl[i] = 0.7 + Math.random() * 0.3;
      }
    }

    // Update burst particles
    const bv = burstVel.current;
    const bl = burstLife.current;
    for (let i = 0; i < BURST_N; i++) {
      if (bl[i] <= 0) continue;
      const i3 = i * 3;
      bl[i] -= 0.018;
      bv[i3] *= 0.96; bv[i3+1] *= 0.96; bv[i3+2] *= 0.96;
      burstPos[i3] += bv[i3] * 0.016;
      burstPos[i3+1] += bv[i3+1] * 0.016;
      burstPos[i3+2] += bv[i3+2] * 0.016;
      burstLifeAttr[i] = Math.max(0, bl[i]);
    }
    if (burstRef.current) {
      burstRef.current.geometry.attributes.position.needsUpdate = true;
      burstRef.current.geometry.attributes.life.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Atom 1 — bright golden sphere */}
      <mesh ref={atom1Ref}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#FFB020" transparent opacity={0.9} />
      </mesh>
      {/* Atom 2 — amber sphere */}
      <mesh ref={atom2Ref}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color="#FF8C00" transparent opacity={0.85} />
      </mesh>
      {/* Trail 1 */}
      <points ref={trail1Ref} material={atomMat}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={TRAIL_N} array={trail1Pos} itemSize={3} />
          <bufferAttribute attach="attributes-life" count={TRAIL_N} array={trail1Life} itemSize={1} />
        </bufferGeometry>
      </points>
      {/* Trail 2 */}
      <points ref={trail2Ref} material={atomMat}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={TRAIL_N} array={trail2Pos} itemSize={3} />
          <bufferAttribute attach="attributes-life" count={TRAIL_N} array={trail2Life} itemSize={1} />
        </bufferGeometry>
      </points>
      {/* Burst */}
      <points ref={burstRef} material={burstMat}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={BURST_N} array={burstPos} itemSize={3} />
          <bufferAttribute attach="attributes-life" count={BURST_N} array={burstLifeAttr} itemSize={1} />
        </bufferGeometry>
      </points>
    </group>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={['#0a0a08']} />
      <fog attach="fog" args={['#0a0a08', 5, 24]} />
      <ambientLight intensity={0.02} />
      <GoldenDNA />
      <EffectComposer>
        <Bloom intensity={3.5} luminanceThreshold={0.02} luminanceSmoothing={0.9} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export default function DNABackground() {
  return (
    <div className="lab__eq-three">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
