import { useEffect, useRef, useState } from 'react';
import type { MinimapData, RoomBounds } from '../game/types';

type MapRoom = MinimapData['rooms'][number];
type Landmark = 'boss' | 'treasure' | 'event' | 'portal' | 'inscription' | 'secret';

const LANDMARKS: Record<Landmark, { label: string; color: string; shape: string }> = {
  boss: { label: 'Jefe', color: '#f48f8c', shape: 'M3 1h2v2h2V1h2v2h2v6H9v2H3V9H1V3h2zm0 4v2h2V5zm4 0v2h2V5z' },
  treasure: { label: 'Tesoro', color: '#f0ce84', shape: 'M2 2h8v1h1v7H1V3h1zm0 3v1h3V5zm5 0v1h3V5zM5 6v2h2V6z' },
  event: { label: 'Evento', color: '#e8b47e', shape: 'M5 0h2v2h2v2h2v4H9v2H7v2H5v-2H3V8H1V4h2V2h2zm0 3v4h2V3zm0 5v1h2V8z' },
  portal: { label: 'Portal', color: '#83c9e2', shape: 'M4 0h4v1h2v2h1v7h1v2H0v-2h1V3h1V1h2zm0 3v2H3v5h6V5H8V3z' },
  inscription: { label: 'Inscripción pendiente', color: '#d5b5f0', shape: 'M2 1h8v10H2zm2 2v1h4V3zm0 2v1h4V5zm0 2v1h3V7z' },
  secret: { label: 'Acceso secreto descubierto', color: '#a5efca', shape: 'M3 0h6v1h2v3h1v8H0V4h1V1h2zm1 3v2H3v5h6V5H8V3zm3 3h1v2H7z' },
};

const ROOM_MARKERS: Partial<Record<MapRoom['kind'], Landmark>> = {
  boss: 'boss', treasure: 'treasure', event: 'event', portal: 'portal',
};

function visibleRooms(data: MinimapData) {
  return data.rooms.filter(room => room.discovered || room.id === data.currentRoomId);
}

function roomMarkers(room: MapRoom): Landmark[] {
  const special: Landmark[] = [];
  if (room.pendingInscription) special.push('inscription');
  if (room.revealedSecretEntrance) special.push('secret');
  const kind = ROOM_MARKERS[room.kind];
  if (kind) special.push(kind);
  return special;
}

function LandmarkGlyph({ kind, size, x, y }: { kind: Landmark; size: number; x?: number; y?: number }) {
  const { color, shape } = LANDMARKS[kind];
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 12 12" aria-hidden="true">
      <path d={shape} fill={color} fillRule="evenodd" />
    </svg>
  );
}

export function MinimapLegend({ data }: { data: MinimapData }) {
  const rooms = visibleRooms(data);
  const knownRooms = rooms.filter(room => room.discovered).length;
  return (
    <aside className="run-map-legend" aria-label="Leyenda del mapa">
      <p>{knownRooms}/{data.rooms.length} salas descubiertas</p>
      <ul>
        <li><i className="map-key-player" aria-hidden="true" /> Tu posición</li>
        <li><i className="map-key-room map-key-current" aria-hidden="true" /> Sala actual</li>
        {rooms.some(room => room.status === 'cleared') && <li><i className="map-key-room map-room-cleared" aria-hidden="true" /> Despejada</li>}
        {rooms.some(room => room.status === 'active') && <li><i className="map-key-room map-room-active" aria-hidden="true" /> En combate</li>}
        {rooms.some(room => room.status === 'locked') && <li><i className="map-key-room map-room-locked" aria-hidden="true" /> Por explorar</li>}
        {(Object.keys(LANDMARKS) as Landmark[]).filter(kind => rooms.some(room =>
          kind === 'inscription' ? room.pendingInscription :
          kind === 'secret' ? room.revealedSecretEntrance : ROOM_MARKERS[room.kind] === kind,
        )).map(kind => <li key={kind}><LandmarkGlyph kind={kind} size={14} /> {LANDMARKS[kind].label}</li>)}
      </ul>
    </aside>
  );
}

