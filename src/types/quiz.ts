export type QuizQuestionType = 'identify-organ' | 'name-to-location' | 'latin-to-name' | 'function-to-organ';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type QuizMode = 'practice' | 'timed' | 'challenge';

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  question: string;
  description?: string;
  correctOrganId: string;
  options?: string[];
  difficulty: QuizDifficulty;
  hint?: string;
  explanation: string;
  imageUrl?: string;
  timeLimit?: number;
  points: number;
  systemIds?: string[];
}

export interface QuizAnswer {
  questionId: string;
  correct: boolean;
  userAnswer: string;
  timeSpent: number;
  timestamp: number;
  usedHint: boolean;
}

export interface QuizSession {
  id: string;
  mode: QuizMode;
  questions: QuizQuestion[];
  currentIndex: number;
  currentQuestionIndex: number;
  hintsUsed: number;
  answers: Record<string, QuizAnswer>;
  startTime: number;
  endTime?: number;
  totalTime: number;
  timeRemaining: number;
  score: number;
  totalQuestions: number;
  difficulty: QuizDifficulty;
  systemFilter?: string[];
  isPaused: boolean;
}

export interface QuizStats {
  totalAttempts: number;
  correctCount: number;
  wrongCount: number;
  accuracy: number;
  averageTime: number;
  totalTime: number;
  score: number;
  maxScore: number;
  wrongOrgans: string[];
  weakSystems: string[];
  streak: number;
  bestStreak: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface QuizSettings {
  mode: QuizMode;
  questionCount: number;
  difficulty: QuizDifficulty;
  timeLimit: number;
  timePerQuestion: number;
  showHints: boolean;
  showExplanations: boolean;
  systemFilter: string[];
  randomize: boolean;
  questionTypes: QuizQuestionType[];
  maxHints: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  accuracy: number;
  time: number;
  difficulty: QuizDifficulty;
  timestamp: number;
}
