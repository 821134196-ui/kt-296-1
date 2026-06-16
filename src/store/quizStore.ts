import { create } from 'zustand';
import type {
  QuizSession,
  QuizStats,
  QuizSettings,
  QuizQuestion,
  QuizAnswer
} from '../types/quiz';
import {
  DEFAULT_QUIZ_SETTINGS,
  generateQuizQuestions
} from '../data/quizData';
import { getOrganById } from '../data/organs';

interface QuizState {
  isActive: boolean;
  settings: QuizSettings;
  session: QuizSession | null;
  stats: QuizStats | null;
  showHint: boolean;
  showExplanation: boolean;
  lastAnswerCorrect: boolean | null;
  questionStartTime: number;
  isPaused: boolean;
  quizMode: 'idle' | 'active' | 'finished' | 'review';
  hideOrganNames: boolean;
}

interface QuizActions {
  startQuiz: (settings?: Partial<QuizSettings>) => void;
  submitAnswer: (organId: string) => boolean;
  endQuiz: () => void;
  resetQuiz: () => void;
  useHint: () => void;
  skipQuestion: () => void;
  showNextQuestion: () => void;
  togglePause: () => void;
  updateSettings: (settings: Partial<QuizSettings>) => void;
  toggleHideOrganNames: () => void;
  getCurrentQuestion: () => QuizQuestion | null;
  calculateStats: () => QuizStats;
  getWrongAnswers: () => QuizAnswer[];
}

const initialStats: QuizStats = {
  totalAttempts: 0,
  correctCount: 0,
  wrongCount: 0,
  accuracy: 0,
  averageTime: 0,
  totalTime: 0,
  score: 0,
  maxScore: 0,
  wrongOrgans: [],
  weakSystems: [],
  streak: 0,
  bestStreak: 0,
  grade: 'F'
};

