import React from 'react';

interface MacroBarProps {
  label: string;
  consumed: number;
  target: number;
  unit?: string;
  color?: 'emerald' | 'cyan' | 'amber' | 'rose' | 'purple';
  showAscii?: boolean;
}

export const MacroBar: React.FC<MacroBarProps> = ({
  label,
  consumed,
  target,
  unit = 'g',
  color = 'emerald',
  showAscii = true,
}) => {
  const percentage = target > 0 ? Math.min(100, Math.round((consumed / target) * 100)) : 0;

  // Generate ASCII progress bar representation matching requirement 10 (e.g. ████████░░ 80/100g)
  const totalBlocks = 10;
  const filledBlocks = Math.min(totalBlocks, Math.round((percentage / 100) * totalBlocks));
  const emptyBlocks = Math.max(0, totalBlocks - filledBlocks);
  const asciiBar = '█'.repeat(filledBlocks) + '░'.repeat(emptyBlocks);

  const barColors = {
    emerald: 'bg-emerald-500 from-emerald-400 to-emerald-500',
    cyan: 'bg-cyan-500 from-cyan-400 to-cyan-500',
    amber: 'bg-amber-500 from-amber-400 to-amber-500',
    rose: 'bg-rose-500 from-rose-400 to-rose-500',
    purple: 'bg-purple-500 from-purple-400 to-purple-500',
  };

  const textColors = {
    emerald: 'text-emerald-400',
    cyan: 'text-cyan-400',
    amber: 'text-amber-400',
    rose: 'text-rose-400',
    purple: 'text-purple-400',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-neutral-200">{label}</span>
        <span className="text-neutral-400 font-mono">
          <strong className="text-white">{Math.round(consumed)}</strong> / {target}
          {unit}
          <span className={`ml-2 font-medium ${textColors[color]}`}>({percentage}%)</span>
        </span>
      </div>

      {/* Progress Track */}
      <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden p-0.5">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColors[color]} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {showAscii && (
        <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500">
          <span className={textColors[color]}>{asciiBar}</span>
          <span>
            {Math.max(0, target - Math.round(consumed))}
            {unit} remaining
          </span>
        </div>
      )}
    </div>
  );
};
