import { describe, expect, it } from 'vitest'
import { clampBubble, panelPosition } from '../src/chat/bubblePosition'

describe('chat bubble placement', () => {
  it('clamps a dragged bubble inside the viewport', () => {
    expect(clampBubble({ x: -300, y: 9999 }, { width: 1440, height: 900 })).toEqual({ x: 12, y: 828 })
  })
  it.each([{x:0,y:0}, {x:1400,y:860}, {x:700,y:400}])('keeps the chat panel reachable at %o', (point) => {
    const panel=panelPosition(point,{width:1440,height:900})
    expect(panel.x).toBeGreaterThanOrEqual(12)
    expect(panel.y).toBeGreaterThanOrEqual(12)
    expect(panel.x+panel.width).toBeLessThanOrEqual(1428)
    expect(panel.y+panel.height).toBeLessThanOrEqual(888)
  })
})