export function MinimapView({ data, large = false }: { data: MinimapData; large?: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [{ width, height }, setSize] = useState({ width: 720, height: 360 });
  useEffect(() => {
    if (!large || typeof ResizeObserver === 'undefined' || !svgRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (width > 0 && height > 0) setSize(size => size.width === width && size.height === height ? size : { width, height });
    });
    observer.observe(svgRef.current);
    return () => observer.disconnect();
  }, [large]);

  const rooms = visibleRooms(data);
  const corridors = data.corridors.filter(corridor => corridor.discovered);
  const knownBounds: RoomBounds[] = [...rooms.map(room => room.bounds), ...corridors.map(corridor => corridor.bounds)];
  const minX = Math.min(data.player.x, ...knownBounds.map(bounds => bounds.x));
  const minY = Math.min(data.player.y, ...knownBounds.map(bounds => bounds.y));
  const maxX = Math.max(data.player.x, ...knownBounds.map(bounds => bounds.x + bounds.w));
  const maxY = Math.max(data.player.y, ...knownBounds.map(bounds => bounds.y + bounds.h));
  const worldW = Math.max(1, maxX - minX), worldH = Math.max(1, maxY - minY);
  const boxW = large ? width : 170, boxH = large ? height : 78;
  const pad = large ? 14 : 8;
  const scale = Math.max(.001, Math.min((boxW - pad * 2) / worldW, (boxH - pad * 2) / worldH));
  const tx = (x: number) => Math.round((boxW - worldW * scale) / 2 + (x - minX) * scale);
  const ty = (y: number) => Math.round((boxH - worldH * scale) / 2 + (y - minY) * scale);
  const pending = rooms.filter(room => room.pendingInscription).length;
  const revealed = rooms.filter(room => room.revealedSecretEntrance).length;
  const playerSize = large ? 7 : 5;
  const playerX = tx(data.player.x), playerY = ty(data.player.y);
  return (
    <svg ref={svgRef} width={boxW} height={boxH} className={large ? 'minimap-svg large' : 'minimap-svg'}
      viewBox={`0 0 ${boxW} ${boxH}`} role="img"
      aria-label={`Mapa de salas. Inscripciones pendientes en salas visitadas: ${pending}. Salas con acceso secreto descubierto: ${revealed}`}>
      {corridors.map((corridor, i) => <rect className="map-corridor" key={i} x={tx(corridor.bounds.x)} y={ty(corridor.bounds.y)}
        width={Math.max(2, Math.round(corridor.bounds.w * scale))} height={Math.max(2, Math.round(corridor.bounds.h * scale))} />)}
      {rooms.map(room => {
        const { bounds, status } = room;
        const x = tx(bounds.x), y = ty(bounds.y);
        const w = Math.max(4, Math.round(bounds.w * scale)), h = Math.max(4, Math.round(bounds.h * scale));
        const current = room.id === data.currentRoomId;
        const allMarkers = roomMarkers(room);
        const markers = allMarkers.slice(0, Math.floor(w / 6));
        const gap = Math.max(0, markers.length - 1) * 2;
        const size = Math.min(large ? 16 : 9, h - 2, Math.floor((w - gap - 2) / Math.max(1, markers.length)));
        const markerX = x + (w - size * markers.length - gap) / 2;
        const markerY = y + (h > size * 2 ? 2 : (h - size) / 2);
        return (
          <g key={room.id}>
            <title>{[room.label, ...allMarkers.map(kind => LANDMARKS[kind].label)].join(' · ')}</title>
            <rect className={`map-room map-room-${status}${current ? ' map-room-current' : ''}`}
              x={x + .5} y={y + .5} width={w - 1} height={h - 1} />
            {size >= 4 && markers.map((kind, i) => (
              <LandmarkGlyph key={kind} kind={kind} x={Math.round(markerX + i * (size + 2))} y={Math.round(markerY)} size={size} />
            ))}
          </g>
        );
      })}
      <rect className="map-player" x={playerX - (playerSize - 1) / 2} y={playerY - (playerSize - 1) / 2}
        width={playerSize} height={playerSize} transform={`rotate(45 ${playerX + .5} ${playerY + .5})`} />
    </svg>
  );
}
