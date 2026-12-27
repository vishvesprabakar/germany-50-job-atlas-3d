import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CATEGORY_MAP, JOB_WEBSITES } from '../data/jobAtlasData.js';
import { SITE_POSITIONS } from './layoutCoords.js';

function PortalNode({
  site,
  position,
  isSaved,
  isMatch,
  isHovered,
  onHover,
  onSelect,
  sphereGeom,
  haloGeom,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const haloRef = useRef(null);

  const color = CATEGORY_MAP[site.categoryId]?.color || '#164230';

  const nodeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.36,
        metalness: 0.1,
        transparent: true,
        opacity: 1,
      }),
    [color]
  );

  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#164230',
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  useEffect(() => {
    nodeMat.color.set(isMatch || isSaved || isHovered ? color : '#B8B3A7');
    nodeMat.opacity = isMatch || isSaved || isHovered ? 1 : 0.42;
    nodeMat.needsUpdate = true;
  }, [nodeMat, color, isMatch, isSaved, isHovered]);

  useEffect(() => {
    // Update halo immediately so reduced-motion users see accurate saved/hovered state.
    if (haloRef.current) {
      haloRef.current.visible = isSaved || isHovered;
      haloRef.current.scale.setScalar(isHovered ? 1.35 : 1.05);
    }
    haloMat.color.set(isHovered ? '#161B18' : '#164230');
  }, [isSaved, isHovered, haloMat]);

  useEffect(() => {
    return () => {
      nodeMat.dispose();
      haloMat.dispose();
    };
  }, [nodeMat, haloMat]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const targetScale = isHovered
      ? 1.5
      : isSaved
        ? 1.24
        : !isMatch
          ? 0.72
          : site.isCore
            ? 1.08
            : 0.96;

    if (meshRef.current) {
      const rate = reducedMotion ? 1 : 1 - Math.exp(-delta * 10);
      const nextScale = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, rate);
      meshRef.current.scale.setScalar(nextScale);
    }

    if (groupRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.9 + site.id * 0.6) * 0.045;
      groupRef.current.position.y = position[1] + floatY + (isSaved ? 0.14 : 0);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh
        ref={meshRef}
        geometry={sphereGeom}
        material={nodeMat}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(site);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = '';
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(site);
        }}
      />
      <mesh
        ref={haloRef}
        geometry={haloGeom}
        material={haloMat}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      />
    </group>
  );
}

export function SiteNodes({
  matchedIds,
  savedIds,
  hoveredSiteId,
  onHoverSite,
  onSelectSite,
  reducedMotion,
}) {
  const sphereGeom = useMemo(() => new THREE.SphereGeometry(0.23, 24, 24), []);
  const haloGeom = useMemo(() => new THREE.TorusGeometry(0.35, 0.025, 10, 32), []);

  useEffect(() => {
    return () => {
      sphereGeom.dispose();
      haloGeom.dispose();
      document.body.style.cursor = '';
    };
  }, [sphereGeom, haloGeom]);

  return (
    <group>
      {JOB_WEBSITES.map((site) => {
        const position = SITE_POSITIONS[site.id];
        if (!position) return null;
        return (
          <PortalNode
            key={site.id}
            site={site}
            position={position}
            isSaved={savedIds.includes(site.id)}
            isMatch={matchedIds.has(site.id)}
            isHovered={hoveredSiteId === site.id}
            onHover={onHoverSite}
            onSelect={onSelectSite}
            sphereGeom={sphereGeom}
            haloGeom={haloGeom}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}
