import React from 'react';
import { Eye, EyeOff, Focus, Layers, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { Panel } from './Panel';
import { Slider } from './Slider';
import { Button } from './Button';
import { Toggle } from './Toggle';
import { Badge } from './Badge';
import { useSystemStore } from '../../store';
import { getOrgansBySystem } from '../../data/organs';

export const SystemPanel: React.FC = () => {
  const {
    systems,
    soloMode,
    focusedSystemId,
    toggleSystem,
    setSystemOpacity,
    focusSystem,
    unfocusSystem,
    enableSoloMode,
    disableSoloMode,
    showAllSystems,
    hideAllSystems,
    resetSystems
  } = useSystemStore();

  const [expandedSystem, setExpandedSystem] = React.useState<string | null>(null);

  const getSystemIcon = (iconName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      bone: <span className="text-medical-bone">🦴</span>,
      muscle: <span className="text-medical-muscle">💪</span>,
      heart: <span className="text-medical-heart">❤️</span>,
      brain: <span className="text-medical-nerve">🧠</span>,
      utensils: <span className="text-medical-digestive">🍽️</span>,
      wind: <span className="text-medical-respiratory">💨</span>,
      kidney: <span className="text-medical-urinary">🫘</span>,
      hormone: <span className="text-medical-endocrine">🧬</span>
    };
    return iconMap[iconName] || <Layers size={16} />;
  };

  const getLoadingBadge = (loadingState: string, progress: number) => {
    switch (loadingState) {
      case 'loading':
        return <Badge variant="warning" size="sm">{progress}%</Badge>;
      case 'loaded':
        return <Badge variant="success" size="sm">已加载</Badge>;
      case 'error':
        return <Badge variant="danger" size="sm">加载失败</Badge>;
      default:
        return null;
    }
  };

  return (
    <Panel
      title="解剖系统"
      icon={<Layers size={18} />}
      className="w-80"
      headerActions={
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            icon={<Eye size={14} />}
            onClick={showAllSystems}
            title="显示全部"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<EyeOff size={14} />}
            onClick={hideAllSystems}
            title="隐藏全部"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw size={14} />}
            onClick={resetSystems}
            title="重置"
          />
        </div>
      }
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between px-2 py-2 bg-primary-800/50 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-sm text-primary-200">独奏模式</span>
            <Badge variant="accent" size="sm">S</Badge>
          </div>
          <Toggle
            checked={soloMode}
            onChange={(checked) => {
              if (checked && focusedSystemId) {
                enableSoloMode(focusedSystemId);
              } else {
                disableSoloMode();
              }
            }}
            disabled={!focusedSystemId}
          />
        </div>

        <div className="space-y-1 max-h-96 overflow-y-auto pr-1">
          {systems.map((system) => {
            const organCount = getOrgansBySystem(system.id).length;
            const isExpanded = expandedSystem === system.id;
            const isFocused = focusedSystemId === system.id;

            return (
              <div
                key={system.id}
                className={`rounded-lg border transition-all duration-200 ${
                  isFocused
                    ? 'border-accent-500 bg-accent-500/10'
                    : system.visible
                    ? 'border-primary-600/50 bg-primary-800/30'
                    : 'border-primary-700/30 bg-primary-900/30 opacity-70'
                }`}
              >
                <div
                  className="flex items-center justify-between p-2 cursor-pointer"
                  onClick={() => setExpandedSystem(isExpanded ? null : system.id)}
                >
                  <div className="flex items-center gap-2">
                    <button
                      className="p-1 rounded hover:bg-primary-700/50 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSystem(system.id);
                      }}
                    >
                      {system.visible ? (
                        <Eye size={16} className="text-accent-400" />
                      ) : (
                        <EyeOff size={16} className="text-primary-500" />
                      )}
                    </button>
                    {getSystemIcon(system.icon)}
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm font-medium"
                          style={{ color: system.visible ? system.color : '#64748b' }}
                        >
                          {system.name}
                        </span>
                        {getLoadingBadge(system.loadingState, system.loadingProgress)}
                      </div>
                      <div className="text-xs text-primary-500 italic">
                        {system.nameLatin}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" size="sm">
                      {organCount}
                    </Badge>
                    <button
                      className="p-1 rounded hover:bg-primary-700/50 transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isFocused) {
                          unfocusSystem();
                        } else {
                          focusSystem(system.id);
                        }
                      }}
                      title={isFocused ? '取消聚焦' : '聚焦系统'}
                    >
                      <Focus
                        size={16}
                        className={isFocused ? 'text-accent-400' : 'text-primary-400'}
                      />
                    </button>
                    {isExpanded ? (
                      <ChevronUp size={16} className="text-primary-400" />
                    ) : (
                      <ChevronDown size={16} className="text-primary-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-3 pb-3 space-y-3 border-t border-primary-700/30 pt-3">
                    <p className="text-xs text-primary-300">{system.description}</p>

                    <Slider
                      label="透明度"
                      value={system.opacity * 100}
                      min={0}
                      max={100}
                      formatValue={(v) => `${v}%`}
                      onChange={(e) =>
                        setSystemOpacity(system.id, parseInt(e.target.value) / 100)
                      }
                    />

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => toggleSystem(system.id)}
                      >
                        {system.visible ? '隐藏' : '显示'}
                      </Button>
                      <Button
                        variant="accent"
                        size="sm"
                        fullWidth
                        onClick={() => enableSoloMode(system.id)}
                      >
                        独奏
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
};
