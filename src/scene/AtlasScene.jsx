import { useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { RotateCcw } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, JOB_WEBSITES } from '../data/jobAtlasData.js';
import { CATEGORY_CENTERS, SITE_POSITIONS } from './layoutCoords.js';
import { SiteNodes } from './SiteNodes.jsx';

function SpatialConnections({ savedIds }) {
  // Subtle structural lines linking the 4 meta-search engines to the general boards ring
  const aggregatorLinks = useMemo(() => {
    const engines = JOB_WEBSITES.filter((s) => s.categoryId === 'search-engines');
    const general = JOB_WEBSITES.filter((s) => s.categoryId === 'big-boards');
    const segs = [];
    engines.forEach((engine, idx) => {
      const a = SITE_POSITIONS[engine.id];
      for (let k = 0; k < 3; k++) {
        const b = SITE_POSITIONS[general[(idx * 3 + k) % general.length].id];
        if (a && b) segs.push([a, b]);
      }
    });
    return segs;
  }, []);

  // Lines connecting the user's saved shortlist sites together
  const savedLinks = useMemo(() => {
    const pts = savedIds.map((id) => SITE_POSITIONS[id]).filter(Boolean);
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      segs.push([pts[i], pts[i + 1]]);
    }
    return segs;
  }, [savedIds]);

  return (
    <group>
      {aggregatorLinks.map((pts, i) => (
        <Line key={`agg-${i}`} points={pts} color="#C5C0B3" lineWidth={0.9} transparent opacity={0.65} />
      ))}
      {savedLinks.map((pts, i) => (
        <Line key={`save-${i}`} points={pts} color="#164230" lineWidth={2} transparent opacity={0.9} />
      ))}
    </group>
  );
}

function ClusterLabels({ matchedSites }) {
  const activeCatIds = useMemo(
    () => new Set(matchedSites.map((s) => s.categoryId)),
    [matchedSites]
  );

  return (
    <group>
      {CATEGORIES.map((cat) => {
        const center = CATEGORY_CENTERS[cat.id];
        if (!center) return null;
        const active = activeCatIds.has(cat.id);
        const yOffset = cat.id === 'big-boards' ? -1.05 : cat.id === 'search-engines' ? 0.95 : 1.05;
        return (
          <Html
            key={cat.id}
            position={[center[0], center[1] + yOffset, center[2]]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px] font-medium leading-none shadow-sm transition-opacity ${
                active
                  ? 'border-rule bg-paper/95 text-ink'
                  : 'border-transparent bg-paper/65 text-inkMuted opacity-50'
              }`}
            >
              {cat.shortTitle}
            </div>
          </Html>
        );
      })}
    </group>
  );
}

function GroundRings() {
  return (
    <group rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
      <mesh>
        <ringGeometry args={[2.28, 2.34, 80]} />
        <meshBasicMaterial color="#DCD8CE" />
      </mesh>
      <mesh>
        <ringGeometry args={[5.37, 5.43, 96]} />
        <meshBasicMaterial color="#DCD8CE" />
      </mesh>
    </group>
  );
}

export default function AtlasScene({
  matchedSites,
  savedIds,
  onSelectSite,
  reducedMotion,
  showLabels,
}) {
  const [hoveredSite, setHoveredSite] = useState(null);
  const controlsRef = useRef(null);

  const matchedIds = useMemo(
    () => new Set(matchedSites.map((s) => s.id)),
    [matchedSites]
  );

  const handleResetView = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.set(0, 7.2, 11.4);
    controls.target.set(0, 0.2, 0);
    controls.update();
  };

  return (
    <div className="relative overflow-hidden rounded-lg border border-rule bg-surfaceAlt">
      <div className="h-[520px] w-full sm:h-[580px]">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 7.2, 11.4], fov: 44, near: 0.1, far: 80 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
            });
          }}
          aria-label="Interactive 3D map of 50 German job websites grouped by field"
        >
          <color attach="background" args={['#EFECE4']} />
          <ambientLight intensity={0.95} />
          <directionalLight position={[8, 14, 10]} intensity={1.1} color="#FFFFFF" />
          <directionalLight position={[-8, 6, -6]} intensity={0.4} color="#DCE7E1" />

          <GroundRings />
          <SpatialConnections savedIds={savedIds} />
          <SiteNodes
            matchedIds={matchedIds}
            savedIds={savedIds}
            hoveredSiteId={hoveredSite?.id ?? null}
            onHoverSite={setHoveredSite}
            onSelectSite={onSelectSite}
            reducedMotion={reducedMotion}
          />
          {showLabels && <ClusterLabels matchedSites={matchedSites} />}

          <OrbitControls
            ref={controlsRef}
            enablePan={false}
            enableDamping={!reducedMotion}
            dampingFactor={0.08}
            minDistance={5.2}
            maxDistance={20}
            maxPolarAngle={Math.PI * 0.48}
            autoRotate={!reducedMotion && !hoveredSite}
            autoRotateSpeed={0.35}
          />
        </Canvas>
      </div>

      {/* Top overlay instructions & reset */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="rounded bg-paper/90 px-2.5 py-1 text-xs text-inkSecondary ring-1 ring-rule">
          Drag to rotate · scroll to zoom · click any dot for details
        </span>
        <button
          type="button"
          onClick={handleResetView}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded bg-paper/95 px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-rule transition-colors hover:bg-surface hover:text-forest"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset view</span>
        </button>
      </div>

      {/* Bottom hover readout */}
      <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper px-4 py-2 text-xs">
        {hoveredSite ? (
          <div className="flex flex-wrap items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CATEGORY_MAP[hoveredSite.categoryId]?.color || '#164230' }}
            />
            <span className="font-semibold text-ink">{hoveredSite.name}</span>
            <span className="font-mono text-inkMuted">{hoveredSite.domain}</span>
            <span className="hidden text-inkSecondary sm:inline">
              — {hoveredSite.description}
            </span>
          </div>
        ) : (
          <span className="text-inkMuted">
            Showing {matchedSites.length} highlighted of 50 sites. Green lines connect your saved shortlist.
          </span>
        )}
      </div>
    </div>
  );
}
