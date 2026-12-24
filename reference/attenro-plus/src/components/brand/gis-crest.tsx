import { cn } from '@/lib/utils';

interface GisCrestProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Gaborone International School (GIS) official shield emblem:
 * Navy shield (#0F2557), Gold double border & Torch (#FABC03),
 * Open Book (top-left), Classical Pillar (top-right), Laurel & Wave base.
 */
export function GisCrest({ size = 'md', className }: GisCrestProps) {
  const dims = {
    sm: 'h-9 w-9',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  }[size];

  return (
    <svg
      viewBox="0 0 64 72"
      className={cn(dims, 'shrink-0', className)}
      fill="none"
      aria-label="Gaborone International School Crest"
    >
      {/* Torch & Flame at top */}
      <path d="M32 2C34.5 5 35.5 7.5 34 10C33.3 11.2 31 11.2 30 10C28.5 7.8 29.8 5 32 2Z" fill="#FABC03" />
      <rect x="30.5" y="10" width="3" height="5" rx="1" fill="#FABC03" />

      {/* Outer Shield (#0F2557 fill + #FABC03 border) */}
      <path
        d="M10 14H54V36C54 51 43.5 61.5 32 67C20.5 61.5 10 51 10 36V14Z"
        fill="#0F2557"
        stroke="#FABC03"
        strokeWidth="2.5"
      />
      {/* Inner Gold Line */}
      <path
        d="M14 18H50V36C50 48.5 41.2 57.5 32 62.2C22.8 57.5 14 48.5 14 36V18Z"
        stroke="#FABC03"
        strokeWidth="1"
        strokeOpacity="0.85"
      />

      {/* Open Book (Upper-Left Quadrant) */}
      <path
        d="M18 25C20.5 24 23 24.5 25 26V34C23 32.8 20.5 32.5 18 33.2V25Z"
        fill="#FFFFFF"
      />
      <path
        d="M31 25C28.5 24 26 24.5 24.5 26V34C26.5 32.8 28.5 32.5 31 33.2V25Z"
        fill="#FFFFFF"
        fillOpacity="0.88"
      />

      {/* Classical Pillar (Upper-Right Quadrant) */}
      <rect x="38" y="23.5" width="10" height="2" rx="0.6" fill="#FFFFFF" />
      <rect x="39.5" y="26" width="2" height="7" fill="#FFFFFF" />
      <rect x="42.5" y="26" width="2" height="7" fill="#FFFFFF" />
      <rect x="45.5" y="26" width="1.5" height="7" fill="#FFFFFF" />
      <rect x="38" y="33.5" width="10" height="2" rx="0.6" fill="#FFFFFF" />

      {/* Laurel Wreath & Wave Lines (Lower Base) */}
      <path
        d="M20 43C24 41 28 45 32 43C36 41 40 45 44 43"
        stroke="#FABC03"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M22 49C25.5 53 29 55 32 56C35 55 38.5 53 42 49"
        stroke="#FABC03"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
