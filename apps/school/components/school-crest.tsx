'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useSchoolBrand } from '@/components/school-provider';

export interface SchoolCrestProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  tone?: 'dark' | 'light';
  subtitle?: string;
  className?: string;
  schoolNameOverride?: string;
  logoUrlOverride?: string | null;
}

const SIZE_MAP = {
  sm: 36,
  md: 48,
  lg: 64,
};

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return 'S';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export function SchoolCrest({
  size = 'md',
  showText = true,
  tone = 'dark',
  subtitle = 'Attendance & Notice Portal',
  className,
  schoolNameOverride,
  logoUrlOverride,
}: SchoolCrestProps) {
  const brand = useSchoolBrand();
  const schoolName = schoolNameOverride ?? brand.schoolName;
  const logoUrl = logoUrlOverride !== undefined ? logoUrlOverride : brand.logoUrl;
  const px = SIZE_MAP[size];
  const isLight = tone === 'light';
  const initials = getInitials(schoolName);

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${schoolName} Crest`}
          width={px}
          height={px}
          className="shrink-0 rounded-md object-contain"
          style={{ width: px, height: px }}
        />
      ) : (
        <svg
          width={px}
          height={px}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label={`${schoolName} Crest`}
          className="shrink-0"
        >
          <path
            d="M10 8H54V31C54 45.5 43.5 54.5 32 59C20.5 54.5 10 45.5 10 31V8Z"
            fill="var(--school-primary, #0F2557)"
            stroke="var(--school-secondary, #FABC03)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M14 11.5H50V30.5C50 42.6 41.4 50.3 32 54.4C22.6 50.3 14 42.6 14 30.5V11.5Z"
            stroke="var(--school-secondary, #FABC03)"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="var(--school-text-on-primary, #FFFFFF)"
            fontSize="16"
            fontWeight="700"
            fontFamily="system-ui, sans-serif"
          >
            {initials}
          </text>
        </svg>
      )}

      {showText && (
        <div className="leading-tight">
          <div
            className={cn(
              'font-bold uppercase tracking-wide',
              size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm',
              isLight ? 'text-white' : 'text-gisNavy'
            )}
          >
            {schoolName}
          </div>
          {subtitle ? (
            <div
              className={cn(
                'font-medium',
                size === 'sm' ? 'text-[11px]' : 'text-xs',
                isLight ? 'text-gisGold' : 'text-textMuted'
              )}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
