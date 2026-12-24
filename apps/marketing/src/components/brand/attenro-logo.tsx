import { cn } from '@/lib/utils';

interface AttenroLogoProps {
  variant?: 'color' | 'dark' | 'mono';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { width: 112, height: 28 },
  md: { width: 144, height: 36 },
  lg: { width: 196, height: 48 },
};

/**
 * Attenro+ primary vector SVG wordmark:
 * lowercase "attenro" with red "+" at top right and red "." below it.
 */
export function AttenroLogo({
  variant = 'color',
  showTagline = false,
  size = 'md',
  className,
}: AttenroLogoProps) {
  const dims = SIZE_MAP[size];
  const wordFill =
    variant === 'dark' ? '#FFFFFF' : variant === 'mono' ? '#1E293B' : '#E22D35';
  const markFill = variant === 'mono' ? '#1E293B' : '#E22D35';
  const taglineFill = variant === 'dark' ? '#CBD5E1' : '#1E293B';
  const totalHeight = showTagline ? dims.height + 14 : dims.height;

  return (
    <svg
      width={dims.width}
      height={totalHeight}
      viewBox={`0 0 180 ${showTagline ? 62 : 44}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={showTagline ? 'attenro+ Attendance & School Operations' : 'attenro+'}
      className={cn('inline-block shrink-0 select-none', className)}
    >
      {/* Vectorized geometric wordmark paths / text artwork */}
      <text
        x="0"
        y="34"
        fill={wordFill}
        fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
        fontSize="36"
        fontWeight="800"
        letterSpacing="-1.8"
      >
        attenro
      </text>
      {/* Superscript + */}
      <rect x="139" y="6" width="14" height="3.6" rx="1.8" fill={markFill} />
      <rect x="144.2" y="0.8" width="3.6" height="14" rx="1.8" fill={markFill} />
      {/* Baseline dot */}
      <circle cx="146" cy="30.5" r="4" fill={markFill} />

      {showTagline && (
        <text
          x="1"
          y="55"
          fill={taglineFill}
          fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          fontSize="9.2"
          fontWeight="700"
          letterSpacing="1.4"
        >
          ATTENDANCE &amp; SCHOOL OPERATIONS
        </text>
      )}
    </svg>
  );
}

export function AttenroMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E22D35] shadow-xs',
        className
      )}
      aria-label="Attenro+"
    >
      <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
        <text
          x="3.5"
          y="26.5"
          fill="#FFFFFF"
          fontSize="24"
          fontWeight="800"
          fontFamily="var(--font-plus-jakarta), system-ui, sans-serif"
          letterSpacing="-1"
        >
          a
        </text>
        <rect x="23" y="6.5" width="2.8" height="9" rx="1.4" fill="#FFFFFF" />
        <rect x="19.9" y="9.6" width="9" height="2.8" rx="1.4" fill="#FFFFFF" />
        <circle cx="24" cy="24.5" r="2.9" fill="#FFFFFF" />
      </svg>
    </span>
  );
}
