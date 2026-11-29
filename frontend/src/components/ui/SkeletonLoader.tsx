import React from 'react';

/* ─── Helpers ─────────────────────────────────────────────── */
const Shimmer: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <div
    className={`animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:400%_100%] rounded ${className}`}
    style={{
      backgroundSize: '400% 100%',
      animation: 'shimmer 1.6s infinite linear',
      ...style,
    }}
  />
);

/* ─── Card Skeleton ───────────────────────────────────────── */
export const CardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 p-6 shadow-sm ${className}`}>
    <Shimmer className="h-10 w-10 rounded-xl mb-4" />
    <Shimmer className="h-4 w-3/4 mb-2 rounded-md" />
    <Shimmer className="h-3 w-full mb-1 rounded-md" />
    <Shimmer className="h-3 w-5/6 rounded-md" />
  </div>
);

export const SkeletonCard = CardSkeleton;

/* ─── Text Lines Skeleton ─────────────────────────────────── */
export const TextSkeleton: React.FC<{ lines?: number; className?: string }> = ({
  lines = 3,
  className = '',
}) => (
  <div className={`space-y-2 ${className}`}>
    {Array.from({ length: lines }).map((_, i) => (
      <Shimmer
        key={i}
        className={`h-3 rounded-md ${i === lines - 1 ? 'w-4/6' : 'w-full'}`}
      />
    ))}
  </div>
);

/* ─── Avatar Skeleton ─────────────────────────────────────── */
export const AvatarSkeleton: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => (
  <Shimmer
    className={`rounded-full flex-shrink-0 ${className}`}
    style={{ width: size, height: size } as React.CSSProperties}
  />
);

/* ─── Chart Placeholder Skeleton ─────────────────────────── */
export const ChartSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-100 p-6 shadow-sm ${className}`}>
    <Shimmer className="h-4 w-1/3 mb-6 rounded-md" />
    <div className="flex items-end gap-3 h-32">
      {[60, 80, 50, 90, 70, 85, 65].map((h, i) => (
        <Shimmer
          key={i}
          className="flex-1 rounded-t-md"
          style={{ height: `${h}%` } as React.CSSProperties}
        />
      ))}
    </div>
  </div>
);

/* Global shimmer keyframe — inject once */
const shimmerStyle = `
@keyframes shimmer {
  0%   { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
`;

export const SkeletonLoader: React.FC = () => (
  <>
    <style>{shimmerStyle}</style>
    <div className="space-y-6 p-6">
      <CardSkeleton />
      <TextSkeleton lines={4} />
      <div className="flex gap-4">
        <AvatarSkeleton size={48} />
        <TextSkeleton lines={2} className="flex-1" />
      </div>
      <ChartSkeleton />
    </div>
  </>
);

export default SkeletonLoader;
