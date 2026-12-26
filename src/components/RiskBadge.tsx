import React from 'react';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  level: RiskLevel;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  score,
  size = 'md',
  showPulse = true,
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-2 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2.5 font-semibold',
  };

  const styleConfig = {
    High: {
      bg: 'bg-rose-950/70 border-rose-600/80 text-rose-200',
      dot: 'bg-rose-500 shadow-rose-500/50',
      label: 'HIGH RISK',
    },
    Medium: {
      bg: 'bg-amber-950/70 border-amber-600/80 text-amber-200',
      dot: 'bg-amber-400 shadow-amber-400/50',
      label: 'MEDIUM RISK',
    },
    Low: {
      bg: 'bg-emerald-950/70 border-emerald-600/80 text-emerald-200',
      dot: 'bg-emerald-400 shadow-emerald-400/50',
      label: 'LOW RISK',
    },
  };

  const conf = styleConfig[level];

  return (
    <span
      className={`inline-flex items-center rounded border tracking-wide uppercase font-mono shadow-sm ${conf.bg} ${sizeClasses[size]}`}
    >
      <span className="relative flex h-2 w-2">
        {showPulse && level === 'High' && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${conf.dot}`} />
      </span>
      <span>{conf.label}</span>
      {score !== undefined && (
        <span className="font-mono text-slate-300 border-l border-slate-700/80 pl-1.5 opacity-90">
          {score}/100
        </span>
      )}
    </span>
  );
};
