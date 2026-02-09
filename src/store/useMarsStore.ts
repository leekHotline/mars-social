import { create } from 'zustand';

import {
  CANDIDATE_ANSWER_BOOK,
  CANDIDATE_PROFILES,
  DEFAULT_ME_PROFILE,
  VALUE_CARD_QUESTIONS,
} from '../data/mock';
import { DEFAULT_ANSWER_MODE, normalizeAnswerMode, shouldTriggerCard } from '../domain/answer-mode';
import { applyBomb, MAX_HP } from '../domain/governance';
import { rankMatches } from '../domain/matching';
import type {
  ChatMessage,
  MatchResult,
  UserAnswerMap,
  UserProfile,
  ValueCardQuestion,
} from '../types/domain';

interface MarsStoreState {
  me: UserProfile;
  candidates: UserProfile[];
  questions: ValueCardQuestion[];
  answerMode: number;
  swipesSinceLastCard: number;
  discoverIndex: number;
  pendingQuestionId: string | null;
  askedQuestionIds: string[];
  userAnswers: UserAnswerMap;
  likedUserIds: string[];
  matches: MatchResult[];
  selectedChatUserId: string | null;
  chatsByUserId: Record<string, ChatMessage[]>;
  hpByUserId: Record<string, number>;
  mutedByUserId: Record<string, boolean>;
  setAnswerMode: (mode: number) => void;
  swipeCurrent: (liked: boolean) => void;
  answerPendingQuestion: (optionId: string, customThought?: string) => void;
  setSelectedChatUser: (userId: string) => void;
  sendMessage: (userId: string, text: string) => void;
  simulateIncomingMessage: (userId: string, text: string) => void;
  throwBomb: (userId: string) => void;
}

