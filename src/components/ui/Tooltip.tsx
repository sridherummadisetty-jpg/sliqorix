import React from 'react';

interface TooltipProps {
  content: string;
  enabled?: boolean;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  enabled = true,
  children,
}) => {
  if (!enabled) {
    return <>{children}</>;
  }

  return (
    <div className="group/tip relative flex items-center">
      {children}
      <div
        role="tooltip"
        className="pointer-events-none invisible absolute left-full top-1/2 z-50 ml-2.5 -translate-y-1/2 rounded-md border border-slate-700 bg-[#191F2B] px-2.5 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-lg transition-opacity duration-150 group-hover/tip:visible group-hover/tip:opacity-100 whitespace-nowrap"
      >
        {content}
      </div>
    </div>
  );
};
