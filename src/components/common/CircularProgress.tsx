import React from 'react';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: 'emerald' | 'cyan' | 'amber' | 'rose' | 'indigo';
  label?: string;
  sublabel?: string;
  valueText?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  percentage,
  size = 120,
  strokeWidth = 9,
  color = 'emerald',
  label,
  sublabel,
  valueText,
}) => {
  const clamped = Math.min(100, Math.max(0, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const colorClasses = {
    emerald: 'text-emerald-500 stroke-emerald-500',
    cyan: 'text-cyan-400 stroke-cyan-400',
    amber: 'text-amber-400 stroke-amber-400',
    rose: 'text-rose-500 stroke-rose-500',
    indigo: 'text-indigo-400 stroke-indigo-400',
  };

  const gradientId = `grad_${color}_${Math.random().toString(36).substring(2, 7)}`;

  return (
    <div className="flex flex-col items-center justify-center relative select-none">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
          {/* Defs for subtle glow gradient */}
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              {color === 'emerald' && (
                <>
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </>
              )}
              {color === 'cyan' && (
                <>
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="#0284c7" />
                </>
              )}
              {color === 'amber' && (
                <>
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#d97706" />
                </>
              )}
              {color === 'rose' && (
                <>
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#e11d48" />
                </>
              )}
              {color === 'indigo' && (
                <>
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </>
              )}
            </linearGradient>
          </defs>

          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            className="stroke-neutral-800/80 fill-none"
          />

          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke={`url(#${gradientId})`}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
          <span className="text-xl font-bold font-display text-white tracking-tight">
            {valueText || `${Math.round(clamped)}%`}
          </span>
          {sublabel && (
            <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
              {sublabel}
            </span>
          )}
        </div>
      </div>
      {label && <span className="mt-2 text-xs font-medium text-neutral-300">{label}</span>}
    </div>
  );
};
