import type {
  QuizSession,
  QuizStats,
  QuizSettings,
  QuizQuestion,
  QuizAnswer
} from '../types/quiz';
import { useQuizStore, useSelectionStore, useSystemStore } from '../store';
import { getOrganById, getOrgansBySystem } from '../data/organs';
import { generateQuizQuestions } from '../data/quizData';

class QuizManager {
  private timerInterval: number | null;
  private onQuestionChange: ((question: QuizQuestion | null) => void) | null;
  private onQuizEnd: ((stats: QuizStats) => void) | null;

  constructor() {
    this.timerInterval = null;
    this.onQuestionChange = null;
    this.onQuizEnd = null;
  }

  startQuiz(settings?: Partial<QuizSettings>): void {
    useQuizStore.getState().startQuiz(settings);
    this.startTimer();
    this.notifyQuestionChange();
  }

  private startTimer(): void {
    this.stopTimer();
    this.timerInterval = window.setInterval(() => {
      const { session, isPaused, isActive } = useQuizStore.getState();

      if (!session || !isActive || isPaused) return;

      const newTimeRemaining = Math.max(0, session.timeRemaining - 1);
      const updatedSession = { ...session, timeRemaining: newTimeRemaining };

      useQuizStore.setState({ session: updatedSession });

      if (newTimeRemaining <= 0) {
        this.endQuiz();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  submitAnswer(organId: string): boolean {
    const isCorrect = useQuizStore.getState().submitAnswer(organId);

    setTimeout(() => {
      const { session } = useQuizStore.getState();
      if (session && session.currentIndex < session.totalQuestions - 1) {
        useQuizStore.getState().showNextQuestion();
        this.notifyQuestionChange();
      } else {
        this.endQuiz();
      }
    }, isCorrect ? 1000 : 2500);

    return isCorrect;
  }

  endQuiz(): void {
    this.stopTimer();
    useQuizStore.getState().endQuiz();
    const stats = useQuizStore.getState().stats;
    if (stats && this.onQuizEnd) {
      this.onQuizEnd(stats);
    }
  }

  resetQuiz(): void {
    this.stopTimer();
    useQuizStore.getState().resetQuiz();
    useSelectionStore.getState().deselectOrgan();
  }

  useHint(): void {
    useQuizStore.getState().useHint();
  }

  skipQuestion(): void {
    useQuizStore.getState().skipQuestion();
    this.notifyQuestionChange();
  }

  togglePause(): void {
    useQuizStore.getState().togglePause();
  }

  getCurrentQuestion(): QuizQuestion | null {
    return useQuizStore.getState().getCurrentQuestion();
  }

  getSession(): QuizSession | null {
    return useQuizStore.getState().session;
  }

  getStats(): QuizStats | null {
    const stats = useQuizStore.getState().calculateStats();
    return stats;
  }

  getSettings(): QuizSettings {
    return useQuizStore.getState().settings;
  }

  updateSettings(settings: Partial<QuizSettings>): void {
    useQuizStore.getState().updateSettings(settings);
  }

  isActive(): boolean {
    return useQuizStore.getState().isActive;
  }

  isPaused(): boolean {
    return useQuizStore.getState().isPaused;
  }

  getMode(): 'idle' | 'active' | 'finished' | 'review' {
    return useQuizStore.getState().quizMode;
  }

  shouldHideOrganNames(): boolean {
    return useQuizStore.getState().hideOrganNames && this.isActive();
  }

  toggleHideOrganNames(): void {
    useQuizStore.getState().toggleHideOrganNames();
  }

  getShowHint(): boolean {
    return useQuizStore.getState().showHint;
  }

  getShowExplanation(): boolean {
    return useQuizStore.getState().showExplanation;
  }

  getLastAnswerCorrect(): boolean | null {
    return useQuizStore.getState().lastAnswerCorrect;
  }

  getQuestionStartTime(): number {
    return useQuizStore.getState().questionStartTime;
  }

  getCurrentQuestionTime(): number {
    const startTime = this.getQuestionStartTime();
    if (startTime === 0) return 0;
    return Math.floor((Date.now() - startTime) / 1000);
  }

  private notifyQuestionChange(): void {
    if (this.onQuestionChange) {
      this.onQuestionChange(this.getCurrentQuestion());
    }
  }

  setOnQuestionChange(callback: (question: QuizQuestion | null) => void): void {
    this.onQuestionChange = callback;
  }

  setOnQuizEnd(callback: (stats: QuizStats) => void): void {
    this.onQuizEnd = callback;
  }

  removeListeners(): void {
    this.onQuestionChange = null;
    this.onQuizEnd = null;
  }

  generateQuestions(
    count: number,
    difficulty?: 'easy' | 'medium' | 'hard',
    systemFilter?: string[]
  ): QuizQuestion[] {
    return generateQuizQuestions(count, difficulty, systemFilter);
  }

  getWrongAnswers(): QuizAnswer[] {
    return useQuizStore.getState().getWrongAnswers();
  }

  reviewWrongAnswers(): void {
    const wrongAnswers = this.getWrongAnswers();
    if (wrongAnswers.length === 0) return;

    const questions = wrongAnswers
      .map((answer) => {
        const { session } = useQuizStore.getState();
        return session?.questions.find((q) => q.id === answer.questionId);
      })
      .filter((q): q is QuizQuestion => q !== undefined);

    if (questions.length > 0) {
      const reviewSession: QuizSession = {
        id: `review-${Date.now()}`,
        mode: 'practice',
        questions,
        currentIndex: 0,
        currentQuestionIndex: 0,
        hintsUsed: 0,
        answers: {},
        startTime: Date.now(),
        totalTime: 0,
        timeRemaining: 0,
        score: 0,
        totalQuestions: questions.length,
        difficulty: 'medium',
        systemFilter: undefined,
        isPaused: false
      };

      useQuizStore.setState({
        session: reviewSession,
        isActive: true,
        quizMode: 'review',
        stats: null,
        showHint: false,
        showExplanation: false,
        lastAnswerCorrect: null,
        questionStartTime: Date.now()
      });

      this.notifyQuestionChange();
    }
  }

  getHintText(): string | null {
    const question = this.getCurrentQuestion();
    if (!question) return null;

    const correctOrgan = getOrganById(question.correctOrganId);
    if (!correctOrgan) return null;

    const adjacentOrgans = correctOrgan.adjacentOrgans
      .slice(0, 3)
      .map((id) => getOrganById(id)?.name)
      .filter(Boolean);

    const system = useSystemStore.getState().systems.find(
      (s) => s.id === correctOrgan.systemId
    );

    const hints: string[] = [];
    hints.push(`系统: ${system?.name || '未知'}`);
    hints.push(`拉丁名: ${correctOrgan.nameLatin[0]}...`);
    if (adjacentOrgans.length > 0) {
      hints.push(`相邻结构: ${adjacentOrgans.join(', ')}`);
    }

    return hints.join('\n');
  }

  getExplanation(): string | null {
    const question = this.getCurrentQuestion();
    if (!question) return null;

    const correctOrgan = getOrganById(question.correctOrganId);
    if (!correctOrgan) return null;

    return `
【${correctOrgan.name}】
拉丁名: ${correctOrgan.nameLatin}
功能: ${correctOrgan.function}
描述: ${correctOrgan.description}
    `.trim();
  }

  getProgress(): { current: number; total: number; percentage: number } {
    const session = this.getSession();
    if (!session) return { current: 0, total: 0, percentage: 0 };

    const answered = Object.keys(session.answers).length;
    return {
      current: answered,
      total: session.totalQuestions,
      percentage: Math.round((answered / session.totalQuestions) * 100)
    };
  }

  getTimeProgress(): { remaining: number; total: number; percentage: number } {
    const session = this.getSession();
    if (!session || session.totalTime === 0) {
      return { remaining: 0, total: 0, percentage: 100 };
    }

    return {
      remaining: session.timeRemaining,
      total: session.totalTime,
      percentage: Math.round((session.timeRemaining / session.totalTime) * 100)
    };
  }

  getScoreBreakdown(): {
    correct: number;
    wrong: number;
    skipped: number;
    total: number;
  } {
    const session = this.getSession();
    if (!session) return { correct: 0, wrong: 0, skipped: 0, total: 0 };

    const answers = Object.values(session.answers);
    const correct = answers.filter((a) => a.correct).length;
    const wrong = answers.filter((a) => !a.correct).length;
    const skipped = session.currentIndex - answers.length;

    return {
      correct,
      wrong,
      skipped,
      total: session.totalQuestions
    };
  }

  getWeakSystems(): { systemId: string; count: number; name: string }[] {
    const stats = this.getStats();
    if (!stats) return [];

    return stats.weakSystems.map((systemId) => {
      const system = useSystemStore.getState().systems.find((s) => s.id === systemId);
      const count = stats.wrongOrgans.filter(
        (organId) => getOrganById(organId)?.systemId === systemId
      ).length;
      return {
        systemId,
        count,
        name: system?.name || '未知'
      };
    });
  }

  getGrade(): { grade: string; color: string; message: string } {
    const stats = this.getStats();
    if (!stats || stats.maxScore === 0) {
      return { grade: '-', color: '#666666', message: '暂无成绩' };
    }

    const percentage = (stats.score / stats.maxScore) * 100;

    if (percentage >= 90) {
      return { grade: 'A', color: '#00BFA5', message: '优秀！你的解剖学知识非常扎实。' };
    } else if (percentage >= 80) {
      return { grade: 'B', color: '#1E88E5', message: '良好！继续努力，争取更上一层楼。' };
    } else if (percentage >= 70) {
      return { grade: 'C', color: '#FFC107', message: '及格！建议复习薄弱环节。' };
    } else if (percentage >= 60) {
      return { grade: 'D', color: '#FF9800', message: '刚好及格，需要加强练习。' };
    } else {
      return { grade: 'F', color: '#F44336', message: '不及格，建议重新学习相关内容。' };
    }
  }

  dispose(): void {
    this.stopTimer();
    this.removeListeners();
  }
}

export const quizManager = new QuizManager();
