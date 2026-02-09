import { describe, expect, it } from 'vitest';

import type { UserAnswerMap, UserProfile, ValueCardQuestion } from '../types/domain';
import {
  buildMatchResult,
  calculateCardScore,
  rankMatches,
  resolveMatchWeights,
} from './matching';

const me: UserProfile = {
  id: 'me',
  name: 'A',
  age: 28,
  city: '上海',
  gender: 'female',
  goal: 'long_term',
  bio: '',
  tags: ['长期关系', '沟通坦诚'],
};

const c1: UserProfile = {
  id: 'u_1',
  name: 'B',
  age: 29,
  city: '上海',
  gender: 'male',
  goal: 'long_term',
  bio: '',
  tags: ['长期关系', '沟通坦诚'],
};

const c2: UserProfile = {
  id: 'u_2',
  name: 'C',
  age: 33,
  city: '北京',
  gender: 'male',
  goal: 'friendship',
  bio: '',
  tags: ['轻社交'],
};

const questions: ValueCardQuestion[] = [
  {
    id: 'q_1',
    dimension: 'love',
    prompt: 'Q1',
    options: [
      { id: 'a', label: 'A', order: 0 },
      { id: 'b', label: 'B', order: 1 },
      { id: 'c', label: 'C', order: 2 },
    ],
  },
];

describe('matching weights', () => {
  it('changes weight by answered count', () => {
    expect(resolveMatchWeights(2)).toEqual({ baseWeight: 0.8, cardWeight: 0.2 });
    expect(resolveMatchWeights(8)).toEqual({ baseWeight: 0.5, cardWeight: 0.5 });
    expect(resolveMatchWeights(25)).toEqual({ baseWeight: 0.3, cardWeight: 0.7 });
  });
});

describe('card scoring', () => {
  it('returns neutral score when there are no shared questions', () => {
    const score = calculateCardScore(questions, {}, { q_other: 'a' });
    expect(score.score).toBe(50);
    expect(score.sharedQuestionCount).toBe(0);
  });

  it('marks soul match when same answers exist', () => {
    const userAnswers: UserAnswerMap = {
      q_1: {
        questionId: 'q_1',
        optionId: 'a',
        answeredAt: new Date().toISOString(),
      },
    };

    const result = buildMatchResult({
      me,
      candidate: c1,
      questions,
      userAnswers,
      candidateAnswers: { q_1: 'a' },
    });

    expect(result.type).toBe('soul');
    expect(result.sameAnswerCount).toBe(1);
  });
});

describe('match ranking', () => {
  it('sorts higher score first', () => {
    const userAnswers: UserAnswerMap = {
      q_1: {
        questionId: 'q_1',
        optionId: 'a',
        answeredAt: new Date().toISOString(),
      },
    };

    const results = rankMatches({
      me,
      candidates: [c2, c1],
      questions,
      userAnswers,
      candidateAnswerBook: {
        u_1: { q_1: 'a' },
        u_2: { q_1: 'c' },
      },
    });

    expect(results[0].userId).toBe('u_1');
    expect(results[0].percent).toBeGreaterThan(results[1].percent);
  });
});
