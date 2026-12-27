import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { JOB_WEBSITES } from '../data/jobAtlasData.js';
import { CHAPTER_Z, SITE_POSITIONS } from './layoutCoords.js';
import { RIBBON_FRAG, RIBBON_VERT } from './shaders.js';

export function ChapterSculptures({ reducedMotion, pinnedIds }) {
  const ch1Ref = useRef(null);
  const ch2Ref = useRef(null);
  const ch3Ref = useRef(null);
  const ch4GearRef = useRef(null);
  const ch4VanesRef = useRef(null);
  const ch5Ref = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Shared PBR materials
  const glassEmeraldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#1a4a36',
        metalness: 0.16,
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        iridescence: 0.72,
        transparent: true,
        opacity: 0.56,
        envMapIntensity: 1.6,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e0c07f',
        emissive: '#4d3a15',
        emissiveIntensity: 0.22,
        metalness: 0.9,
        roughness: 0.22,
        clearcoat: 0.4,
        envMapIntensity: 1.65,
      }),
    []
  );

  const steelDarkMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#182420',
        metalness: 0.85,
        roughness: 0.36,
        envMapIntensity: 1.15,
      }),
    []
  );

  const cyanGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#115e59',
        metalness: 0.22,
        roughness: 0.14,
        clearcoat: 1.0,
        iridescence: 0.9,
        transparent: true,
        opacity: 0.65,
        envMapIntensity: 1.65,
      }),
    []
  );

  const ribbonMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color('#38a173') },
          uColorB: { value: new THREE.Color('#e2c17d') },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  // Procedural geometries
  const monolithGeom = useMemo(() => new THREE.BoxGeometry(0.95, 2.75, 0.16), []);
  const ribbonGeom = useMemo(() => new THREE.PlaneGeometry(8.2, 0.72, 64, 6), []);
  const pillarGeom = useMemo(() => new THREE.CylinderGeometry(0.08, 0.11, 2.9, 6), []);
  const colonnadeRingGeom = useMemo(() => new THREE.TorusGeometry(4.15, 0.032, 12, 96), []);
  const innerEngineRingGeom = useMemo(() => new THREE.TorusGeometry(1.95, 0.022, 10, 64), []);
  const turbineVaneGeom = useMemo(() => new THREE.BoxGeometry(0.55, 0.12, 0.24), []);
  const gearOuterGeom = useMemo(() => new THREE.TorusGeometry(3.05, 0.09, 14, 72), []);
  const gearInnerGeom = useMemo(() => new THREE.TorusGeometry(1.75, 0.055, 12, 48), []);
  const crownHaloGeom = useMemo(() => new THREE.TorusGeometry(1.02, 0.018, 10, 64), []);
  const crownJewelGeom = useMemo(() => new THREE.OctahedronGeometry(0.72, 0), []);

  // Helical spline tubes for Ch 03 (IT & Startups)
  const { helixInnerGeom, helixOuterGeom } = useMemo(() => {
    const ptsInner = [];
    const ptsOuter = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const a1 = t * Math.PI * 2.1 + 0.2;
      ptsInner.push(
        new THREE.Vector3(Math.cos(a1) * 1.75, (t - 0.5) * 3.8, Math.sin(a1) * 1.75 * 0.85)
      );
      const a2 = t * Math.PI * 2.6 + Math.PI;
      ptsOuter.push(
        new THREE.Vector3(Math.cos(a2) * 3.45, (t - 0.5) * 4.6, Math.sin(a2) * 3.45 * 0.72)
      );
    }
    return {
      helixInnerGeom: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsInner), 96, 0.026, 8, false),
      helixOuterGeom: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsOuter), 112, 0.032, 8, false),
    };
  }, []);

  // Curved logistics tracks for Ch 04
  const logisticsArcGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.35, -1.75, 1.15),
      new THREE.Vector3(-1.6, -2.45, 0.4),
      new THREE.Vector3(0.0, -2.05, 0.15),
      new THREE.Vector3(1.6, -2.45, 0.4),
      new THREE.Vector3(3.35, -1.75, 0.75),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.03, 8, false);
  }, []);

  // Conduits connecting Ch 02's 4 Search Engines to the 12 Big Job Boards
  const searchEngineLinks = useMemo(() => {
    const bigBoards = JOB_WEBSITES.filter((s) => s.categoryId === 'big-boards');
    const engines = JOB_WEBSITES.filter((s) => s.categoryId === 'search-engines');
    const segments = [];
    engines.forEach((engine, eIdx) => {
      const from = SITE_POSITIONS[engine.id];
      for (let k = 0; k < 3; k++) {
        const targetBoard = bigBoards[(eIdx * 3 + k) % bigBoards.length];
        const to = SITE_POSITIONS[targetBoard.id];
        if (from && to) segments.push([from, to]);
      }
    });
    return segments;
  }, []);

  // Connection arcs between user's pinned sites inside the atlas
  const pinnedLinks = useMemo(() => {
    const list = pinnedIds
      .map((id) => SITE_POSITIONS[id])
      .filter(Boolean);
    if (list.length < 2) return [];
    const segs = [];
    for (let i = 0; i < list.length - 1; i++) {
      segs.push([list[i], list[i + 1]]);
    }
    return segs;
  }, [pinnedIds]);

  // Populate 18 machined turbine vanes on Ch 04
  useEffect(() => {
    const mesh = ch4VanesRef.current;
    if (!mesh) return;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 2.38, Math.sin(a) * 2.38, 0);
      dummy.rotation.set(0, 0, a);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  // Clean GPU resource disposal
  useEffect(() => {
    return () => {
      glassEmeraldMat.dispose();
      brassMat.dispose();
      steelDarkMat.dispose();
      cyanGlassMat.dispose();
      ribbonMat.dispose();
      monolithGeom.dispose();
      ribbonGeom.dispose();
      pillarGeom.dispose();
      colonnadeRingGeom.dispose();
      innerEngineRingGeom.dispose();
      turbineVaneGeom.dispose();
      gearOuterGeom.dispose();
      gearInnerGeom.dispose();
      crownHaloGeom.dispose();
      crownJewelGeom.dispose();
      helixInnerGeom.dispose();
      helixOuterGeom.dispose();
      logisticsArcGeom.dispose();
    };
  }, [
    glassEmeraldMat,
    brassMat,
    steelDarkMat,
    cyanGlassMat,
    ribbonMat,
    monolithGeom,
    ribbonGeom,
    pillarGeom,
    colonnadeRingGeom,
    innerEngineRingGeom,
    turbineVaneGeom,
    gearOuterGeom,
    gearInnerGeom,
    crownHaloGeom,
    crownJewelGeom,
    helixInnerGeom,
    helixOuterGeom,
    logisticsArcGeom,
  ]);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.elapsedTime;
    ribbonMat.uniforms.uTime.value = t;

    if (ch1Ref.current) {
      ch1Ref.current.rotation.y = Math.sin(t * 0.22) * 0.14;
      ch1Ref.current.position.y = Math.sin(t * 0.45) * 0.08;
    }
    if (ch2Ref.current) {
      ch2Ref.current.rotation.z = Math.sin(t * 0.18) * 0.03;
    }
    if (ch3Ref.current) {
      ch3Ref.current.rotation.y = t * 0.09;
    }
    if (ch4GearRef.current) {
      ch4GearRef.current.rotation.z = t * 0.11;
    }
    if (ch5Ref.current) {
      ch5Ref.current.rotation.y = Math.sin(t * 0.18) * 0.12;
      ch5Ref.current.position.y = 0.25 + Math.sin(t * 0.4) * 0.09;
    }
  });

  const bigBoardSites = JOB_WEBSITES.filter((s) => s.categoryId === 'big-boards');
  const ch5Orbits = [
    { id: 'finance', pos: [-4.2, -0.2, 1.0], tilt: [0.35, 0.5, 0] },
    { id: 'sales-marketing', pos: [-2.1, 1.65, -0.2], tilt: [-0.25, 0.2, 0.3] },
    { id: 'research', pos: [0.0, 2.35, -0.8], tilt: [0.55, 0, 0] },
    { id: 'graduates', pos: [2.1, 1.65, -0.2], tilt: [-0.25, -0.2, -0.3] },
    { id: 'senior-recruiters', pos: [4.2, -0.1, 1.0], tilt: [0.35, -0.5, 0] },
  ];

  return (
    <group>
      {/* ── Chapter 01: Playbook (3 Glass Monoliths + GLSL Ribbon) ── */}
      <group position={[-0.95, 0, CHAPTER_Z[1]]} ref={ch1Ref}>
        {[-1.55, 0, 1.55].map((x, idx) => (
          <group key={x} position={[x, idx === 1 ? 0.28 : -0.12, idx === 1 ? 0.55 : -0.35]}>
            <mesh
              geometry={monolithGeom}
              material={glassEmeraldMat}
              rotation={[0, (idx - 1) * 0.28, (idx - 1) * -0.05]}
            />
            <mesh
              geometry={monolithGeom}
              scale={[1.03, 1.02, 1.15]}
              rotation={[0, (idx - 1) * 0.28, (idx - 1) * -0.05]}
            >
              <meshBasicMaterial color="#d8b878" wireframe transparent opacity={0.18} />
            </mesh>
          </group>
        ))}
        <mesh
          geometry={ribbonGeom}
          material={ribbonMat}
          position={[0, -0.15, 0.85]}
          rotation={[0.25, 0.12, -0.06]}
        />
      </group>

      {/* ── Chapter 02: Foundation (12 Big Board Pillars + 4 Search Engine Links) ── */}
      <group ref={ch2Ref}>
        <mesh
          geometry={colonnadeRingGeom}
          material={brassMat}
          position={[0.8, -1.35, CHAPTER_Z[2]]}
          rotation={[Math.PI * 0.5, 0, 0]}
        />
        <mesh
          geometry={innerEngineRingGeom}
          material={brassMat}
          position={[0.8, 0.0, CHAPTER_Z[2]]}
          rotation={[Math.PI * 0.45, 0.1, 0]}
        />
        {bigBoardSites.map((site) => {
          const pos = SITE_POSITIONS[site.id];
          if (!pos) return null;
          return (
            <mesh
              key={site.id}
              geometry={pillarGeom}
              material={glassEmeraldMat}
              position={[pos[0], pos[1] - 0.55, pos[2]]}
            />
          );
        })}
        {searchEngineLinks.map((pts, i) => (
          <Line
            key={i}
            points={pts}
            color="#d8b878"
            transparent
            opacity={0.22}
            lineWidth={1}
          />
        ))}
      </group>

      {/* ── Chapter 03: Digital Velocity & Relocation (Twin Helix) ── */}
      <group position={[-0.8, 0, CHAPTER_Z[3]]} ref={ch3Ref}>
        <mesh geometry={helixInnerGeom} material={brassMat} />
        <mesh geometry={helixOuterGeom} material={cyanGlassMat} />
        <mesh>
          <cylinderGeometry args={[0.04, 0.04, 5.2, 16]} />
          <meshBasicMaterial color="#2dd4bf" transparent opacity={0.28} />
        </mesh>
      </group>

      {/* ── Chapter 04: Industrial Engine (Machined Gear Turbine + Logistics Arc) ── */}
      <group position={[0.85, 0, CHAPTER_Z[4]]}>
        <group ref={ch4GearRef}>
          <mesh geometry={gearOuterGeom} material={brassMat} />
          <mesh geometry={gearInnerGeom} material={steelDarkMat} />
          <instancedMesh
            ref={ch4VanesRef}
            args={[turbineVaneGeom, brassMat, 18]}
          />
          <mesh rotation={[0, 0, Math.PI * 0.25]}>
            <torusGeometry args={[1.05, 0.025, 10, 48]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.5} />
          </mesh>
        </group>
        <mesh geometry={logisticsArcGeom} material={brassMat} />
      </group>

      {/* ── Chapter 05: Five Specialist Orbits Crown ── */}
      <group position={[0, 0, CHAPTER_Z[5]]}>
        {ch5Orbits.map((orb) => (
          <mesh
            key={orb.id}
            geometry={crownHaloGeom}
            material={brassMat}
            position={orb.pos}
            rotation={orb.tilt}
          />
        ))}
        <group ref={ch5Ref} position={[0, 0.25, 0.6]}>
          <mesh geometry={crownJewelGeom} material={glassEmeraldMat} />
          <mesh geometry={crownJewelGeom} scale={1.18}>
            <meshBasicMaterial color="#d8b878" wireframe transparent opacity={0.32} />
          </mesh>
        </group>
      </group>

      {/* Golden thread linking every portal the user has pinned into their 3–5 stack */}
      {pinnedLinks.map((pts, i) => (
        <Line
          key={`pin-${i}`}
          points={pts}
          color="#f3d38b"
          transparent
          opacity={0.62}
          lineWidth={1.6}
        />
      ))}
    </group>
  );
}
