export const touchDiagnosticsEnabled = typeof window !== 'undefined' &&
  new URLSearchParams(location.search).get('touchdiag') === '1';

const entries: unknown[] = [];
const limit = 100;

export function traceTouch(stage: string, detail: object) {
  if (!touchDiagnosticsEnabled) return;
  entries.push({ ms: Math.round(performance.now()), stage, ...detail });
  if (entries.length > limit) entries.shift();
}

export function startTouchDiagnostics() {
  if (!touchDiagnosticsEnabled) return;
  const eventTypes = ['pointerdown', 'pointercancel', 'touchstart', 'touchcancel'] as const;
  const log = (event: Event) => {
    const target = event.target instanceof Element ? event.target : null;
    const control = target?.closest('button, .joystick');
    const hit = control?.className || target?.tagName;
    if (event instanceof PointerEvent) {
      if (event.pointerType !== 'touch') return;
      traceTouch(event.type, { hit, id: event.pointerId, x: event.clientX, y: event.clientY });
    } else if (event instanceof TouchEvent) {
      traceTouch(event.type, {
        hit,
        fingers: event.touches.length,
        changed: Array.from(event.changedTouches, touch => ({
          id: touch.identifier, x: touch.clientX, y: touch.clientY,
        })),
      });
    }
  };
  for (const type of eventTypes) window.addEventListener(type, log, { capture: true, passive: true });
  return () => {
    for (const type of eventTypes) window.removeEventListener(type, log, true);
  };
}

export function getTouchDiagnostics() {
  const viewport = window.visualViewport;
  return JSON.stringify({
    viewport: [innerWidth, innerHeight],
    visualViewport: viewport && [viewport.width, viewport.height, viewport.scale],
    maxTouchPoints: navigator.maxTouchPoints,
    entries,
  }, null, 2);
}

