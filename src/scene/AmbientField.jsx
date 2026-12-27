import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function AmbientField({ isMobile, reducedMotion }) {
  const count = isMobile ? 280 : 880;
  const meshRef = useRef(null);
  const corridorRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const geometry = useMemo(() => new THREE.OctahedronGeometry(0.032, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      }),
    []
  );

  // Subtle architectural Z-axis waypoint rings along the corridor
  const ringGeom = useMemo(() => new THREE.TorusGeometry(6.8, 0.012, 8, 96), []);
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#2c6e52',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
    []
  );

  const particles = useMemo(() => {
    const rand = seededRandom(20261210);
    const palette = ['#d8b878', '#38a173', '#f3efe6', '#2dd4bf', '#1c4532'];
    return Array.from({ length: count }, (_, i) => {
      const r = 3.2 + rand() * 11.5;
      const theta = rand() * Math.PI * 2;
      return {
        x: Math.cos(theta) * r,
        y: Math.sin(theta) * r * 0.72,
        z: 14 - rand() * 88,
        scale: 0.45 + rand() * 1.45,
        speed: 0.15 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
        color: new THREE.Color(palette[i % palette.length]),
      };
    });
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    particles.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, p.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [particles, dummy]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      ringGeom.dispose();
      ringMat.dispose();
    };
  }, [geometry, material, ringGeom, ringMat]);

  useFrame(({ clock }) => {
    if (reducedMotion || !meshRef.current) return;
    const t = clock.elapsedTime;
    const mesh = meshRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed * 0.35 + p.phase) * 0.18,
        p.y + Math.cos(t * p.speed * 0.3 + p.phase) * 0.22,
        p.z
      );
      const s = p.scale * (0.78 + 0.22 * Math.sin(t * p.speed + p.phase));
      dummy.scale.setScalar(s);
      dummy.rotation.set(t * 0.15 + p.phase, t * 0.22, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    if (corridorRef.current) {
      corridorRef.current.rotation.z = t * 0.015;
    }
  });

  const ringPositions = [-6.5, -19.5, -32.5, -45.5, -58.5, -71];

  return (
    <group>
      <instancedMesh
        ref={meshRef}
        args={[geometry, material, count]}
        frustumCulled={false}
      />
      <group ref={corridorRef}>
        {ringPositions.map((z, idx) => (
          <mesh
            key={z}
            geometry={ringGeom}
            material={ringMat}
            position={[0, 0, z]}
            scale={idx % 2 === 0 ? 1 : 0.86}
          />
        ))}
      </group>
    </group>
  );
}
