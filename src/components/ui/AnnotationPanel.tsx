import React from 'react';
import {
  MessageSquare,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Map,
  Pin
} from 'lucide-react';
import { Panel } from './Panel';
import { Button } from './Button';
import { Slider } from './Slider';
import { Toggle } from './Toggle';
import { Badge } from './Badge';
import { useAnnotationStore, useSelectionStore } from '../../store';
import { getOrganById } from '../../data/organs';

export const AnnotationPanel: React.FC = () => {
  const {
    annotations,
    tours,
    playback,
    showAnnotations,
    showLeaderLines,
    toggleShowAnnotations,
    toggleShowLeaderLines,
    selectAnnotation,
    playTour,
    pauseTour,
    resumeTour,
    stopTour,
    nextStep,
    prevStep,
    setAutoPlay
  } = useAnnotationStore();

  const { selectOrgan } = useSelectionStore();

  const [activeTab, setActiveTab] = React.useState<'annotations' | 'tours'>('annotations');

  const currentTour = tours.find((t) => t.id === playback.tourId);
  const currentStep = currentTour?.steps[playback.currentStepIndex];

  const handleAnnotationClick = (annotationId: string) => {
    const annotation = annotations.find((a) => a.id === annotationId);
    if (annotation) {
      selectAnnotation(annotationId);
      selectOrgan(annotation.organId);
    }
  };

  const handlePlayTour = (tourId: string) => {
    if (playback.tourId === tourId && playback.isPlaying) {
      pauseTour();
    } else if (playback.tourId === tourId && playback.isPaused) {
      resumeTour();
    } else {
      playTour(tourId);
    }
  };

  return (
    <Panel
      title="教学标注"
      icon={<MessageSquare size={18} />}
      className="w-80"
      headerActions={
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            icon={showAnnotations ? <Eye size={14} /> : <EyeOff size={14} />}
            onClick={toggleShowAnnotations}
            title={showAnnotations ? '隐藏标注' : '显示标注'}
          />
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-2 p-1 bg-primary-800/50 rounded-lg">
          <button
            onClick={() => setActiveTab('annotations')}
            className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-all ${
              activeTab === 'annotations'
                ? 'bg-primary-700 text-primary-100'
                : 'text-primary-400 hover:text-primary-200'
            }`}
          >
            <Pin size={14} className="inline mr-1.5" />
            标注 ({annotations.length})
          </button>
          <button
            onClick={() => setActiveTab('tours')}
            className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-all ${
              activeTab === 'tours'
                ? 'bg-primary-700 text-primary-100'
                : 'text-primary-400 hover:text-primary-200'
            }`}
          >
            <Map size={14} className="inline mr-1.5" />
            导览 ({tours.length})
          </button>
        </div>

        <div className="flex items-center justify-between px-2 py-2 bg-primary-800/50 rounded-lg">
          <span className="text-sm text-primary-200">显示引线</span>
          <Toggle checked={showLeaderLines} onChange={toggleShowLeaderLines} />
        </div>

        {activeTab === 'annotations' ? (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {annotations.map((annotation) => {
              const organ = getOrganById(annotation.organId);
              return (
                <button
                  key={annotation.id}
                  onClick={() => handleAnnotationClick(annotation.id)}
                  className="w-full text-left p-3 rounded-lg border border-primary-700/50 bg-primary-800/30 hover:bg-primary-800/50 hover:border-primary-600/50 transition-all group"
                >
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="font-medium text-primary-100 group-hover:text-accent-400 transition-colors">
                      {annotation.title}
                    </h4>
                    <Badge variant="secondary" size="sm">
                      {organ?.name}
                    </Badge>
                  </div>
                  <p className="text-xs text-primary-400 line-clamp-2">
                    {annotation.content}
                  </p>
                  {annotation.tip && (
                    <div className="mt-2 text-xs text-accent-400 flex items-center gap-1">
                      <span>💡</span>
                      <span>{annotation.tip}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {currentTour && (
              <div className="p-3 rounded-xl bg-accent-500/10 border border-accent-500/30 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-accent-400 font-medium">正在播放</span>
                  <Badge variant="accent" size="sm">
                    {playback.currentStepIndex + 1} / {currentTour.steps.length}
                  </Badge>
                </div>
                <h4 className="font-semibold text-primary-100 mb-1">{currentTour.title}</h4>
                {currentStep && (
                  <div>
                    <div className="text-sm font-medium text-accent-400 mb-1">
                      {currentStep.title}
                    </div>
                    <p className="text-xs text-primary-300">{currentStep.description}</p>
                  </div>
                )}
                <div className="flex gap-2 mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<SkipBack size={14} />}
                    onClick={prevStep}
                    disabled={playback.currentStepIndex === 0}
                    fullWidth
                  />
                  <Button
                    variant="accent"
                    size="sm"
                    icon={playback.isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    onClick={() => handlePlayTour(currentTour.id)}
                    fullWidth
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<SkipForward size={14} />}
                    onClick={nextStep}
                    disabled={playback.currentStepIndex >= currentTour.steps.length - 1}
                    fullWidth
                  />
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-primary-400">自动播放</span>
                  <Toggle
                    checked={playback.autoPlay}
                    onChange={(checked) => setAutoPlay(checked)}
                  />
                </div>
                {playback.autoPlay && (
                  <div className="mt-2">
                    <Slider
                      label="停留时间"
                      value={5}
                      min={2}
                      max={15}
                      formatValue={(v) => `${v}s`}
                      disabled
                    />
                  </div>
                )}
              </div>
            )}

            {tours.map((tour) => (
              <div
                key={tour.id}
                className={`p-3 rounded-lg border transition-all ${
                  playback.tourId === tour.id
                    ? 'border-accent-500 bg-accent-500/10'
                    : 'border-primary-700/50 bg-primary-800/30 hover:bg-primary-800/50'
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <h4 className="font-medium text-primary-100">{tour.title}</h4>
                    <p className="text-xs text-primary-500 italic">{tour.description}</p>
                  </div>
                  <Badge variant="secondary" size="sm">
                    {tour.steps.length} 步
                  </Badge>
                </div>
                <div className="flex gap-2 mt-2">
                  <Button
                    variant={playback.tourId === tour.id ? 'accent' : 'secondary'}
                    size="sm"
                    icon={
                      playback.tourId === tour.id && playback.isPlaying ? (
                        <Pause size={14} />
                      ) : (
                        <Play size={14} />
                      )
                    }
                    onClick={() => handlePlayTour(tour.id)}
                    fullWidth
                  >
                    {playback.tourId === tour.id && playback.isPlaying ? '暂停' : '开始导览'}
                  </Button>
                  {playback.tourId === tour.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={stopTour}
                    >
                      停止
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Panel>
  );
};
