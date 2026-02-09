export const MAX_HP = 100;
export const DEFAULT_BOMB_DAMAGE = 25;

export interface BombResult {
  hp: number;
  muted: boolean;
}

export function applyBomb(currentHp: number, damage = DEFAULT_BOMB_DAMAGE): BombResult {
  const safeHp = Math.max(0, Math.round(currentHp));
  const safeDamage = Math.max(0, Math.round(damage));
  const hp = Math.max(0, safeHp - safeDamage);

  return {
    hp,
    muted: hp === 0,
  };
}
