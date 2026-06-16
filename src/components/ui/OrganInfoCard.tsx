import React from 'react';
import { X, Target, BookOpen, AlertTriangle, Link2, Maximize2 } from 'lucide-react';
import { Panel } from './Panel';
import { Button } from './Button';
import { Badge } from './Badge';
import { useSelectionStore, useSystemStore } from '../../store';
import { getOrganById, getOrgansBySystem } from '../../data/organs';
import { getSystemById } from '../../data/systems';

export const OrganInfoCard: React.FC = () => {
  const { selectedOrganId, showInfoCard, deselectOrgan, highlightedOrganIds, selectOrgan } =
    useSelectionStore();
  const { setSystemVisibility, isSystemVisible } = useSystemStore();

  const organ = selectedOrganId ? getOrganById(selectedOrganId) : undefined;
  const system = organ ? getSystemById(organ.systemId) : undefined;

  if (!showInfoCard || !organ || !system) {
    return null;
  }

  const adjacentOrgans = organ.adjacentOrgans
    .map((id) => getOrganById(id))
    .filter(Boolean)
    .slice(0, 6);

  const handleFocusOrgan = () => {
    if (organ && !isSystemVisible(organ.systemId)) {
      setSystemVisibility(organ.systemId, true);
    }
  };

  return (
    <div className="absolute top-20 right-4 w-96 z-40 animate-in slide-in-from-right duration-300">
      <Panel
        icon={<Target size={18} style={{ color: organ.color }} />}
        title={organ.name}
        className="shadow-2xl"
        headerActions={
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              size="sm"
              style={{ backgroundColor: `${organ.color}30`, color: organ.color }}
            >
              {system.name}
            </Badge>
            <button
              onClick={deselectOrgan}
              className="p-1 rounded hover:bg-primary-700/50 text-primary-400 hover:text-primary-200 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${organ.color}20` }}
            >
              <div
                className="w-10 h-10 rounded-lg"
                style={{ backgroundColor: organ.color, opacity: 0.8 }}
              />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-lg font-bold text-primary-100">{organ.name}</h2>
              </div>
              <p className="text-sm text-primary-400 italic mb-1">{organ.nameLatin}</p>
              <div className="flex gap-2">
                <Badge variant="primary" size="sm">
                  {organ.isInstanced ? '多实例' : '单器官'}
                </Badge>
                {organ.isInstanced && organ.instancePositions && (
                  <Badge variant="accent" size="sm">
                    {organ.instancePositions.length} 个实例
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-primary-800/50 rounded-lg p-2">
              <div className="text-primary-500 mb-1">器官代码</div>
              <div className="text-primary-200 font-mono">{organ.id}</div>
            </div>
            <div className="bg-primary-800/50 rounded-lg p-2">
              <div className="text-primary-500 mb-1">几何类型</div>
              <div className="text-primary-200 font-mono">{organ.geometryType}</div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={14} className="text-accent-400" />
              <span className="text-sm font-medium text-primary-200">描述</span>
            </div>
            <p className="text-sm text-primary-300 leading-relaxed">{organ.description}</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <Maximize2 size={14} className="text-accent-400" />
              <span className="text-sm font-medium text-primary-200">主要功能</span>
            </div>
            <p className="text-sm text-primary-300 leading-relaxed">{organ.function}</p>
          </div>

          {organ.relatedDiseases && organ.relatedDiseases.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={14} className="text-warning-400" />
                <span className="text-sm font-medium text-primary-200">相关疾病</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {organ.relatedDiseases.map((disease, index) => (
                  <Badge key={index} variant="warning" size="sm">
                    {disease}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {adjacentOrgans.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Link2 size={14} className="text-accent-400" />
                <span className="text-sm font-medium text-primary-200">相邻结构</span>
                <Badge variant="secondary" size="sm">
                  点击高亮
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                {adjacentOrgans.map((adj) => (
                  adj && (
                    <button
                      key={adj.id}
                      onClick={() => selectOrgan(adj.id)}
                      className={`px-2 py-1 rounded-full text-xs transition-all ${
                        highlightedOrganIds.includes(adj.id)
                          ? 'bg-accent-600 text-white'
                          : 'bg-primary-800 text-primary-300 hover:bg-primary-700'
                      }`}
                    >
                      {adj.name}
                    </button>
                  )
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-primary-700/50">
            <Button
              variant="accent"
              size="sm"
              fullWidth
              icon={<Target size={14} />}
              onClick={handleFocusOrgan}
            >
              定位聚焦
            </Button>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              icon={<Maximize2 size={14} />}
              onClick={() => setSystemVisibility(organ.systemId, true)}
            >
              显示系统
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  );
};
