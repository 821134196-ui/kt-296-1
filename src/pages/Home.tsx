import React, { useRef, useState, useEffect } from 'react';
import { ThreeScene } from '../components/three';
import {
  SystemPanel,
  SearchBar,
  OrganInfoCard,
  Toolbar,
  AnnotationPanel,
  QuizPanel,
  ShareButton,
  ScaleBar,
  Button,
  Badge
} from '../components/ui';
import {
  useSystemStore,
  useClippingStore,
  useAnnotationStore,
  useQuizStore
} from '../store';
import { shareManager } from '../core';
import { Brain, BookOpen, Layers, Home as HomeIcon } from 'lucide-react';

type ActivePanel = 'systems' | 'annotations' | 'quiz' | null;

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>('systems');
  const [showWelcome, setShowWelcome] = useState(true);

  const { soloMode, focusedSystemId, enableSoloMode, disableSoloMode } = useSystemStore();
  const { resetView } = useClippingStore();
  const { showAnnotations, toggleShowAnnotations } = useAnnotationStore();
  const { isActive: quizActive } = useQuizStore();

  useEffect(() => {
    shareManager.setContainerRef(containerRef);
  }, []);

  const handleToggleSolo = () => {
    if (soloMode) {
      disableSoloMode();
    } else if (focusedSystemId) {
      enableSoloMode(focusedSystemId);
    }
  };

  const handleResetView = () => {
    resetView();
  };

  if (showWelcome) {
    return (
      <div className="w-full h-screen bg-primary-950 flex items-center justify-center">
        <div className="glass-panel rounded-2xl p-8 max-w-2xl mx-4 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <span className="text-5xl">🧬</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            人体解剖 3D 分层浏览
          </h1>
          <p className="text-primary-300 mb-6">
            面向医学生物教学的交互式解剖学学习平台
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-primary-800/50 rounded-xl p-4">
              <div className="text-3xl mb-2">🦴</div>
              <div className="text-sm text-primary-200">8大系统</div>
              <div className="text-xs text-primary-400">40+器官</div>
            </div>
            <div className="bg-primary-800/50 rounded-xl p-4">
              <div className="text-3xl mb-2">✂️</div>
              <div className="text-sm text-primary-200">任意剖切</div>
              <div className="text-xs text-primary-400">爆炸视图</div>
            </div>
            <div className="bg-primary-800/50 rounded-xl p-4">
              <div className="text-3xl mb-2">📝</div>
              <div className="text-sm text-primary-200">教学标注</div>
              <div className="text-xs text-primary-400">路径导览</div>
            </div>
            <div className="bg-primary-800/50 rounded-xl p-4">
              <div className="text-3xl mb-2">🧠</div>
              <div className="text-sm text-primary-200">测验模式</div>
              <div className="text-xs text-primary-400">计时挑战</div>
            </div>
          </div>

          <div className="space-y-3 text-left bg-primary-800/30 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-primary-200 mb-2">快捷键指南</h3>
            <div className="grid grid-cols-2 gap-2 text-xs text-primary-400">
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">/</kbd>搜索器官</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">R</kbd>重置视图</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">C</kbd>剖切模式</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">E</kbd>爆炸视图</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">S</kbd>独奏模式</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">Q</kbd>测验模式</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">1-8</kbd>切换系统</div>
              <div><kbd className="px-1.5 py-0.5 bg-primary-700 rounded mr-1">← →</kbd>切换视角</div>
            </div>
          </div>

          <Button
            variant="accent"
            size="lg"
            icon={<HomeIcon size={20} />}
            onClick={() => setShowWelcome(false)}
            className="px-8 py-3 text-base"
          >
            开始探索
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-primary-950 overflow-hidden relative">
      <div ref={containerRef} className="w-full h-full">
        <ThreeScene containerRef={containerRef} />
      </div>

      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-3">
          <div className="glass-panel rounded-xl px-4 py-2 flex items-center gap-2">
            <span className="text-2xl">🧬</span>
            <div>
              <h1 className="text-sm font-bold text-primary-100">人体解剖 3D</h1>
              <p className="text-[10px] text-primary-400">Anatomy Explorer</p>
            </div>
          </div>
          <SearchBar />
        </div>

        <div className="flex items-center gap-2">
          <ShareButton />
          <Button
            variant="ghost"
            size="sm"
            icon={<HomeIcon size={16} />}
            onClick={() => setShowWelcome(true)}
            title="返回首页"
          />
        </div>
      </div>

      <Toolbar
        onResetView={handleResetView}
        onToggleSolo={handleToggleSolo}
        onToggleAnnotations={toggleShowAnnotations}
      />

      <div className="absolute left-4 top-24 flex flex-col gap-2 z-40">
        <Button
          variant={activePanel === 'systems' ? 'primary' : 'ghost'}
          size="sm"
          icon={<Layers size={16} />}
          onClick={() => setActivePanel(activePanel === 'systems' ? null : 'systems')}
          title="系统面板"
        >
          系统
        </Button>
        <Button
          variant={activePanel === 'annotations' ? 'primary' : 'ghost'}
          size="sm"
          icon={<BookOpen size={16} />}
          onClick={() => setActivePanel(activePanel === 'annotations' ? null : 'annotations')}
          title="标注面板"
        >
          标注
          {showAnnotations && (
            <Badge variant="accent" size="sm" className="ml-1">开</Badge>
          )}
        </Button>
        <Button
          variant={activePanel === 'quiz' ? 'primary' : 'ghost'}
          size="sm"
          icon={<Brain size={16} />}
          onClick={() => setActivePanel(activePanel === 'quiz' ? null : 'quiz')}
          title="测验面板"
        >
          测验
          {quizActive && (
            <Badge variant="danger" size="sm" className="ml-1">进行中</Badge>
          )}
        </Button>
      </div>

      {activePanel === 'systems' && (
        <div className="absolute left-16 top-24 z-40">
          <SystemPanel />
        </div>
      )}

      {activePanel === 'annotations' && (
        <div className="absolute left-16 top-24 z-40">
          <AnnotationPanel />
        </div>
      )}

      {activePanel === 'quiz' && (
        <div className="absolute left-16 top-24 z-40">
          <QuizPanel />
        </div>
      )}

      <OrganInfoCard />

      <ScaleBar pixelPerUnit={5} unit="cm" />

      {quizActive && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50">
          <div className="glass-panel rounded-xl px-6 py-3 bg-warning-500/20 border border-warning-500/50">
            <div className="flex items-center gap-3">
              <Brain size={20} className="text-warning-400" />
              <span className="text-warning-300 font-medium">
                测验模式进行中 - 点击器官选择答案
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
