import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import type { GameEngine } from '../game/engine';

type TouchAction = Parameters<GameEngine['pressTouchAction']>[0];
type Props = ComponentPropsWithoutRef<'button'> & {
  action: TouchAction;
  onAction: (action: TouchAction) => void;
};

export function TouchActionButton({ action, onAction, ...props }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const usesTouchEvents = 'ontouchstart' in window;

  useEffect(() => {
    const control = button.current;
    if (!control) return;

    const pointerIds = new Set<number>();
    const touchIds = new Set<number>();
    const idle = () => pointerIds.size === 0 && touchIds.size === 0;
    const onTouchStart = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault();
      if (action === 'dash') {
        onAction(action);
        return;
      }
      const activate = idle();
      for (const touch of Array.from(event.changedTouches)) touchIds.add(touch.identifier);
      if (activate && touchIds.size > 0) onAction(action);
    };
    const onTouchEnd = (event: TouchEvent) => {
      for (const touch of Array.from(event.changedTouches)) touchIds.delete(touch.identifier);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || (action === 'dash' && usesTouchEvents && event.pointerType === 'touch')) return;
      event.preventDefault();
      // Un contacto puede llegar por las dos vías. Retenemos la activación
      // hasta que se liberen sus identificadores, sin capturar el joystick.
      const activate = idle();
      pointerIds.add(event.pointerId);
      if (activate) onAction(action);
    };
    const onPointerEnd = (event: PointerEvent) => { pointerIds.delete(event.pointerId); };
    const reset = () => {
      pointerIds.clear();
      touchIds.clear();
    };

    control.addEventListener('pointerdown', onPointerDown);
    control.addEventListener('touchstart', onTouchStart, { passive: false });
    control.addEventListener('touchend', onTouchEnd);
    control.addEventListener('touchcancel', onTouchEnd);
    window.addEventListener('pointerup', onPointerEnd, true);
    window.addEventListener('pointercancel', onPointerEnd, true);
    window.addEventListener('blur', reset);
    return () => {
      control.removeEventListener('pointerdown', onPointerDown);
      control.removeEventListener('touchstart', onTouchStart);
      control.removeEventListener('touchend', onTouchEnd);
      control.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('pointerup', onPointerEnd, true);
      window.removeEventListener('pointercancel', onPointerEnd, true);
      window.removeEventListener('blur', reset);
    };
  }, [action, onAction, usesTouchEvents]);

  return <button {...props} ref={button} type="button" onClick={(event) => {
    // Activación por teclado o tecnología de asistencia.
    if (event.detail === 0) onAction(action);
  }} />;
}

