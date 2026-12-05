export interface Point { x: number; y: number }
export interface Viewport { width: number; height: number }
export const BUBBLE_SIZE = 60
const GAP = 12
export function clampBubble(point: Point, viewport: Viewport): Point {
  return {
    x: Math.max(GAP, Math.min(point.x, Math.max(GAP, viewport.width - BUBBLE_SIZE - GAP))),
    y: Math.max(GAP, Math.min(point.y, Math.max(GAP, viewport.height - BUBBLE_SIZE - GAP))),
  }
}
export function panelPosition(point: Point, viewport: Viewport) {
  const width = Math.min(380, Math.max(240, viewport.width - GAP * 2))
  const height = Math.min(520, Math.max(200, viewport.height - GAP * 2))
  const x = Math.max(GAP, Math.min(point.x + BUBBLE_SIZE - width, viewport.width - width - GAP))
  let y = point.y - height - GAP
  if (y < GAP) y = point.y + BUBBLE_SIZE + GAP
  y = Math.max(GAP, Math.min(y, viewport.height - height - GAP))
  return { x, y, width, height }
}
