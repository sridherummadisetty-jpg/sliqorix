import React from 'react';

interface LoadingStateProps {
  label?: string;
  rows?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Loading workspace data...',
  rows = 3,
}) => {
  return (
    <div className="space-y-2.5" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-11 w-full animate-pulse rounded-lg border border-slate-800/80 bg-[#131720]"
        />
      ))}
    </div>
  );
};
