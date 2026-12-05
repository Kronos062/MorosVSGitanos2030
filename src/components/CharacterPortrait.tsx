import { useEffect, useState } from 'react';
import { spriteAtlas } from '../game/sprites/spriteAtlas';
import { KRONOS_ID } from '../content/kronos';
import { eventNpcPortrait } from '../game/sprites/eventNpcs';

/**
 * Retrato o icono pixel art de un personaje. No renderiza nada si el manifiesto
 * de sprites no lo declara, de modo que las tarjetas conservan su aspecto actual.
 */
export function CharacterPortrait({ id, variant = 'portrait' }: { id: string; variant?: 'portrait' | 'icon' | 'idle' }) {
  const [atlasLoaded, setAtlasLoaded] = useState(false);
  const idle = variant === 'idle' ? spriteAtlas.getPortraitIdle(id) : null;
  const url = id === KRONOS_ID ? eventNpcPortrait('merchant_bot')
    : idle?.url ?? (variant === 'portrait' ? spriteAtlas.getPortraitUrl(id) : spriteAtlas.getIconUrl(id));
  useEffect(() => {
    if (id === KRONOS_ID || atlasLoaded || (variant !== 'idle' && url)) return;
    let mounted = true;
    void spriteAtlas.load().then(() => { if (mounted) setAtlasLoaded(true); });
    return () => { mounted = false; };
  }, [id, url, variant, atlasLoaded]);
  if (idle) {
    return (
      <span className="pixel-idle" aria-hidden="true" data-animated={idle.frames > 1}
        style={{
          backgroundImage: `url("${idle.url}")`,
          backgroundSize: `${100 * idle.frames}% 100%`,
          animationDuration: `${idle.frames / idle.fps}s`,
          animationTimingFunction: idle.frames > 1 ? `steps(${idle.frames}, jump-none)` : undefined,
        }}
      />
    );
  }
  if (!url) return null;
  const imageClass = variant === 'portrait' ? 'pixel-portrait' : variant === 'idle' ? 'pixel-idle' : 'pixel-icon';
  return <img className={imageClass} src={url} alt="" draggable={false} style={id === KRONOS_ID ? { objectFit: 'contain' } : undefined} />;
}
