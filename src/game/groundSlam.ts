import type { Vec2 } from './types';

export interface GroundSlamPattern {
  radius: number;
  windup: number;
  recovery: number;
}

export interface GroundSlam extends Vec2 {
  pattern: GroundSlamPattern;
  remaining: number;
}

export interface GroundSlamImpact extends Vec2 {
  radius: number;
  startedAt: number;
}

export const GROUND_SLAM_IMPACT_SECONDS = .42;

export function beginGroundSlam(origin: Vec2, pattern: GroundSlamPattern): GroundSlam {
  return { x: origin.x, y: origin.y, pattern, remaining: pattern.windup };
}

export function groundSlamContains(slam: GroundSlam, point: Vec2) {
  return Math.hypot(point.x - slam.x, point.y - slam.y) <= slam.pattern.radius;
}
