import React from 'react';
import {
  RotateCcw,
  Eye,
  Scissors,
  Move,
  ZoomIn,
  ZoomOut,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Crosshair
} from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';
import { useClippingStore, useSceneStore } from '../../store';
import { useAnatomyKeyboardShortcuts } from '../../hooks';

interface ToolbarProps {
  onResetView: () => void;
  onToggleSolo: () => void;
  onToggleAnnotations: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onResetView,
  onToggleSolo,
  onToggleAnnotations
}) => {
  const {
    clippingEnabled,
    setClippingEnabled,
    explosionView,
    setExplosionView,
    cameraPresets,
    activePresetId,
    setCameraPreset,
    addClippingPlane,
    clearClippingPlanes
  } = useClippingStore();

  const { fps, currentLOD, memoryUsage } = useSceneStore();

  useAnatomyKeyboardShortcuts({
    onResetView,
    onToggleSolo,
    onToggleAnnotations,
    onToggleClipping: () => setClippingEnabled(!clippingEnabled),
    onExplode: () => setExplosionView(!explosionView.enabled, explosionView.enabled ? 0 : 0.5),
    onSystemToggle: (index) => console.log('Toggle system', index),
    onPrevPreset: () => {
      const currentIndex = cameraPresets.findIndex((p) => p.id === activePresetId);
      const prevIndex = currentIndex > 0 ? currentIndex - 1 : cameraPresets.length - 1;
      setCameraPreset(cameraPresets[prevIndex].id);
    },
    onNextPreset: () => {
      const currentIndex = cameraPresets.findIndex((p) => p.id === activePresetId);
      const nextIndex = currentIndex < cameraPresets.length - 1 ? currentIndex + 1 : 0;
      setCameraPreset(cameraPresets[nextIndex].id);
    }
  });

  const activePreset = cameraPresets.find((p) => p.id === activePresetId);

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40">
      <div className="glass-panel rounded-2xl px-4 py-2 flex items-center gap-2 shadow-2xl">
        <div className="flex items-center gap-1 pr-3 border-r border-primary-700/50">
          <Badge variant="secondary" size="sm" className="font-mono">
            {fps} FPS
          </Badge>
          <Badge variant="accent" size="sm" className="font-mono">
            LOD {currentLOD}
          </Badge>
          <Badge variant="secondary" size="sm" className="font-mono">
            {memoryUsage}MB
          </Badge>
        </div>

        <div className="flex items-center gap-1 pr-3 border-r border-primary-700/50">
          <Button
            variant={clippingEnabled ? 'accent' : 'ghost'}
            size="sm"
            icon={<Scissors size={16} />}
            onClick={() => setClippingEnabled(!clippingEnabled)}
            title="剖切模式 (C)"
          />
          {clippingEnabled && (
            <>
              <Button
                variant="ghost"
                size="sm"
                icon={<Layers size={16} />}
                onClick={() => addClippingPlane()}
                title="添加剖切面"
              />
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={16} />}
                onClick={clearClippingPlanes}
                title="清除剖切面"
              />
            </>
          )}
        </div>

        <div className="flex items-center gap-1 pr-3 border-r border-primary-700/50">
          <Button
            variant={explosionView.enabled ? 'accent' : 'ghost'}
            size="sm"
            icon={<Move size={16} />}
            onClick={() => setExplosionView(!explosionView.enabled, explosionView.enabled ? 0 : 0.5)}
            title="爆炸视图 (E)"
          />
        </div>

        <div className="flex items-center gap-1 pr-3 border-r border-primary-700/50">
          <Button
            variant="ghost"
            size="sm"
            icon={<ZoomOut size={16} />}
            title="缩小"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<Maximize2 size={16} />}
            onClick={onResetView}
            title="重置视图 (R)"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<ZoomIn size={16} />}
            title="放大"
          />
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronLeft size={16} />}
            onClick={() => {
              const currentIndex = cameraPresets.findIndex((p) => p.id === activePresetId);
              const prevIndex = currentIndex > 0 ? currentIndex - 1 : cameraPresets.length - 1;
              setCameraPreset(cameraPresets[prevIndex].id);
            }}
            title="上一视角 (←)"
          />

          <div className="flex items-center gap-2 px-2">
            <Crosshair size={14} className="text-accent-400" />
            <span className="text-sm text-primary-200 min-w-20 text-center">
              {activePreset?.name || '自由视角'}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            icon={<ChevronRight size={16} />}
            onClick={() => {
              const currentIndex = cameraPresets.findIndex((p) => p.id === activePresetId);
              const nextIndex = currentIndex < cameraPresets.length - 1 ? currentIndex + 1 : 0;
              setCameraPreset(cameraPresets[nextIndex].id);
            }}
            title="下一视角 (→)"
          />
        </div>

        <div className="flex items-center gap-1 pl-3 border-l border-primary-700/50">
          {cameraPresets.map((preset) => (
            <Button
              key={preset.id}
              variant={activePresetId === preset.id ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setCameraPreset(preset.id)}
              title={preset.name}
            >
              {preset.shortName}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1 pl-3 border-l border-primary-700/50">
          <Button
            variant="ghost"
            size="sm"
            icon={<Eye size={16} />}
            onClick={onToggleSolo}
            title="独奏模式 (S)"
          />
          <Button
            variant="ghost"
            size="sm"
            icon={<Layers size={16} />}
            onClick={onToggleAnnotations}
            title="标注显示 (A)"
          />
        </div>
      </div>
    </div>
  );
};
