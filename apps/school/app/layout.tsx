import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '@/components/ui/use-toast';
import { SchoolProvider, type SchoolBrandContextValue } from '@/components/school-provider';
import { buildSchoolCssVars } from '@/lib/school-theme';
import { resolveHostTarget } from '@/lib/tenant';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const DEFAULT_BRAND: SchoolBrandContextValue = {
  schoolName: 'Attenro School Portal',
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

async function loadHostBrand(): Promise<SchoolBrandContextValue> {
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const { env } = await getCloudflareContext({ async: true });
    const reqHeaders = await headers();
    const host = reqHeaders.get('host') || '';
    const target = await resolveHostTarget(env, host);

    if (target.kind === 'super_admin') {
      return {
        schoolName: 'Attenro+ Super Admin',
        schoolSlug: 'admin',
        logoUrl: null,
        formNames: [],
        palette: {
          primary: '#1E293B',
          secondary: '#E22D35',
          surface: '#F8FAFC',
          textOnPrimary: '#FFFFFF',
        },
      };
    }

    return {
      schoolName: target.school.name,
      schoolSlug: target.school.slug,
      logoUrl: target.school.logoKey ? '/api/school/logo' : null,
      formNames: target.school.formNames,
      palette: target.school.palette,
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const brand = await loadHostBrand();
  return {
    title: `${brand.schoolName} | Attendance & Operations`,
    description: `Attendance & Notice Portal for ${brand.schoolName}.`,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const brand = await loadHostBrand();
  const cssVars = buildSchoolCssVars(brand.palette);

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
      style={cssVars as React.CSSProperties}
    >
      <body className="min-h-screen bg-canvas font-sans text-textPrimary antialiased">
        <SchoolProvider value={brand}>
          <ToastProvider>{children}</ToastProvider>
        </SchoolProvider>
      </body>
    </html>
  );
}
