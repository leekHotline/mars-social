import type {
  CandidateAnswerBook,
  MatchResult,
  UserAnswerMap,
  UserProfile,
  ValueCardQuestion,
} from '../types/domain';

interface MatchWeight {
  baseWeight: number;
  cardWeight: number;
}

interface CardScore {
  score: number;
  sharedQuestionCount: number;
  sameAnswerCount: number;
}

const NEUTRAL_CARD_SCORE = 50;

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function intersectionCount(left: string[], right: string[]): number {
  return left.filter((item) => right.includes(item)).length;
}

function getOptionOrder(question: ValueCardQuestion, optionId: string): number | null {
  const option = question.options.find((item) => item.id === optionId);
  return option ? option.order : null;
}

export function resolveMatchWeights(answeredCount: number): MatchWeight {
  if (answeredCount <= 5) {
    return {
      baseWeight: 0.8,
      cardWeight: 0.2,
    };
  }

  if (answeredCount <= 20) {
    return {
      baseWeight: 0.5,
      cardWeight: 0.5,
    };
  }

  return {
    baseWeight: 0.3,
    cardWeight: 0.7,
  };
}

export function calculateBaseScore(me: UserProfile, candidate: UserProfile): number {
  const ageDistance = Math.abs(me.age - candidate.age);
  const ageScore = Math.max(0, 100 - ageDistance * 6);
  const cityScore = me.city === candidate.city ? 100 : 70;
  const sharedTagCount = intersectionCount(me.tags, candidate.tags);
  const tagScore = Math.min(100, 30 + (sharedTagCount / Math.max(me.tags.length, 1)) * 70);

  return clampScore(ageScore * 0.35 + cityScore * 0.35 + tagScore * 0.3);
}

export function calculateCardScore(
  questions: ValueCardQuestion[],
  userAnswers: UserAnswerMap,
  candidateAnswers: Record<string, string>
): CardScore {
  const questionMap = new Map(questions.map((question) => [question.id, question]));
  const scoreCollection: number[] = [];
  let sharedQuestionCount = 0;
  let sameAnswerCount = 0;

  Object.entries(userAnswers).forEach(([questionId, answerRecord]) => {
    const candidateOptionId = candidateAnswers[questionId];
    if (!candidateOptionId) {
      return;
    }

    const question = questionMap.get(questionId);
    if (!question) {
      return;
    }

    const userOrder = getOptionOrder(question, answerRecord.optionId);
    const candidateOrder = getOptionOrder(question, candidateOptionId);
    if (userOrder === null || candidateOrder === null) {
      return;
    }

    const distance = Math.abs(userOrder - candidateOrder);
    const score = distance === 0 ? 100 : distance === 1 ? 60 : 20;
    if (distance === 0) {
      sameAnswerCount += 1;
    }

    sharedQuestionCount += 1;
    scoreCollection.push(score);
  });

  if (scoreCollection.length === 0) {
    return {
      score: NEUTRAL_CARD_SCORE,
      sharedQuestionCount: 0,
      sameAnswerCount: 0,
    };
  }

  const total = scoreCollection.reduce((sum, current) => sum + current, 0);
  return {
    score: clampScore(total / scoreCollection.length),
    sharedQuestionCount,
    sameAnswerCount,
  };
}

export function buildMatchResult(params: {
  me: UserProfile;
  candidate: UserProfile;
  questions: ValueCardQuestion[];
  userAnswers: UserAnswerMap;
  candidateAnswers: Record<string, string>;
}): MatchResult {
  const { me, candidate, questions, userAnswers, candidateAnswers } = params;
  const answeredCount = Object.keys(userAnswers).length;
  const weights = resolveMatchWeights(answeredCount);
  const baseScore = calculateBaseScore(me, candidate);
  const cardScore = calculateCardScore(questions, userAnswers, candidateAnswers);
  const percent = clampScore(baseScore * weights.baseWeight + cardScore.score * weights.cardWeight);

  return {
    userId: candidate.id,
    percent,
    baseScore,
    cardScore: cardScore.score,
    sharedQuestionCount: cardScore.sharedQuestionCount,
    sameAnswerCount: cardScore.sameAnswerCount,
    type: cardScore.sameAnswerCount > 0 ? 'soul' : 'normal',
  };
}

export function rankMatches(params: {
  me: UserProfile;
  candidates: UserProfile[];
  questions: ValueCardQuestion[];
  userAnswers: UserAnswerMap;
  candidateAnswerBook: CandidateAnswerBook;
}): MatchResult[] {
  const { me, candidates, questions, userAnswers, candidateAnswerBook } = params;

  return candidates
    .map((candidate) =>
      buildMatchResult({
        me,
        candidate,
        questions,
        userAnswers,
        candidateAnswers: candidateAnswerBook[candidate.id] ?? {},
      })
    )
    .sort((left, right) => right.percent - left.percent);
}
