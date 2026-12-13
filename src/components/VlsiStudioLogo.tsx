import React from 'react';
import vlsiStudioLogoImg from '../assets/images/vlsi_studio_logo_1797178370579.jpg';

interface VlsiStudioLogoProps {
  className?: string;
}

export const VlsiStudioLogo: React.FC<VlsiStudioLogoProps> = ({
  className = 'h-8 w-8 rounded-md',
}) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-slate-700/80 bg-[#0B0E14] ${className}`}
    >
      <img
        src={vlsiStudioLogoImg}
        alt="VLSI Studio logo"
        referrerPolicy="no-referrer"
        className="h-full w-full scale-[1.52] object-cover object-center"
      />
    </span>
  );
};
