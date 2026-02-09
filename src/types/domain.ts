export type Gender = 'male' | 'female' | 'nonbinary';

export type RelationshipGoal = 'long_term' | 'friendship';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  city: string;
  gender: Gender;
  goal: RelationshipGoal;
  bio: string;
  tags: string[];
}

export type ValueDimension = 'love' | 'money' | 'career' | 'family';

export interface ValueCardOption {
  id: string;
  label: string;
  order: number;
}

export interface ValueCardQuestion {
  id: string;
  dimension: ValueDimension;
  prompt: string;
  options: ValueCardOption[];
}

export interface UserAnswerRecord {
  questionId: string;
  optionId: string;
  customThought?: string;
  answeredAt: string;
}

export type UserAnswerMap = Record<string, UserAnswerRecord>;

export type CandidateAnswerBook = Record<string, Record<string, string>>;

export type MatchType = 'soul' | 'normal';

export interface MatchResult {
  userId: string;
  percent: number;
  type: MatchType;
  sharedQuestionCount: number;
  sameAnswerCount: number;
  baseScore: number;
  cardScore: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  sender: 'me' | 'them' | 'system';
  text: string;
  createdAt: string;
}
