import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ATMOSPHERE_SHELL_FRAG,
  ATMOSPHERE_SHELL_VERT,
  PRISM_CORE_FRAG,
  PRISM_CORE_VERT,
} from './shaders.js';

export function HeroAstrolabe({ isMobile, reducedMotion, pinnedCount }) {
  const rootRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);
  const ring4Ref = useRef(null);
  const beadsRef = useRef(null);
  const coreWireRef = useRef(null);
  const { pointer } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Custom GLSL core material
  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PRISM_CORE_VERT,
        fragmentShader: PRISM_CORE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uBaseColor: { value: new THREE.Color('#0c291e') },
          uRimColor: { value: new THREE.Color('#38d99a') },
          uBrassColor: { value: new THREE.Color('#e2c17d') },
        },
        transparent: true,
      }),
    []
  );

  // Translucent Fresnel shell enclosing the core
  const shellMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMOSPHERE_SHELL_VERT,
        fragmentShader: ATMOSPHERE_SHELL_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color('#38a173') },
          uIntensity: { value: 0.72 },
          uPower: { value: 2.3 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d8b878',
        metalness: 0.92,
        roughness: 0.24,
        clearcoat: 0.45,
        clearcoatRoughness: 0.28,
        envMapIntensity: 1.5,
      }),
    []
  );

  const emeraldGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#1c4532',
        metalness: 0.18,
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        iridescence: 0.85,
        iridescenceIOR: 1.38,
        transparent: true,
        opacity: 0.72,
        envMapIntensity: 1.7,
      }),
    []
  );

  const beadGeom = useMemo(() => new THREE.OctahedronGeometry(0.068, 0), []);
  const beadMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        metalness: 0.65,
        roughness: 0.2,
        emissive: '#2ea877',
        emissiveIntensity: 0.45,
      }),
    []
  );

  const coreGeom = useMemo(() => new THREE.IcosahedronGeometry(1.18, 4), []);
  const shellGeom = useMemo(() => new THREE.IcosahedronGeometry(1.52, 3), []);
  const wireGeom = useMemo(() => new THREE.IcosahedronGeometry(1.36, 1), []);
  const ringGeom1 = useMemo(() => new THREE.TorusGeometry(2.35, 0.032, 16, 128), []);
  const ringGeom2 = useMemo(() => new THREE.TorusGeometry(2.85, 0.018, 12, 128), []);
  const ringGeom3 = useMemo(() => new THREE.TorusGeometry(3.38, 0.026, 16, 128), []);
  const ringGeom4 = useMemo(() => new THREE.TorusGeometry(1.92, 0.014, 10, 96), []);

  // 50 orbital beads representing the 50 job portals around the Astrolabe
  const beads = useMemo(() => {
    const cEmerald = new THREE.Color('#38d99a');
    const cBrass = new THREE.Color('#e5c57e');
    const cAlabaster = new THREE.Color('#f3efe6');
    return Array.from({ length: 50 }, (_, i) => {
      const plane = i % 3;
      const radius = plane === 0 ? 2.35 : plane === 1 ? 2.85 : 3.38;
      const angle = (i / 50) * Math.PI * 2 * 1.0 + plane * 0.42;
      const color = i < Math.max(pinnedCount, 0) ? cBrass : i % 4 === 0 ? cAlabaster : i % 2 === 0 ? cBrass : cEmerald;
      return { plane, radius, angle, speed: 0.16 + plane * 0.05, baseColor: color };
    });
  }, [pinnedCount]);

  useEffect(() => {
    const mesh = beadsRef.current;
    if (!mesh) return;
    beads.forEach((b, i) => {
      mesh.setColorAt(i, b.baseColor);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beads]);

  useEffect(() => {
    return () => {
      coreMat.dispose();
      shellMat.dispose();
      brassMat.dispose();
      emeraldGlassMat.dispose();
      beadGeom.dispose();
      beadMat.dispose();
      coreGeom.dispose();
      shellGeom.dispose();
      wireGeom.dispose();
      ringGeom1.dispose();
      ringGeom2.dispose();
      ringGeom3.dispose();
      ringGeom4.dispose();
    };
  }, [
    coreMat,
    shellMat,
    brassMat,
    emeraldGlassMat,
    beadGeom,
    beadMat,
    coreGeom,
    shellGeom,
    wireGeom,
    ringGeom1,
    ringGeom2,
    ringGeom3,
    ringGeom4,
  ]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = reducedMotion ? 0.5 : clock.elapsedTime;

    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uPointer.value.lerp(pointer, reducedMotion ? 1 : 0.08);

    if (rootRef.current) {
      const targetRotY = reducedMotion ? 0 : pointer.x * 0.28 + Math.sin(t * 0.22) * 0.08;
      const targetRotX = reducedMotion ? 0 : -pointer.y * 0.22 + Math.cos(t * 0.18) * 0.06;
      const rate = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, rate);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, rate);
    }

    if (coreWireRef.current && !reducedMotion) {
      coreWireRef.current.rotation.y = -t * 0.14;
      coreWireRef.current.rotation.x = t * 0.08;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = 0.62 + (reducedMotion ? 0 : t * 0.14);
      ring1Ref.current.rotation.y = -0.35 + (reducedMotion ? 0 : t * 0.09);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x = -0.5 + (reducedMotion ? 0 : -t * 0.11);
      ring2Ref.current.rotation.z = 0.4 + (reducedMotion ? 0 : t * 0.12);
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y = 0.45 + (reducedMotion ? 0 : t * 0.075);
      ring3Ref.current.rotation.z = -0.58 + (reducedMotion ? 0 : -t * 0.085);
    }
    if (ring4Ref.current) {
      ring4Ref.current.rotation.x = Math.PI * 0.5 + (reducedMotion ? 0 : Math.sin(t * 0.25) * 0.16);
      ring4Ref.current.rotation.z = reducedMotion ? 0 : t * 0.22;
    }

    // Update 50 orbital portal beads along the 3 inclined astrolabe rings
    const mesh = beadsRef.current;
    if (mesh) {
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        const a = b.angle + t * b.speed;
        const r = b.radius;
        let x = Math.cos(a) * r;
        let y = Math.sin(a) * r;
        let z = 0;

        if (b.plane === 0) {
          // Match approximate ring1 tilt
          const tilt = 0.62;
          const ny = y * Math.cos(tilt) - z * Math.sin(tilt);
          const nz = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = ny;
          z = nz;
        } else if (b.plane === 1) {
          const tilt = -0.55;
          const nx = x * Math.cos(tilt) - z * Math.sin(tilt);
          const nz = x * Math.sin(tilt) + z * Math.cos(tilt);
          x = nx;
          z = nz;
        } else {
          const tilt = 1.05;
          const ny = y * Math.cos(tilt) - z * Math.sin(tilt);
          const nz = y * Math.sin(tilt) + z * Math.cos(tilt);
          y = ny;
          z = nz;
        }

        dummy.position.set(x, y, z);
        const pulse = i < pinnedCount ? 1.55 + Math.sin(t * 3 + i) * 0.2 : 0.85 + 0.2 * Math.sin(t * 1.4 + i);
        dummy.scale.setScalar(pulse);
        dummy.rotation.set(a, a * 0.5, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  const pos = isMobile ? [0, 1.35, -0.8] : [2.15, 0.1, 0];
  const scale = isMobile ? 0.68 : 1.0;

  return (
    <group ref={rootRef} position={pos} scale={scale}>
      {/* Custom GLSL organic iridescent prism core */}
      <mesh geometry={coreGeom} material={coreMat} />

      {/* Outer Fresnel glow shell */}
      <mesh geometry={shellGeom} material={shellMat} />

      {/* Architectural geodesic brass wireframe */}
      <mesh ref={coreWireRef} geometry={wireGeom}>
        <meshBasicMaterial
          color="#d8b878"
          wireframe
          transparent
          opacity={0.22}
        />
      </mesh>

      {/* Precision German horology rings */}
      <mesh ref={ring1Ref} geometry={ringGeom1} material={brassMat} />
      <mesh ref={ring2Ref} geometry={ringGeom2} material={emeraldGlassMat} />
      <mesh ref={ring3Ref} geometry={ringGeom3} material={brassMat} />
      <mesh ref={ring4Ref} geometry={ringGeom4} material={emeraldGlassMat} />

      {/* 50 luminous beads representing the 50 job portals */}
      <instancedMesh ref={beadsRef} args={[beadGeom, beadMat, 50]} />
    </group>
  );
}
