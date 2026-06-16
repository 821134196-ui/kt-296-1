import React, { useState, useEffect } from 'react';
import { Ruler } from 'lucide-react';
import { Badge } from './Badge';

interface ScaleBarProps {
  pixelPerUnit?: number;
  unit?: 'cm' | 'mm' | 'm';
}

export const ScaleBar: React.FC<ScaleBarProps> = ({
  pixelPerUnit = 10,
  unit = 'cm'
}) => {
  const [scale, setScale] = useState({ value: 10, label: '10 cm' });

  useEffect(() => {
    const scales = [
      { value: 1, label: '1 cm' },
      { value: 2, label: '2 cm' },
      { value: 5, label: '5 cm' },
      { value: 10, label: '10 cm' },
      { value: 20, label: '20 cm' },
      { value: 50, label: '50 cm' }
    ];

    const targetWidth = 150;
    let bestScale = scales[0];
    let minDiff = Infinity;

    for (const s of scales) {
      const width = s.value * pixelPerUnit;
      const diff = Math.abs(width - targetWidth);
      if (diff < minDiff) {
        minDiff = diff;
        bestScale = s;
      }
    }

    setScale(bestScale);
  }, [pixelPerUnit]);

  const barWidth = scale.value * pixelPerUnit;

  return (
    <div className="absolute bottom-4 left-4 z-40 glass-panel rounded-xl px-4 py-3">
      <div className="flex items-center gap-2 mb-2">
        <Ruler size={14} className="text-accent-400" />
        <span className="text-xs text-primary-400">比例尺</span>
        <Badge variant="accent" size="sm">
          {unit}
        </Badge>
      </div>

      <div className="relative" style={{ width: `${barWidth + 20}px` }}>
        <div className="flex items-end">
          <div className="w-0.5 h-3 bg-primary-300" />
          <div
            className="h-1.5 bg-gradient-to-r from-primary-300 via-accent-400 to-primary-300"
            style={{ width: `${barWidth}px` }}
          />
          <div className="w-0.5 h-3 bg-primary-300" />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-primary-400 font-mono">0</span>
          <span className="text-[10px] text-accent-400 font-mono font-bold">
            {scale.label}
          </span>
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-primary-700/50">
        <div className="text-[10px] text-primary-500">
          像素比例: {pixelPerUnit} px/{unit}
        </div>
      </div>
    </div>
  );
};
