import React, { useEffect } from 'react';
import {
  Brain,
  Play,
  Trophy,
  Clock,
  Target,
  XCircle,
  CheckCircle,
  HelpCircle,
  SkipForward,
  Pause,
  RotateCcw
} from 'lucide-react';
import { Panel } from './Panel';
import { Button } from './Button';
import { Slider } from './Slider';
import { Toggle } from './Toggle';
import { Badge } from './Badge';
import { useQuizStore, useSelectionStore, useSystemStore } from '../../store';
import { getOrganById } from '../../data/organs';
import { QUIZ_DIFFICULTY_LABELS, QUIZ_TYPE_LABELS } from '../../data/quizData';

export const QuizPanel: React.FC = () => {
  const {
    isActive,
    session,
    stats,
    settings,
    quizMode,
    hideOrganNames,
    showHint,
    showExplanation,
    lastAnswerCorrect,
    isPaused,
    startQuiz,
    submitAnswer,
    endQuiz,
    resetQuiz,
    useHint,
    skipQuestion,
    showNextQuestion,
    togglePause,
    toggleHideOrganNames,
    getCurrentQuestion
  } = useQuizStore();

  const { selectedOrganId, selectOrgan, deselectOrgan, setShowInfoCard } = useSelectionStore();
  const { showAllSystems } = useSystemStore();

  const timeLeft = session?.timeRemaining ?? 0;
  const currentQuestion = getCurrentQuestion();
  const currentOrgan = currentQuestion ? getOrganById(currentQuestion.correctOrganId) : undefined;

  useEffect(() => {
    if (
      isActive &&
      selectedOrganId &&
      lastAnswerCorrect === null &&
      quizMode === 'active'
    ) {
      const isCorrect = submitAnswer(selectedOrganId);
      if (isCorrect) {
        setShowInfoCard(false);
      }
    }
  }, [selectedOrganId, isActive, lastAnswerCorrect, quizMode, submitAnswer, setShowInfoCard]);

  const handleStartQuiz = () => {
    showAllSystems();
    deselectOrgan();
    startQuiz();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getGradeColor = (grade: string) => {
    const colors: Record<string, string> = {
      A: 'text-green-400',
      B: 'text-accent-400',
      C: 'text-yellow-400',
      D: 'text-orange-400',
      F: 'text-red-400'
    };
    return colors[grade] || 'text-primary-400';
  };

  return (
    <Panel
      title="解剖测验"
      icon={<Brain size={18} />}
      className="w-80"
      headerActions={
        isActive ? (
          <Badge variant={quizMode === 'active' ? 'accent' : 'secondary'} size="sm">
            {quizMode === 'active' ? '进行中' : quizMode === 'finished' ? '已完成' : '已暂停'}
          </Badge>
        ) : null
      }
    >
      <div className="space-y-4">
        {!isActive && quizMode !== 'finished' ? (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-primary-200 mb-2 block">测验类型</label>
              <div className="grid grid-cols-3 gap-1">
                {(['identify-organ', 'latin-to-name', 'function-to-organ'] as const).map((type) => (
                  <button
                    key={type}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                      settings.questionTypes.includes(type)
                        ? 'bg-primary-600 text-white'
                        : 'bg-primary-800 text-primary-400 hover:bg-primary-700'
                    }`}
                  >
                    {QUIZ_TYPE_LABELS[type]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm text-primary-200 mb-2 block">难度级别</label>
              <div className="grid grid-cols-3 gap-1">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-all ${
                      settings.difficulty === diff
                        ? diff === 'easy'
                          ? 'bg-green-600 text-white'
                          : diff === 'medium'
                          ? 'bg-warning-600 text-white'
                          : 'bg-red-600 text-white'
                        : 'bg-primary-800 text-primary-400 hover:bg-primary-700'
                    }`}
                  >
                    {QUIZ_DIFFICULTY_LABELS[diff]}
                  </button>
                ))}
              </div>
            </div>

            <Slider
              label="题目数量"
              value={settings.questionCount}
              min={5}
              max={30}
              step={5}
              onChange={() => {}}
            />

            <Slider
              label="每题时间"
              value={settings.timePerQuestion}
              min={10}
              max={60}
              step={5}
              formatValue={(v) => `${v}秒`}
              onChange={() => {}}
            />

            <div className="flex items-center justify-between px-2 py-2 bg-primary-800/50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-sm text-primary-200">隐藏名称</span>
                <Badge variant="accent" size="sm">挑战</Badge>
              </div>
              <Toggle
                checked={hideOrganNames}
                onChange={toggleHideOrganNames}
              />
            </div>

            <Button
              variant="accent"
              size="lg"
              icon={<Play size={18} />}
              fullWidth
              onClick={handleStartQuiz}
            >
              开始测验
            </Button>
          </div>
        ) : quizMode === 'active' && currentQuestion ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" size="sm">
                  第 {session?.currentQuestionIndex + 1} / {session?.questions.length} 题
                </Badge>
                <Badge
                  variant={timeLeft <= 10 ? 'danger' : 'accent'}
                  size="sm"
                  className="font-mono"
                >
                  <Clock size={12} className="inline mr-1" />
                  {formatTime(timeLeft)}
                </Badge>
              </div>
              {lastAnswerCorrect !== null && (
                <Badge variant={lastAnswerCorrect ? 'success' : 'danger'} size="sm">
                  {lastAnswerCorrect ? '正确!' : '错误'}
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <Badge variant="primary" size="sm">
                {QUIZ_TYPE_LABELS[currentQuestion.type]}
              </Badge>
              <h3 className="text-lg font-bold text-primary-100">
                {currentQuestion.question}
              </h3>
              <p className="text-sm text-primary-400">
                {currentQuestion.hint && showHint ? (
                  <span className="text-accent-400">💡 {currentQuestion.hint}</span>
                ) : (
                  currentQuestion.description
                )}
              </p>
            </div>

            {lastAnswerCorrect !== null && showExplanation && currentOrgan && (
              <div className={`p-3 rounded-xl ${lastAnswerCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                <div className="flex items-center gap-2 mb-1">
                  {lastAnswerCorrect ? (
                    <CheckCircle size={16} className="text-green-400" />
                  ) : (
                    <XCircle size={16} className="text-red-400" />
                  )}
                  <span className={`font-medium ${lastAnswerCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {lastAnswerCorrect ? '回答正确！' : '回答错误'}
                  </span>
                </div>
                <p className="text-sm text-primary-300">
                  正确答案: {currentOrgan.name} ({currentOrgan.nameLatin})
                </p>
                <p className="text-xs text-primary-400 mt-1">
                  {currentOrgan.function}
                </p>
              </div>
            )}

            <div className="flex gap-2">
              {lastAnswerCorrect === null ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<HelpCircle size={14} />}
                    onClick={useHint}
                    disabled={(session?.hintsUsed ?? 0) >= settings.maxHints}
                    fullWidth
                  >
                    提示 ({settings.maxHints - (session?.hintsUsed ?? 0)})
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<SkipForward size={14} />}
                    onClick={skipQuestion}
                    fullWidth
                  >
                    跳过
                  </Button>
                </>
              ) : (
                <Button
                  variant="accent"
                  size="sm"
                  icon={<SkipForward size={14} />}
                  onClick={showNextQuestion}
                  fullWidth
                >
                  {(session?.currentQuestionIndex ?? 0) === (session?.questions.length ?? 0) - 1 ? '查看结果' : '下一题'}
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                icon={isPaused ? <Play size={14} /> : <Pause size={14} />}
                onClick={togglePause}
                fullWidth
              >
                {isPaused ? '继续' : '暂停'}
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<XCircle size={14} />}
                onClick={endQuiz}
                fullWidth
              >
                结束
              </Button>
            </div>
          </>
        ) : quizMode === 'finished' && stats ? (
          <>
            <div className="text-center py-4">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-800 flex items-center justify-center">
                <Trophy size={40} className={getGradeColor(stats.grade)} />
              </div>
              <div className={`text-4xl font-bold mb-2 ${getGradeColor(stats.grade)}`}>
                {stats.grade}
              </div>
              <p className="text-sm text-primary-400 mb-4">
                {stats.grade === 'A' ? '完美！' :
                 stats.grade === 'B' ? '优秀！' :
                 stats.grade === 'C' ? '良好！' :
                 stats.grade === 'D' ? '继续努力！' : '需要多加练习！'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-primary-800/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-green-400">{stats.correctCount}</div>
                <div className="text-xs text-primary-400">正确</div>
              </div>
              <div className="bg-primary-800/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-red-400">{stats.wrongCount}</div>
                <div className="text-xs text-primary-400">错误</div>
              </div>
              <div className="bg-primary-800/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-accent-400">{stats.accuracy}%</div>
                <div className="text-xs text-primary-400">正确率</div>
              </div>
              <div className="bg-primary-800/50 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-warning-400">{stats.averageTime}s</div>
                <div className="text-xs text-primary-400">平均用时</div>
              </div>
            </div>

            {stats.wrongOrgans.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Target size={14} className="text-red-400" />
                  <span className="text-sm text-primary-200">薄弱器官</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {stats.wrongOrgans.map((organId) => {
                    const organ = getOrganById(organId);
                    return organ ? (
                      <Badge key={organId} variant="danger" size="sm">
                        {organ.name}
                      </Badge>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                variant="accent"
                size="sm"
                icon={<RotateCcw size={14} />}
                onClick={resetQuiz}
                fullWidth
              >
                再来一次
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Play size={14} />}
                onClick={() => { resetQuiz(); }}
                fullWidth
              >
                重新设置
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </Panel>
  );
};
