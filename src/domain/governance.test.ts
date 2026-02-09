import { describe, expect, it } from 'vitest';

import { applyBomb, DEFAULT_BOMB_DAMAGE } from './governance';

describe('governance bomb', () => {
  it('reduces hp by default damage', () => {
    const result = applyBomb(100);
    expect(result.hp).toBe(100 - DEFAULT_BOMB_DAMAGE);
    expect(result.muted).toBe(false);
  });

  it('mutes user when hp reaches zero', () => {
    const result = applyBomb(20, 25);
    expect(result.hp).toBe(0);
    expect(result.muted).toBe(true);
  });

  it('handles invalid hp values safely', () => {
    expect(applyBomb(-10, 5).hp).toBe(0);
    expect(applyBomb(10, -20).hp).toBe(10);
  });
});
