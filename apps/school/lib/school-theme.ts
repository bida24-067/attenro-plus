import type { SchoolPalette } from '@/lib/tenant';

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function shadeHex(hex: string, factor: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const [r, g, b] = rgb;
  if (factor < 0) {
    const k = 1 + factor;
    return toHex(r * k, g * k, b * k);
  }
  return toHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

export function buildSchoolCssVars(palette: SchoolPalette): Record<string, string> {
  return {
    '--school-primary': palette.primary,
    '--school-primary-dark': shadeHex(palette.primary, -0.35),
    '--school-secondary': palette.secondary,
    '--school-secondary-dark': shadeHex(palette.secondary, -0.15),
    '--school-secondary-light': shadeHex(palette.secondary, 0.88),
    '--school-surface': palette.surface,
    '--school-text-on-primary': palette.textOnPrimary,
  };
}