function createMessage(userId: string, sender: ChatMessage['sender'], text: string): ChatMessage {
  return {
    id: `${sender}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
    userId,
    sender,
    text,
    createdAt: new Date().toISOString(),
  };
}

function createInitialHpMap(candidates: UserProfile[]): Record<string, number> {
  return candidates.reduce<Record<string, number>>((accumulator, candidate) => {
    if (candidate.gender === 'male') {
      accumulator[candidate.id] = MAX_HP;
    }

    return accumulator;
  }, {});
}

function createInitialMuteMap(candidates: UserProfile[]): Record<string, boolean> {
  return candidates.reduce<Record<string, boolean>>((accumulator, candidate) => {
    if (candidate.gender === 'male') {
      accumulator[candidate.id] = false;
    }

    return accumulator;
  }, {});
}

function getNextQuestionId(askedQuestionIds: string[]): string | null {
  const nextQuestion = VALUE_CARD_QUESTIONS.find(
    (question) => !askedQuestionIds.includes(question.id)
  );

  return nextQuestion ? nextQuestion.id : null;
}

function computeMatches(params: {
  me: UserProfile;
  candidates: UserProfile[];
  likedUserIds: string[];
  userAnswers: UserAnswerMap;
}): MatchResult[] {
  const likedCandidates = params.candidates.filter((candidate) =>
    params.likedUserIds.includes(candidate.id)
  );

  return rankMatches({
    me: params.me,
    candidates: likedCandidates,
    questions: VALUE_CARD_QUESTIONS,
    userAnswers: params.userAnswers,
    candidateAnswerBook: CANDIDATE_ANSWER_BOOK,
  });
}

export const useMarsStore = create<MarsStoreState>((set) => ({
  me: DEFAULT_ME_PROFILE,
  candidates: CANDIDATE_PROFILES,
  questions: VALUE_CARD_QUESTIONS,
  answerMode: DEFAULT_ANSWER_MODE,
  swipesSinceLastCard: 0,
  discoverIndex: 0,
  pendingQuestionId: null,
  askedQuestionIds: [],
  userAnswers: {},
  likedUserIds: [],
  matches: [],
  selectedChatUserId: null,
  chatsByUserId: {},
  hpByUserId: createInitialHpMap(CANDIDATE_PROFILES),
  mutedByUserId: createInitialMuteMap(CANDIDATE_PROFILES),

  setAnswerMode: (mode) =>
    set((state) => {
      const answerMode = normalizeAnswerMode(mode);
      const pendingQuestionId =
        answerMode === 0 ? state.pendingQuestionId ?? getNextQuestionId(state.askedQuestionIds) : state.pendingQuestionId;

      return {
        answerMode,
        pendingQuestionId,
      };
    }),

  swipeCurrent: (liked) =>
    set((state) => {
      if (state.pendingQuestionId || state.candidates.length === 0) {
        return state;
      }

      const candidate = state.candidates[state.discoverIndex % state.candidates.length];
      const likedUserIds =
        liked && !state.likedUserIds.includes(candidate.id)
          ? [...state.likedUserIds, candidate.id]
          : state.likedUserIds;
      const nextSwipeCount = state.swipesSinceLastCard + 1;
      const triggerCard = shouldTriggerCard(nextSwipeCount, state.answerMode);
      const nextQuestionId = triggerCard ? getNextQuestionId(state.askedQuestionIds) : null;
      const swipesSinceLastCard = triggerCard && !nextQuestionId ? 0 : nextSwipeCount;
      const matches = computeMatches({
        me: state.me,
        candidates: state.candidates,
        likedUserIds,
        userAnswers: state.userAnswers,
      });

      return {
        discoverIndex: state.discoverIndex + 1,
        likedUserIds,
        swipesSinceLastCard,
        pendingQuestionId: nextQuestionId,
        matches,
        selectedChatUserId: state.selectedChatUserId ?? likedUserIds[0] ?? null,
      };
    }),

  answerPendingQuestion: (optionId, customThought) =>
    set((state) => {
      if (!state.pendingQuestionId) {
        return state;
      }

      const questionId = state.pendingQuestionId;
      const answerRecord = {
        questionId,
        optionId,
        answeredAt: new Date().toISOString(),
        customThought: customThought?.trim() ? customThought.trim() : undefined,
      };
      const userAnswers = {
        ...state.userAnswers,
        [questionId]: answerRecord,
      };
      const askedQuestionIds = state.askedQuestionIds.includes(questionId)
        ? state.askedQuestionIds
        : [...state.askedQuestionIds, questionId];
      const matches = computeMatches({
        me: state.me,
        candidates: state.candidates,
        likedUserIds: state.likedUserIds,
        userAnswers,
      });

      return {
        userAnswers,
        askedQuestionIds,
        pendingQuestionId: null,
        swipesSinceLastCard: 0,
        matches,
      };
    }),

  setSelectedChatUser: (userId) =>
    set((state) => {
      if (!state.likedUserIds.includes(userId)) {
        return state;
      }

      return {
        selectedChatUserId: userId,
      };
    }),

  sendMessage: (userId, text) =>
    set((state) => {
      if (!userId || !text.trim()) {
        return state;
      }

      const current = state.chatsByUserId[userId] ?? [];
      return {
        chatsByUserId: {
          ...state.chatsByUserId,
          [userId]: [...current, createMessage(userId, 'me', text.trim())],
        },
      };
    }),

  simulateIncomingMessage: (userId, text) =>
    set((state) => {
      if (!userId || !text.trim()) {
        return state;
      }

      if (state.mutedByUserId[userId]) {
        return state;
      }

      const current = state.chatsByUserId[userId] ?? [];
      return {
        chatsByUserId: {
          ...state.chatsByUserId,
          [userId]: [...current, createMessage(userId, 'them', text.trim())],
        },
      };
    }),

  throwBomb: (userId) =>
    set((state) => {
      if (!(userId in state.hpByUserId)) {
        return state;
      }

      const currentHp = state.hpByUserId[userId];
      const result = applyBomb(currentHp);
      const hpByUserId = {
        ...state.hpByUserId,
        [userId]: result.hp,
      };
      const mutedByUserId = {
        ...state.mutedByUserId,
        [userId]: result.muted,
      };

      if (!result.muted) {
        return {
          hpByUserId,
          mutedByUserId,
        };
      }

      const currentMessages = state.chatsByUserId[userId] ?? [];
      return {
        hpByUserId,
        mutedByUserId,
        chatsByUserId: {
          ...state.chatsByUserId,
          [userId]: [
            ...currentMessages,
            createMessage(userId, 'system', '系统提示：该用户血条归零，已被临时禁言。'),
          ],
        },
      };
    }),
}));
