import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { AmbientField } from './AmbientField.jsx';
import { CameraRig } from './CameraRig.jsx';
import { ChapterSculptures } from './ChapterSculptures.jsx';
import { HeroAstrolabe } from './HeroAstrolabe.jsx';
import { SiteNodes } from './SiteNodes.jsx';

export function AtlasScene({
  scrollProgressRef,
  isMobile,
  reducedMotion,
  pinnedIds,
  hoveredSiteId,
  onHoverSite,
  onSelectSite,
  onReady,
}) {
  const keyLightRef = useRef(null);
  const rimLightRef = useRef(null);
  const ambientLightRef = useRef(null);
  const pointerLightRef = useRef(null);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.28, 11.4], fov: isMobile ? 58 : 44, near: 0.1, far: 90 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#050a08', 1);
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
        if (onReady) onReady();
      }}
      className="fixed inset-0 h-full w-full"
      aria-label="Interactive 3D atlas of 50 German job websites"
    >
      <color attach="background" args={['#050a08']} />
      <fog attach="fog" args={['#050a08', 8.5, 24]} />

      {/* 100% procedural studio reflection environment (zero external HDRI requests) */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#f3efe6"
          scale={[14, 2.5, 1]}
          position={[0, 8, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.6}
          color="#d8b878"
          scale={5}
          position={[8, 2, 5]}
          rotation={[0, -Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#38a173"
          scale={[12, 4, 1]}
          position={[-8, -2, -4]}
          rotation={[0, Math.PI / 2, 0]}
        />
      </Environment>

      <ambientLight ref={ambientLightRef} intensity={0.44} color="#d4dfd8" />
      <directionalLight
        ref={keyLightRef}
        position={[5.5, 4.5, 8]}
        intensity={1.9}
        color="#e6cb93"
      />
      <directionalLight
        ref={rimLightRef}
        position={[-5.5, -2.2, 2]}
        intensity={1.2}
        color="#34d399"
      />
      <pointLight
        ref={pointerLightRef}
        position={[0, 0, 5]}
        intensity={2.2}
        distance={16}
        decay={2}
        color="#f3efe6"
      />

      <CameraRig
        scrollProgressRef={scrollProgressRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        keyLightRef={keyLightRef}
        rimLightRef={rimLightRef}
        ambientLightRef={ambientLightRef}
        pointerLightRef={pointerLightRef}
      />

      <AmbientField isMobile={isMobile} reducedMotion={reducedMotion} />
      <HeroAstrolabe
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        pinnedCount={pinnedIds.length}
      />
      <ChapterSculptures
        reducedMotion={reducedMotion}
        pinnedIds={pinnedIds}
      />
      <SiteNodes
        pinnedIds={pinnedIds}
        hoveredSiteId={hoveredSiteId}
        onHoverSite={onHoverSite}
        onSelectSite={onSelectSite}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
