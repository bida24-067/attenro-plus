'use client';

import * as React from 'react';
import type { SchoolPalette } from '@/lib/tenant';

export interface SchoolBrandContextValue {
  schoolName: string;
  schoolSlug: string;
  logoUrl: string | null;
  formNames: string[];
  palette: SchoolPalette;
}

const DEFAULT_BRAND: SchoolBrandContextValue = {
  schoolName: 'Attenro School',
  schoolSlug: 'school',
  logoUrl: null,
  formNames: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
  palette: {
    primary: '#0F2557',
    secondary: '#FABC03',
    surface: '#F8FAFC',
    textOnPrimary: '#FFFFFF',
  },
};

const SchoolBrandContext = React.createContext<SchoolBrandContextValue>(DEFAULT_BRAND);

export function SchoolProvider({
  value,
  children,
}: {
  value: SchoolBrandContextValue;
  children: React.ReactNode;
}) {
  return (
    <SchoolBrandContext.Provider value={value}>{children}</SchoolBrandContext.Provider>
  );
}

export function useSchoolBrand(): SchoolBrandContextValue {
  return React.useContext(SchoolBrandContext);
}
