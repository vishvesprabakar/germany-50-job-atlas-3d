import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CATEGORY_MAP, JOB_WEBSITES } from '../data/jobAtlasData.js';
import { SITE_POSITIONS } from './layoutCoords.js';

function SingleSiteNode({
  site,
  position,
  isPinned,
  isHovered,
  onHover,
  onLeave,
  onSelect,
  gemGeom,
  haloGeom,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const haloRef = useRef(null);
  const cat = CATEGORY_MAP[site.categoryId];

  const baseColor = useMemo(() => {
    if (isPinned) return '#f3d38b';
    return cat?.accent || '#38a173';
  }, [isPinned, cat]);

  const phase = useMemo(() => site.id * 0.71, [site.id]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.elapsedTime;
    const targetScale = isHovered ? 1.75 : isPinned ? 1.38 : site.isCore ? 1.08 : 0.94;
    if (meshRef.current) {
      const s = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 1 - Math.exp(-delta * 10));
      meshRef.current.scale.setScalar(s);
      if (!reducedMotion) {
        meshRef.current.rotation.y = t * 0.55 + phase;
        meshRef.current.rotation.x = Math.sin(t * 0.35 + phase) * 0.25;
      }
    }
    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.95 + phase) * 0.09;
    }
    if (haloRef.current && !reducedMotion) {
      haloRef.current.rotation.z = -t * 0.8 + phase;
      const pulse = 1 + Math.sin(t * 2.2 + phase) * 0.14;
      haloRef.current.scale.setScalar(isHovered ? 1.45 : isPinned ? 1.25 * pulse : 0);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh
        ref={meshRef}
        geometry={gemGeom}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(site);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onLeave(site);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(site);
        }}
      >
        <meshPhysicalMaterial
          color={baseColor}
          emissive={baseColor}
          emissiveIntensity={isHovered ? 1.1 : isPinned ? 0.72 : 0.28}
          metalness={isPinned ? 0.85 : 0.42}
          roughness={isPinned ? 0.18 : 0.22}
          clearcoat={1}
          envMapIntensity={1.5}
        />
      </mesh>
      <mesh ref={haloRef} geometry={haloGeom}>
        <meshBasicMaterial
          color={isPinned ? '#f3d38b' : '#38d99a'}
          transparent
          opacity={isHovered || isPinned ? 0.85 : 0}
        />
      </mesh>
    </group>
  );
}

export function SiteNodes({
  pinnedIds,
  hoveredSiteId,
  onHoverSite,
  onSelectSite,
  reducedMotion,
}) {
  const gemGeom = useMemo(() => new THREE.OctahedronGeometry(0.18, 0), []);
  const haloGeom = useMemo(() => new THREE.TorusGeometry(0.28, 0.014, 8, 32), []);

  useEffect(() => {
    return () => {
      gemGeom.dispose();
      haloGeom.dispose();
    };
  }, [gemGeom, haloGeom]);

  return (
    <group>
      {JOB_WEBSITES.map((site) => {
        const position = SITE_POSITIONS[site.id];
        if (!position) return null;
        return (
          <SingleSiteNode
            key={site.id}
            site={site}
            position={position}
            isPinned={pinnedIds.includes(site.id)}
            isHovered={hoveredSiteId === site.id}
            onHover={(s) => onHoverSite(s)}
            onLeave={() => onHoverSite(null)}
            onSelect={(s) => onSelectSite(s)}
            gemGeom={gemGeom}
            haloGeom={haloGeom}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}
