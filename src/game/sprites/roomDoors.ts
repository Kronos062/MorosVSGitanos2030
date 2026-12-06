import type { RoomBounds } from '../types';

export interface RoomDoor {
  vertical: boolean;
  center: number;
  edge: number;
  width: number;
  open: boolean;
}

export function getRoomDoors(lane: RoomBounds, room: RoomBounds, open: boolean): RoomDoor[] {
  const vertical = lane.h > lane.w;
  const length = vertical ? lane.h : lane.w;
  const width = vertical ? lane.w : lane.h;
  const center = (vertical ? lane.x : lane.y) + width / 2;
  const start = vertical ? lane.y : lane.x;
  const roomNear = vertical ? room.y : room.x;
  const roomFar = roomNear + (vertical ? room.h : room.w);
  const sideStart = vertical ? room.x : room.y;
  if (center <= sideStart || center >= sideStart + (vertical ? room.w : room.h)) return [];
  const end = start + length;
  const doors: RoomDoor[] = [];
  if (start < roomNear && end >= roomNear) doors.push({ vertical, center, edge: roomNear, width, open });
  if (end > roomFar && start <= roomFar) doors.push({ vertical, center, edge: roomFar, width, open });
  return doors;
}

export function mergeRoomDoor(previous: RoomDoor | undefined, door: RoomDoor): RoomDoor {
  if (!previous) return door;
  if (previous.open !== door.open) return previous.open ? previous : door;
  return previous.width >= door.width ? previous : door;
}

export function drawRoomDoor(ctx: CanvasRenderingContext2D, { vertical, center, edge, width, open }: RoomDoor) {
  ctx.save();
  ctx.translate(Math.round(vertical ? center : edge), Math.round(vertical ? edge : center));
  if (!vertical) ctx.rotate(Math.PI / 2);
  const half = Math.floor(width / 2);
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  rect('#302d31', -half, -6, half * 2, 12);
  rect('#928371', -half, -4, half * 2, 7);
  rect('#b7a387', -half, -4, half * 2, 2);
  for (const x of [-half, half - 10]) {
    rect('#2d2c33', x - 2, -14, 14, 28);
    rect('#776453', x, -12, 10, 24);
    rect('#a88a65', x, -12, 10, 4);
    rect('#dac696', x + 2, -10, 6, 2);
    rect(open ? '#98b895' : '#d5b47b', x + 2, 2, 6, 4);
  }
  if (!open) {
    rect('#292835', -half + 10, -8, half * 2 - 20, 16);
    rect('#6d6260', -half + 10, -6, half * 2 - 20, 3);
    rect('#564c4e', -half + 10, 3, half * 2 - 20, 3);
    for (let x = -half + 14; x < half - 13; x += 10) {
      rect('#8d7f6f', x, -7, 3, 14);
      rect('#c0ad86', x, -6, 3, 2);
    }
    rect('#ad895d', -4, -3, 8, 8);
    rect('#342d32', -1, 0, 2, 3);
  }
  ctx.restore();
}

export function drawHostileShot(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  const radius = Math.max(4, Math.round(size));
  const px = Math.round(x);
  const py = Math.round(y);
  ctx.fillStyle = '#302335';
  ctx.fillRect(px - radius, py - radius + 2, radius * 2, radius * 2 - 4);
  ctx.fillRect(px - radius + 2, py - radius, radius * 2 - 4, radius * 2);
  ctx.fillStyle = color;
  ctx.fillRect(px - radius + 2, py - radius + 2, radius * 2 - 4, radius * 2 - 4);
  ctx.fillStyle = '#fff3d8';
  ctx.fillRect(px - 1, py - 2, 3, 3);
}
