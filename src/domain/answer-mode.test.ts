import { describe, expect, it } from 'vitest';

import {
  DEFAULT_ANSWER_MODE,
  MAX_ANSWER_MODE,
  MIN_ANSWER_MODE,
  normalizeAnswerMode,
  shouldTriggerCard,
} from './answer-mode';

describe('answer mode', () => {
  it('normalizes invalid values to default', () => {
    expect(normalizeAnswerMode(undefined)).toBe(DEFAULT_ANSWER_MODE);
    expect(normalizeAnswerMode(null)).toBe(DEFAULT_ANSWER_MODE);
    expect(normalizeAnswerMode(Number.NaN)).toBe(DEFAULT_ANSWER_MODE);
  });

  it('clamps values into 0-99 range', () => {
    expect(normalizeAnswerMode(-3)).toBe(MIN_ANSWER_MODE);
    expect(normalizeAnswerMode(120)).toBe(MAX_ANSWER_MODE);
    expect(normalizeAnswerMode(17.6)).toBe(18);
  });

  it('triggers question by mode rules', () => {
    expect(shouldTriggerCard(3, 0)).toBe(true);
    expect(shouldTriggerCard(14, 15)).toBe(false);
    expect(shouldTriggerCard(15, 15)).toBe(true);
  });
});
