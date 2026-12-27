import { Download, Layers, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS, downloadPortalsCsv } from '../data/jobAtlasData.js';

export function NavBar({
  activeChapter,
  onJumpChapter,
  pinnedCount,
  onOpenStack,
  audioEnabled,
  onToggleAudio,
}) {
  const stackOptimal = pinnedCount >= 3 && pinnedCount <= 5;
  const stackOver = pinnedCount > 5;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 pb-8 pt-4 md:px-8 md:pt-5">
      {/* Subtle top scrim so scrolled cards don't distract between floating pills */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-obsidian/95 via-obsidian/70 to-transparent"
      />
      {/* Brandless Emblem */}
      <button
        type="button"
        onClick={() => onJumpChapter(0)}
        data-cursor="HOME"
        className="glass-panel-subtle pointer-events-auto group flex items-center gap-3 rounded-full px-3.5 py-2 transition-colors hover:border-brass/40"
      >
        <span className="flex h-7 w-7 items-center justify-center border border-brass/65 bg-forest/25">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
            <path d="M12 2L20 12L12 22L4 12L12 2Z" stroke="#38a173" strokeWidth="1.6" />
            <path d="M12 7L16 12L12 17L8 12L12 7Z" fill="#d8b878" />
          </svg>
        </span>
        <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-alabaster/90 sm:inline">
          Germany Atlas
        </span>
      </button>

      {/* Center Chapter Jump Links (Desktop) */}
      <nav
        aria-label="Atlas chapters"
        className="glass-panel-subtle pointer-events-auto hidden items-center gap-1 rounded-full px-2 py-1.5 lg:flex"
      >
        {CHAPTERS.map((ch) => {
          const isActive = ch.id === activeChapter;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onJumpChapter(ch.id)}
              data-cursor={`0${ch.id}`}
              className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition-all ${
                isActive
                  ? 'bg-forest/70 text-alabaster ring-1 ring-emeraldGlow/45'
                  : 'text-sageMuted hover:text-alabaster'
              }`}
            >
              <span className={isActive ? 'text-brass' : 'opacity-50'}>0{ch.id}</span>{' '}
              {ch.navLabel}
            </button>
          );
        })}
      </nav>

      {/* Right Utility Controls */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenStack}
          data-cursor="INDEX"
          className={`glass-panel-subtle flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.15em] transition-all hover:border-brass/60 ${
            stackOver
              ? 'border-amber-400/60 text-amber-200'
              : stackOptimal
                ? 'border-emeraldGlow/55 text-alabaster'
                : 'text-alabaster/90'
          }`}
          aria-label="Open full 50-site index and personal stack"
        >
          <Layers className="h-3.5 w-3.5 text-brass" />
          <span className="hidden sm:inline">My Stack</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] ${
              stackOver
                ? 'bg-amber-500/25 text-amber-200'
                : stackOptimal
                  ? 'bg-emeraldGlow/25 text-emerald-200'
                  : 'bg-alabaster/10 text-brass'
            }`}
          >
            {pinnedCount}/5
          </span>
        </button>

        <button
          type="button"
          onClick={() => downloadPortalsCsv()}
          data-cursor="CSV"
          className="glass-panel-subtle flex h-9 w-9 items-center justify-center rounded-full text-alabaster/85 transition-colors hover:border-brass/60 hover:text-brass"
          title="Download 50 Websites CSV"
          aria-label="Download 50 Websites CSV"
        >
          <Download className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleAudio}
          data-cursor={audioEnabled ? 'MUTE' : 'SOUND'}
          className="glass-panel-subtle flex h-9 w-9 items-center justify-center rounded-full text-alabaster/85 transition-colors hover:border-brass/60 hover:text-brass"
          title={audioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
          aria-label={audioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
          aria-pressed={audioEnabled}
        >
          {audioEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-emeraldGlow" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
