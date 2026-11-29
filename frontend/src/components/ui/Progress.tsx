import React from 'react';
import { motion } from 'framer-motion';

/* ─── Linear Progress ─────────────────────────────────────── */
interface LinearProgressProps {
  value: number; // 0-100
  color?: string;
  height?: number;
  showLabel?: boolean;
  className?: string;
  animated?: boolean;
}

export const LinearProgress: React.FC<LinearProgressProps> = ({
  value,
  color = '#D99335',
  height = 8,
  showLabel = false,
  className = '',
  animated = true,
}) => {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full ${className}`}>
      <div
        className="w-full rounded-full overflow-hidden bg-gray-100"
        style={{ height }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={animated ? { duration: 1, ease: 'easeOut' } : { duration: 0 }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-gray-500 mt-1 block text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
};

/* ─── Circular Progress ───────────────────────────────────── */
interface CircularProgressProps {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  size = 80,
  strokeWidth = 8,
  color = '#D99335',
  trackColor = '#F3F4F6',
  showLabel = true,
  label,
  className = '',
}) => {
  const clamped = Math.min(100, Math.max(0, value));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-navy leading-none">
            {clamped}%
          </span>
          {label && (
            <span className="text-xs text-gray-500 mt-0.5 leading-none">
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default { LinearProgress, CircularProgress };
