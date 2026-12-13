/**
 * Traitors Castle intro audio playback controller.
 * Plays the uploaded orchestral main theme MP3 with smooth fade-out,
 * mute toggling, and automatic browser autoplay-unlock handling.
 */

export const TRAITORS_INTRO_AUDIO_SRC =
  '/assets/aistudio/Dream_Tune_Orchestra_-_The_Traitors_Main_Theme__1___1__39ee1e6f.mp3';

export interface TraitorsThemeController {
  setMuted: (muted: boolean) => void;
  resume: () => Promise<boolean>;
  stop: (fadeSeconds?: number) => void;
  isSuspended: () => boolean;
}

export function startTraitorsThemeIntro(
  initialMuted = false,
  onAutoplayBlocked?: () => void
): TraitorsThemeController | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;

  try {
    const audio = new Audio(TRAITORS_INTRO_AUDIO_SRC);
    const targetVolume = 0.85;

    audio.preload = 'auto';
    audio.loop = false;
    audio.muted = initialMuted;
    audio.volume = initialMuted ? 0 : targetVolume;

    let isStopped = false;
    let isMuted = initialMuted;
    let autoplayBlocked = false;
    let hasEnded = false;
    let fadeIntervalId: number | null = null;

    const clearFade = () => {
      if (fadeIntervalId !== null) {
        window.clearInterval(fadeIntervalId);
        fadeIntervalId = null;
      }
    };

    const handleEnded = () => {
      hasEnded = true;
      autoplayBlocked = false;
    };
    audio.addEventListener('ended', handleEnded);

    const tryPlay = async (): Promise<boolean> => {
      if (isStopped || hasEnded) return false;
      audio.muted = isMuted;
      audio.volume = isMuted ? 0 : targetVolume;

      try {
        await audio.play();
        if (isStopped) {
          audio.pause();
          audio.currentTime = 0;
          return false;
        }
        autoplayBlocked = false;
        return true;
      } catch {
        if (!isStopped && !isMuted) {
          autoplayBlocked = true;
          onAutoplayBlocked?.();
        }
        return false;
      }
    };

    void tryPlay();

    return {
      setMuted: (muted: boolean) => {
        isMuted = muted;
        if (isStopped) return;
        clearFade();
        audio.muted = muted;
        audio.volume = muted ? 0 : targetVolume;
        if (!muted && audio.paused && !hasEnded) {
          void tryPlay();
        }
      },
      resume: async () => {
        if (isStopped) return false;
        if (hasEnded) return true;
        if (!audio.paused) {
          autoplayBlocked = false;
          audio.muted = isMuted;
          audio.volume = isMuted ? 0 : targetVolume;
          return true;
        }
        return tryPlay();
      },
      stop: (fadeSeconds = 0.5) => {
        if (isStopped) return;
        isStopped = true;
        clearFade();
        audio.removeEventListener('ended', handleEnded);

        const finishStop = () => {
          clearFade();
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch {
            // Ignore cleanup errors on already-released media elements
          }
        };

        if (audio.paused || isMuted || fadeSeconds <= 0 || audio.volume <= 0.01) {
          finishStop();
          return;
        }

        const startVol = audio.volume;
        const durationMs = Math.max(50, Math.round(fadeSeconds * 1000));
        const startedAt = Date.now();

        fadeIntervalId = window.setInterval(() => {
          const elapsed = Date.now() - startedAt;
          const ratio = Math.max(0, 1 - elapsed / durationMs);
          try {
            audio.volume = startVol * ratio;
          } catch {
            finishStop();
            return;
          }
          if (ratio <= 0) {
            finishStop();
          }
        }, 25);
      },
      isSuspended: () => !isStopped && !hasEnded && (autoplayBlocked || audio.paused)
    };
  } catch {
    return null;
  }
}