export const useQuizStore = create<QuizState & QuizActions>((set, get) => ({
  isActive: false,
  settings: { ...DEFAULT_QUIZ_SETTINGS },
  session: null,
  stats: null,
  showHint: false,
  showExplanation: false,
  lastAnswerCorrect: null,
  questionStartTime: 0,
  isPaused: false,
  quizMode: 'idle',
  hideOrganNames: true,

  startQuiz: (settings) => {
    const mergedSettings = { ...DEFAULT_QUIZ_SETTINGS, ...settings };
    const questions = generateQuizQuestions(
      mergedSettings.questionCount,
      mergedSettings.difficulty,
      mergedSettings.systemFilter
    );

    if (questions.length === 0) {
      console.warn('No questions available for the selected criteria');
      return;
    }

    const session: QuizSession = {
      id: `quiz-${Date.now()}`,
      mode: mergedSettings.mode,
      questions,
      currentIndex: 0,
      currentQuestionIndex: 0,
      hintsUsed: 0,
      answers: {},
      startTime: Date.now(),
      totalTime: mergedSettings.timeLimit,
      timeRemaining: mergedSettings.timeLimit,
      score: 0,
      totalQuestions: questions.length,
      difficulty: mergedSettings.difficulty,
      systemFilter: mergedSettings.systemFilter,
      isPaused: false
    };

    set({
      isActive: true,
      session,
      settings: mergedSettings,
      stats: { ...initialStats, maxScore: questions.reduce((acc, q) => acc + q.points, 0) },
      showHint: false,
      showExplanation: false,
      lastAnswerCorrect: null,
      questionStartTime: Date.now(),
      isPaused: false,
      quizMode: 'active',
      hideOrganNames: true
    });
  },

  submitAnswer: (organId) => {
    const { session, settings, questionStartTime, stats } = get();
    if (!session || session.currentIndex >= session.questions.length) return false;

    const currentQuestion = session.questions[session.currentIndex];
    const isCorrect = organId === currentQuestion.correctOrganId;
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    const answer: QuizAnswer = {
      questionId: currentQuestion.id,
      correct: isCorrect,
      userAnswer: organId,
      timeSpent,
      timestamp: Date.now(),
      usedHint: get().showHint
    };

    const newAnswers = { ...session.answers, [currentQuestion.id]: answer };
    const newScore = isCorrect
      ? session.score + currentQuestion.points
      : session.score;

    const correctOrgan = getOrganById(currentQuestion.correctOrganId);
    const newWrongOrgans = isCorrect
      ? stats!.wrongOrgans
      : [...stats!.wrongOrgans, currentQuestion.correctOrganId];

    const newStreak = isCorrect ? stats!.streak + 1 : 0;
    const newBestStreak = Math.max(stats!.bestStreak, newStreak);

    set((state) => ({
      session: {
        ...session!,
        answers: newAnswers,
        score: newScore
      },
      stats: {
        ...state.stats!,
        totalAttempts: state.stats!.totalAttempts + 1,
        correctCount: state.stats!.correctCount + (isCorrect ? 1 : 0),
        wrongCount: state.stats!.wrongCount + (isCorrect ? 0 : 1),
        score: newScore,
        wrongOrgans: newWrongOrgans,
        streak: newStreak,
        bestStreak: newBestStreak,
        accuracy:
          (state.stats!.correctCount + (isCorrect ? 1 : 0)) /
          (state.stats!.totalAttempts + 1) || 0
      },
      lastAnswerCorrect: isCorrect,
      showExplanation: settings.showExplanations,
      showHint: false
    }));

    return isCorrect;
  },

  endQuiz: () => {
    const { session, stats } = get();
    if (!session || !stats) return;

    const totalTime = Math.floor((Date.now() - session.startTime) / 1000);
    const answeredCount = Object.keys(session.answers).length;
    const totalTimeSpent = Object.values(session.answers).reduce(
      (acc, a) => acc + a.timeSpent,
      0
    );

    const systemWrongCounts: Record<string, number> = {};
    stats.wrongOrgans.forEach((organId) => {
      const organ = getOrganById(organId);
      if (organ) {
        systemWrongCounts[organ.systemId] =
          (systemWrongCounts[organ.systemId] || 0) + 1;
      }
    });

    const weakSystems = Object.entries(systemWrongCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([systemId]) => systemId);

    set({
      stats: {
        ...stats,
        totalTime,
        averageTime: answeredCount > 0 ? totalTimeSpent / answeredCount : 0,
        weakSystems
      },
      session: { ...session, endTime: Date.now() },
      isActive: false,
      quizMode: 'finished'
    });
  },

  resetQuiz: () =>
    set({
      isActive: false,
      session: null,
      stats: null,
      showHint: false,
      showExplanation: false,
      lastAnswerCorrect: null,
      questionStartTime: 0,
      isPaused: false,
      quizMode: 'idle',
      hideOrganNames: true
    }),

  useHint: () =>
    set({ showHint: true }),

  skipQuestion: () => {
    const { session } = get();
    if (!session) return;

    const nextIndex = session.currentIndex + 1;
    if (nextIndex >= session.questions.length) {
      get().endQuiz();
    } else {
      set({
        session: { ...session, currentIndex: nextIndex },
        showHint: false,
        showExplanation: false,
        lastAnswerCorrect: null,
        questionStartTime: Date.now()
      });
    }
  },

  showNextQuestion: () => {
    const { session } = get();
    if (!session) return;

    const nextIndex = session.currentIndex + 1;
    if (nextIndex >= session.questions.length) {
      get().endQuiz();
    } else {
      set({
        session: { ...session, currentIndex: nextIndex },
        showHint: false,
        showExplanation: false,
        lastAnswerCorrect: null,
        questionStartTime: Date.now()
      });
    }
  },

  togglePause: () =>
    set((state) => ({
      isPaused: !state.isPaused,
      session: state.session
        ? { ...state.session, isPaused: !state.isPaused }
        : null
    })),

  updateSettings: (settings) =>
    set((state) => ({
      settings: { ...state.settings, ...settings }
    })),

  toggleHideOrganNames: () =>
    set((state) => ({ hideOrganNames: !state.hideOrganNames })),

  getCurrentQuestion: () => {
    const { session } = get();
    if (!session || session.currentIndex >= session.questions.length) return null;
    return session.questions[session.currentIndex];
  },

  calculateStats: () => {
    const { session, stats } = get();
    if (!session || !stats) return initialStats;

    const answers = Object.values(session.answers);
    const correctCount = answers.filter((a) => a.correct).length;
    const totalTime = Math.floor((Date.now() - session.startTime) / 1000);
    const totalTimeSpent = answers.reduce((acc, a) => acc + a.timeSpent, 0);

    return {
      ...stats,
      totalAttempts: answers.length,
      correctCount,
      wrongCount: answers.length - correctCount,
      accuracy: answers.length > 0 ? correctCount / answers.length : 0,
      averageTime: answers.length > 0 ? totalTimeSpent / answers.length : 0,
      totalTime
    };
  },

  getWrongAnswers: () => {
    const { session } = get();
    if (!session) return [];
    return Object.values(session.answers).filter((a) => !a.correct);
  }
}));
