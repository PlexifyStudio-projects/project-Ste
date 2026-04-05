import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

function DNAParticles() {
  const pointsRef = useRef();
  const mouseNDC = useRef(new THREE.Vector2(0, 0));
  const mouse3D = useRef(new THREE.Vector3(0, 0, 0));
  const raycaster = useRef(new THREE.Raycaster());

  const { camera } = useThree();

  const { positions, colors, sizes, basePositions, chaosPositions, count } = useMemo(() => {
    const helixHeight = 20;
    const radius = 1.6;
    const twists = 7;
    const allBase = [];
    const allChaos = [];
    const allCol = [];
    const allSize = [];

    function addParticle(x, y, z, r, g, b, size) {
      allBase.push(x, y, z);
      allChaos.push(x, y, z); // same position — birth is opacity/size based now
      allCol.push(r, g, b);
      allSize.push(size);
    }

    // ── STRANDS — 12 layers × 800 (same as the version that looked great)
    const strandLayers = 12;
    const particlesPerLayer = 800;

    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      for (let layer = 0; layer < strandLayers; layer++) {
        const layerSpread = layer * 0.04;
        const isCore = layer < 4;
        for (let i = 0; i < particlesPerLayer; i++) {
          const prog = i / particlesPerLayer;
          const t = prog * helixHeight - helixHeight / 2;
          const angle = prog * Math.PI * 2 * twists + phase;
          const fAngle = (layer / strandLayers) * Math.PI * 2;
          const fx = Math.cos(fAngle) * layerSpread;
          const fz = Math.sin(fAngle) * layerSpread;
          const j = isCore ? 0.015 : 0.025;

          const x = Math.sin(angle) * (radius + fx) + (Math.random() - 0.5) * j;
          const y = t + (Math.random() - 0.5) * j * 2;
          const z = Math.cos(angle) * (radius + fz) + (Math.random() - 0.5) * j;

          const depth01 = (Math.cos(angle) + 1) / 2;
          const w = 0.65 + depth01 * 0.35;
          addParticle(x, y, z,
            (0.92 + Math.random() * 0.08) * w,
            (0.48 + depth01 * 0.12 + Math.random() * 0.1) * w,
            (0.04 + Math.random() * 0.06) * w,
            isCore ? 0.06 + Math.random() * 0.04 + depth01 * 0.02 : 0.025 + Math.random() * 0.025
          );
        }
      }
    }

    // ── RUNGS — 120 × 50
    for (let r = 0; r < 120; r++) {
      const prog = r / 120;
      const t = prog * helixHeight - helixHeight / 2;
      const angle = prog * Math.PI * 2 * twists;
      const x1 = Math.sin(angle) * radius, z1 = Math.cos(angle) * radius;
      const x2 = Math.sin(angle + Math.PI) * radius, z2 = Math.cos(angle + Math.PI) * radius;

      for (let p = 0; p < 50; p++) {
        const lerp = p / 50;
        const atCenter = Math.abs(lerp - 0.5) < 0.12;
        addParticle(
          x1 + (x2 - x1) * lerp + (Math.random() - 0.5) * 0.025,
          t + (Math.random() - 0.5) * 0.03,
          z1 + (z2 - z1) * lerp + (Math.random() - 0.5) * 0.025,
          atCenter ? 0.15 : 0.82, atCenter ? 0.6 : 0.42, atCenter ? 0.28 : 0.06,
          0.022 + Math.random() * 0.018
        );
      }
    }

    // ── GLOW — 600 bright particles along strands
    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      for (let i = 0; i < 300; i++) {
        const prog = i / 300;
        const t = prog * helixHeight - helixHeight / 2;
        const angle = prog * Math.PI * 2 * twists + phase;
        addParticle(
          Math.sin(angle) * radius + (Math.random() - 0.5) * 0.12,
          t + (Math.random() - 0.5) * 0.08,
          Math.cos(angle) * radius + (Math.random() - 0.5) * 0.12,
          1.0, 0.75 + Math.random() * 0.2, 0.25 + Math.random() * 0.15,
          0.1 + Math.random() * 0.08
        );
      }
    }

    // ── AMBIENT — 1000 floating
    for (let i = 0; i < 1000; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r2 = radius + 0.8 + Math.random() * 5;
      const isGreen = Math.random() > 0.5;
      addParticle(
        Math.sin(theta) * r2,
        (Math.random() - 0.5) * helixHeight * 1.4,
        Math.cos(theta) * r2,
        isGreen ? 0.08 : 0.75, isGreen ? 0.55 : 0.4, isGreen ? 0.32 : 0.05,
        0.018 + Math.random() * 0.025
      );
    }

    const totalCount = allBase.length / 3;
    return {
      positions: new Float32Array(allChaos), // start chaotic
      colors: new Float32Array(allCol),
      sizes: new Float32Array(allSize),
      basePositions: new Float32Array(allBase),
      chaosPositions: new Float32Array(allChaos),
      count: totalCount,
    };
  }, []);

  const offsets = useMemo(() => new Float32Array(count * 3), [count]);

  useEffect(() => {
    const handler = (e) => {
      mouseNDC.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseNDC.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBirth: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uBirth; // 0 to 1
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          float depth = -mvPos.z;

          // Base alpha from depth
          float depthAlpha = smoothstep(22.0, 2.0, depth);

          // Birth: reveal top-to-bottom based on Y position
          // position.y ranges from ~-10 to ~10
          // Map to 0..1: top=1, bottom=0
          float normalizedY = (position.y + 11.0) / 22.0;
          // Particle appears when uBirth passes its threshold
          float birthThreshold = 1.0 - normalizedY; // top appears first
          float particleBirth = smoothstep(birthThreshold - 0.15, birthThreshold + 0.05, uBirth);

          vAlpha = depthAlpha * particleBirth;

          // Sparkle
          float sparkle = pow(sin(uTime * 3.0 + position.x * 40.0 + position.y * 25.0), 32.0) * 0.4;
          vAlpha = min(vAlpha + sparkle * particleBirth, 1.0);

          float pulse = sin(uTime * 1.5 + position.y * 2.0) * 0.12 + 0.88;
          gl_PointSize = size * 380.0 * uPixelRatio * pulse * particleBirth / max(depth, 1.0);
          gl_PointSize = max(gl_PointSize, 0.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.02, dist) * vAlpha;
          float core = exp(-dist * 10.0);
          vec3 finalColor = vColor + vec3(1.0, 0.95, 0.8) * core * 0.5;
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const geo = pointsRef.current.geometry;
    const pos = geo.attributes.position.array;
    const base = basePositions;
    const chaos = chaosPositions;

    // Birth: 0→1 over 3 seconds (shader handles per-particle reveal)
    const birthRaw = Math.min(1, time / 3.0);
    const birth = 1 - Math.pow(1 - birthRaw, 2); // ease-out quad
    shaderMaterial.uniforms.uBirth.value = birth;

    // Only slow auto-rotation + subtle mouse influence (base angle set on group)
    pointsRef.current.rotation.y = time * 0.04 + mouseNDC.current.x * 0.06;
    pointsRef.current.rotation.x = mouseNDC.current.y * 0.02;

    // Mouse 3D
    raycaster.current.setFromCamera(mouseNDC.current, camera);
    const dir = raycaster.current.ray.direction;
    const orig = raycaster.current.ray.origin;
    const tRay = -orig.z / (dir.z || 0.001);
    mouse3D.current.set(orig.x + dir.x * tRay, orig.y + dir.y * tRay, 0);
    const gx = 2.2, gy = 0.5;
    const lmx = mouse3D.current.x - gx;
    const lmy = mouse3D.current.y - gy;
    const lmz = mouse3D.current.z;

    const repR = 1.3;
    const repF = 0.7;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;

      // Use base position directly (shape is always correct)
      const fx = base[i3];
      const fy = base[i3 + 1];
      const fz = base[i3 + 2];

      // Wave
      const wave = Math.sin(fy * 0.5 + time * 1.0) * 0.025;

      let px = fx + wave;
      let py = fy;
      let pz = fz + wave * 0.4;

      // Mouse repulsion
      const dx = px - lmx;
      const dy = py - lmy;
      const dz = pz - lmz;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < repR && dist > 0.01) {
        const f = (1 - dist / repR) * repF;
        offsets[i3] += (dx / dist * f - offsets[i3]) * 0.08;
        offsets[i3 + 1] += (dy / dist * f - offsets[i3 + 1]) * 0.08;
        offsets[i3 + 2] += (dz / dist * f - offsets[i3 + 2]) * 0.08;
      } else {
        offsets[i3] *= 0.93;
        offsets[i3 + 1] *= 0.93;
        offsets[i3 + 2] *= 0.93;
      }

      pos[i3] = px + offsets[i3];
      pos[i3 + 1] = py + offsets[i3 + 1];
      pos[i3 + 2] = pz + offsets[i3 + 2];
    }

    geo.attributes.position.needsUpdate = true;
    shaderMaterial.uniforms.uTime.value = time;
  });

  return (
    <group position={[2.2, 0.5, 0]} rotation={[0, 0, -0.45]}>
      <points ref={pointsRef} material={shaderMaterial}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
          <bufferAttribute attach="attributes-size" count={count} array={sizes} itemSize={1} />
        </bufferGeometry>
      </points>
      <pointLight position={[0, 3, 2]} color="#F59E0B" intensity={3.5} distance={10} decay={2} />
      <pointLight position={[0, -3, -1]} color="#D97706" intensity={2.5} distance={8} decay={2} />
      <pointLight position={[1.5, 0, 3]} color="#B45309" intensity={2} distance={7} decay={2} />
      <pointLight position={[-1, -4, 0]} color="#10B981" intensity={1} distance={6} decay={2} />
    </group>
  );
}

function Scene() {
  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 8, 24]} />
      <ambientLight intensity={0.02} />
      <DNAParticles />
      <EffectComposer>
        <Bloom intensity={2.8} luminanceThreshold={0.04} luminanceSmoothing={0.95} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export default function DNAHelix3D() {
  return (
    <div className="hero__three-container">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
