export const DEFAULT_ANSWER_MODE = 15;
export const MIN_ANSWER_MODE = 0;
export const MAX_ANSWER_MODE = 99;

export function normalizeAnswerMode(value?: number | null): number {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return DEFAULT_ANSWER_MODE;
  }

  return Math.min(MAX_ANSWER_MODE, Math.max(MIN_ANSWER_MODE, Math.round(value)));
}

export function shouldTriggerCard(swipesSinceLastCard: number, mode: number): boolean {
  if (mode === 0) {
    return true;
  }

  return swipesSinceLastCard >= mode;
}
