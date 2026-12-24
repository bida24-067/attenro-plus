'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { AttenroLogo } from '@/components/brand/attenro-logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Request Demo' },
];

export function MarketingHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-slate-200/80 bg-white/85 px-4 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-md">
        <Link href="/" className="flex items-center">
          <AttenroLogo size="sm" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Marketing navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-slate-100 text-slate-navy'
                    : 'text-slate-600 hover:bg-slate-100/70 hover:text-slate-navy'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="text-slate-700">
            <Link href="/demo">Live Demo</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/dashboard">
              Open Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
