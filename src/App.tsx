import { lazy, Suspense, useCallback, useState } from 'react';
import { HomeLanding } from './components/HomeLanding';
import { HeroLaunchPreset } from './components/hero/heroPreset';

const StudioEditor = lazy(() => import('./components/StudioEditor'));

function EditorLoadingFallback() {
  return (
    <div
      className="min-h-screen bg-[#000000] text-white flex flex-col items-center justify-center gap-4 px-6"
      role="status"
      aria-live="polite"
    >
      <div className="w-9 h-9 rounded-full border border-white/[0.14] border-t-[#4D8EFF] animate-spin" />
      <span className="font-mono text-xs tracking-[0.08em] uppercase text-white/60">
        Cargando Trailer Studio…
      </span>
    </div>
  );
}

export default function App() {
  const [showHome, setShowHome] = useState(true);
  const [editorMounted, setEditorMounted] = useState(false);
  const [launchState, setLaunchState] = useState<{
    preset: HeroLaunchPreset;
    nonce: number;
  } | null>(null);

  const openEditorWithPreset = useCallback((preset: HeroLaunchPreset) => {
    setLaunchState((prev) => ({
      preset,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    setEditorMounted(true);
    setShowHome(false);
  }, []);

  const goHome = useCallback(() => {
    setShowHome(true);
  }, []);

  return (
    <>
      {showHome && (
        <HomeLanding
          onCreateTrailer={openEditorWithPreset}
          onOpenProject={openEditorWithPreset}
          clipCount={0}
          durationLabel="00:00"
        />
      )}

      {editorMounted && (
        <Suspense fallback={<EditorLoadingFallback />}>
          <StudioEditor
            visible={!showHome}
            onGoHome={goHome}
            launchPreset={launchState?.preset ?? null}
            launchNonce={launchState?.nonce ?? 0}
          />
        </Suspense>
      )}
    </>
  );
}
