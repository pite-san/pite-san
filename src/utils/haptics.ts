/**
 * Haptic feedback helper.
 * Uses the Vibration API where supported (Android / modern browsers) and falls
 * back to a subtle visual micro-bounce on iOS Safari where navigator.vibrate is
 * unavailable.
 */

let globalHapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  globalHapticsEnabled = enabled;
}

export function isHapticsEnabled(): boolean {
  return globalHapticsEnabled;
}

function supportsVibration(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  );
}

function microBounce(target?: HTMLElement | null): void {
  if (typeof document === 'undefined') return;
  const el = target ?? document.body ?? document.documentElement;
  if (!el) return;
  el.classList.remove('suu-haptic-bounce');
  // Force reflow so repeated taps retrigger the animation.
  void el.offsetWidth;
  el.classList.add('suu-haptic-bounce');
  window.setTimeout(() => el.classList.remove('suu-haptic-bounce'), 180);
}

export function triggerHaptic(
  enabled: boolean = globalHapticsEnabled,
  target?: HTMLElement | null
): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    if (supportsVibration()) {
      navigator.vibrate([10]);
    } else {
      // iOS Safari does not support navigator.vibrate — use subtle visual fallback.
      microBounce(target);
    }
  } catch {
    microBounce(target);
  }
}

export function hapticTap(target?: HTMLElement | null): void {
  triggerHaptic(globalHapticsEnabled, target);
}
