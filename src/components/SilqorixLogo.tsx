import React from 'react';

export const SILQORIX_LOGO_SRC =
  '/assets/aistudio/390D6888-6296-4706-8C25-E2F7D6D0FF27_2288d197.png';

interface SilqorixLogoProps {
  className?: string;
}

export const SilqorixLogo: React.FC<SilqorixLogoProps> = ({
  className = 'h-9 w-9 rounded-lg',
}) => (
  <span
    className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-sm ${className}`}
  >
    <img
      src={SILQORIX_LOGO_SRC}
      alt="SILQORIX logo"
      className="h-full w-full scale-[1.52] object-cover object-center"
    />
  </span>
);
