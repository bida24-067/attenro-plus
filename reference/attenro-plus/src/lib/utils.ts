import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBWP(amount: number): string {
  return `P${amount.toLocaleString('en-BW')}`;
}
