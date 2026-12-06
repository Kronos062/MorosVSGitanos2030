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
    if (!control || !usesTouchEvents) return;

    // Touch Events conservan el destino propio de cada dedo, aunque el mando
    // tenga capturado el puntero de movimiento. Se usa una sola vía por contacto.
    const handleTouchStart = (event: TouchEvent) => {
      if (event.cancelable) event.preventDefault();
      onAction(action);
    };
    control.addEventListener('touchstart', handleTouchStart, { passive: false });
    return () => control.removeEventListener('touchstart', handleTouchStart);
  }, [action, onAction, usesTouchEvents]);

  return <button {...props} ref={button} type="button"
    onPointerDown={(event) => {
      if (event.button !== 0 || (usesTouchEvents && event.pointerType === 'touch')) return;
      event.preventDefault();
      onAction(action);
    }}
    onClick={(event) => {
      // Activación por teclado o tecnología de asistencia.
      if (event.detail === 0) onAction(action);
    }} />;
}

