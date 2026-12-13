import React from 'react';

interface SurfacePanelProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const SurfacePanel: React.FC<SurfacePanelProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  return (
    <div
      className={`min-w-0 rounded-xl border border-slate-800/80 bg-[#131720] ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
