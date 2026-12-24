import { cn } from '@/lib/utils';

interface AttenroLogoProps {
  variant?: 'color' | 'dark' | 'mono';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Attenro+ primary wordmark featuring the lowercase rounded geometric wordmark
 * and the signature superscript "+" and baseline "." attendance mark.
 */
export function AttenroLogo({
  variant = 'color',
  showTagline = false,
  size = 'md',
  className,
}: AttenroLogoProps) {
  const sizeStyles = {
    sm: { text: 'text-[22px]', mark: 'h-[22px] w-[14px]', plus: 'w-2.5 h-2.5', dot: 'w-[5px] h-[5px]', tag: 'text-[7px] tracking-[0.16em]' },
    md: { text: 'text-[28px]', mark: 'h-[28px] w-[18px]', plus: 'w-3 h-3', dot: 'w-[6.5px] h-[6.5px]', tag: 'text-[8.5px] tracking-[0.18em]' },
    lg: { text: 'text-[40px]', mark: 'h-[40px] w-[24px]', plus: 'w-4 h-4', dot: 'w-[9px] h-[9px]', tag: 'text-[10.5px] tracking-[0.2em]' },
  }[size];

  const wordColor =
    variant === 'dark'
      ? 'text-white'
      : variant === 'mono'
        ? 'text-foreground'
        : 'text-[#E22D35] dark:text-white';

  const markColor = variant === 'mono' ? 'bg-foreground' : 'bg-[#E22D35]';

  return (
    <span className={cn('inline-flex flex-col select-none leading-none', className)}>
      <span className="inline-flex items-baseline">
        <span
          className={cn(
            'font-extrabold tracking-[-0.045em] leading-[0.88]',
            sizeStyles.text,
            wordColor
          )}
        >
          attenro
        </span>
        <span className={cn('relative inline-flex shrink-0 ml-[2px]', sizeStyles.mark)} aria-hidden="true">
          {/* Superscript + */}
          <span className={cn('relative inline-flex items-center justify-center -mt-[1px]', sizeStyles.plus)}>
            <span className={cn('absolute inset-x-0 h-[2.5px] rounded-full', markColor)} />
            <span className={cn('absolute inset-y-0 w-[2.5px] rounded-full', markColor)} />
          </span>
          {/* Baseline . */}
          <span
            className={cn(
              'absolute bottom-[2px] left-[2px] rounded-full',
              sizeStyles.dot,
              markColor
            )}
          />
        </span>
      </span>
      {showTagline && (
        <span
          className={cn(
            'mt-1.5 font-semibold uppercase',
            sizeStyles.tag,
            variant === 'dark' ? 'text-slate-300' : 'text-slate-navy dark:text-slate-300'
          )}
        >
          Attendance &amp; School Operations
        </span>
      )}
    </span>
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
