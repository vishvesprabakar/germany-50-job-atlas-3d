import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ChapterHUD } from './components/ChapterHUD.jsx';
import { MagneticCursor } from './components/MagneticCursor.jsx';
import { NavBar } from './components/NavBar.jsx';
import { Preloader } from './components/Preloader.jsx';
import { SceneErrorBoundary } from './components/SceneErrorBoundary.jsx';
import { SiteDetailModal } from './components/SiteDetailModal.jsx';
import { StackModal } from './components/StackModal.jsx';
import { CHAPTERS } from './data/jobAtlasData.js';
import { useAudioEngine } from './hooks/useAudioEngine.js';
import { useMediaQuery } from './hooks/useMediaQuery.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';
import { AtlasScene } from './scene/AtlasScene.jsx';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_KEY = 'germany-job-atlas-stack-v1';

export default function App() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const reducedMotion = useReducedMotion();

  const [sceneReady, setSceneReady] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [hoveredSite, setHoveredSite] = useState(null);
  const [selectedSite, setSelectedSite] = useState(null);
  const [stackModalOpen, setStackModalOpen] = useState(false);

  const [pinnedIds, setPinnedIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [1, 3, 6];
    } catch {
      return [1, 3, 6];
    }
  });

  const scrollProgressRef = useRef(0);
  const lenisRef = useRef(null);
  const { enabled: audioEnabled, toggle: toggleAudio, playTick } = useAudioEngine(activeChapter);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pinnedIds));
    } catch {
      // Ignore private browsing storage quota errors
    }
  }, [pinnedIds]);

  // Safety fallback in case WebGL takes long or is blocked on headless devices
  useEffect(() => {
    const timer = setTimeout(() => setSceneReady(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Inertial Lenis scroll synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    const maxScrollUpdate = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current = docHeight > 0 ? window.scrollY / docHeight : 0;
    };

    const stMain = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    const sectionTriggers = CHAPTERS.map((ch) => {
      const el = document.getElementById(`chapter-${ch.id}`);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 52%',
        end: 'bottom 48%',
        onEnter: () => setActiveChapter(ch.id),
        onEnterBack: () => setActiveChapter(ch.id),
      });
    }).filter(Boolean);

    let lenis = null;
    let rafCallback = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.6,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    } else {
      window.addEventListener('scroll', maxScrollUpdate, { passive: true });
    }

    maxScrollUpdate();

    return () => {
      stMain.kill();
      sectionTriggers.forEach((t) => t.kill());
      if (lenis) {
        if (rafCallback) gsap.ticker.remove(rafCallback);
        lenis.destroy();
        lenisRef.current = null;
      } else {
        window.removeEventListener('scroll', maxScrollUpdate);
      }
    };
  }, [reducedMotion]);

  // Pause background smooth scroll when a modal is open
  useEffect(() => {
    const anyModal = Boolean(selectedSite) || stackModalOpen;
    if (lenisRef.current) {
      if (anyModal) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    document.body.style.overflow = anyModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedSite, stackModalOpen]);

  const handleJumpChapter = useCallback(
    (id) => {
      playTick(540 + id * 45, 0.03);
      const el = document.getElementById(`chapter-${id}`);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.35 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [playTick, reducedMotion]
  );

  const handleTogglePin = useCallback(
    (id) => {
      setPinnedIds((prev) => {
        const exists = prev.includes(id);
        playTick(exists ? 420 : 780, 0.035);
        return exists ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [playTick]
  );

  const handleHoverSite = useCallback(
    (site) => {
      setHoveredSite(site);
      if (site) playTick(920, 0.015);
    },
    [playTick]
  );

  const handleSelectSite = useCallback(
    (site) => {
      playTick(680, 0.035);
      setSelectedSite(site);
    },
    [playTick]
  );

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handlePreloaderDone = useCallback(() => setPreloaderDone(true), []);

  const currentChapterObj = CHAPTERS[activeChapter] || CHAPTERS[0];

  return (
    <div className="relative min-h-screen bg-obsidian text-alabaster">
      {!preloaderDone && (
        <Preloader
          ready={sceneReady}
          reducedMotion={reducedMotion}
          onDone={handlePreloaderDone}
        />
      )}

      {/* Fixed Real-Time 3D World */}
      <SceneErrorBoundary>
        <div className="fixed inset-0 z-0">
          <AtlasScene
            scrollProgressRef={scrollProgressRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            pinnedIds={pinnedIds}
            hoveredSiteId={hoveredSite?.id ?? null}
            onHoverSite={handleHoverSite}
            onSelectSite={handleSelectSite}
            onReady={handleSceneReady}
          />
        </div>
      </SceneErrorBoundary>

      <div className="scene-vignette" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      <MagneticCursor reducedMotion={reducedMotion} isCoarse={isCoarse} />

      <NavBar
        activeChapter={activeChapter}
        onJumpChapter={handleJumpChapter}
        pinnedCount={pinnedIds.length}
        onOpenStack={() => {
          playTick(620, 0.025);
          setStackModalOpen(true);
        }}
        audioEnabled={audioEnabled}
        onToggleAudio={toggleAudio}
      />

      {/* Live 3D Node Hover Readout */}
      {hoveredSite && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-40 hidden -translate-x-1/2 md:block">
          <div className="glass-panel flex items-center gap-3 rounded-full px-4 py-2 font-mono text-[11px]">
            <span className="h-2 w-2 rounded-full bg-emeraldGlow" />
            <span className="font-medium text-alabaster">{hoveredSite.name}</span>
            <span className="text-sageMuted">{hoveredSite.domain}</span>
            <span className="text-brass">· Click to inspect</span>
          </div>
        </div>
      )}

      {/* Subtle Floating Scroll Rail Indicator (Desktop) */}
      <aside
        aria-label="Chapter progress"
        className="pointer-events-none fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.2em] text-brass">
          {currentChapterObj.index}
        </span>
        <div className="flex flex-col gap-2">
          {CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleJumpChapter(ch.id)}
              aria-label={`Jump to chapter ${ch.index}: ${ch.navLabel}`}
              className={`pointer-events-auto h-1.5 rounded-full transition-all duration-300 ${
                ch.id === activeChapter
                  ? 'w-7 bg-brass'
                  : 'w-2.5 bg-alabaster/25 hover:bg-emeraldGlow/70'
              }`}
            />
          ))}
        </div>
      </aside>

      {/* Scrollable Semantic HTML Chapters */}
      <ChapterHUD
        pinnedIds={pinnedIds}
        onTogglePin={handleTogglePin}
        onSelectSite={handleSelectSite}
        onHoverSite={handleHoverSite}
        onJumpChapter={handleJumpChapter}
        onOpenStack={() => setStackModalOpen(true)}
      />

      {/* Interactive Modals */}
      <SiteDetailModal
        site={selectedSite}
        isPinned={selectedSite ? pinnedIds.includes(selectedSite.id) : false}
        onTogglePin={handleTogglePin}
        onClose={() => setSelectedSite(null)}
      />

      <StackModal
        open={stackModalOpen}
        pinnedIds={pinnedIds}
        onTogglePin={handleTogglePin}
        onClearPins={() => setPinnedIds([])}
        onClose={() => setStackModalOpen(false)}
      />
    </div>
  );
}
