'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react';
import { GisCrest } from '@/components/brand/gis-crest';
import { AttenroLogo } from '@/components/brand/attenro-logo';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getGaboroneNow } from '@/lib/gaborone-time';
import { getSchoolBranding, type SchoolBranding } from '@/lib/school-branding';
import { authClient } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

export interface SchoolNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

interface SchoolShellProps {
  children: React.ReactNode;
  roleLabel: string;
  userName: string;
  userSubtitle?: string;
  navItems: SchoolNavItem[];
  schoolSlug?: string;
}

function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export function SchoolShell({
  children,
  roleLabel,
  userName,
  userSubtitle,
  navItems,
  schoolSlug = 'gis',
}: SchoolShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clockLabel, setClockLabel] = useState('CAT');

  const school: SchoolBranding = getSchoolBranding(schoolSlug);

  useEffect(() => {
    setMounted(true);
    const updateClock = () => {
      const now = getGaboroneNow();
      setClockLabel(`${now.dayName} ${now.timeHHMM} CAT`);
    };
    updateClock();
    const id = setInterval(updateClock, 30_000);
    return () => clearInterval(id);
  }, []);

  async function handleSignOut() {
    try {
      await authClient.signOut();
    } catch {
      // ignore in demo/preview mode
    }
    router.push('/login');
  }

  const SidebarBody = (
    <div
      className="flex h-full flex-col text-white"
      style={{ backgroundColor: school.primaryColor }}
    >
      {/* School Crest & Name */}
      <div className="flex items-center justify-between border-b border-white/15 px-4 py-4">
        <Link
          href={navItems[0]?.href || '/'}
          className="flex min-w-0 items-center gap-3"
          onClick={() => setMobileOpen(false)}
        >
          {school.crestType === 'gis' ? (
            <GisCrest size="sm" />
          ) : (
            <AttenroLogo variant="dark" size="sm" />
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold uppercase tracking-wider text-white">
              {school.name}
            </p>
            <p
              className="truncate text-[10px] font-semibold tracking-wide"
              style={{ color: school.accentColor }}
            >
              {roleLabel} · {school.formsLabel}
            </p>
          </div>
        </Link>
        <button
          type="button"
          className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role-Isolated Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="School navigation">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin' &&
              item.href !== '/teacher' &&
              item.href !== '/student' &&
              item.href !== '/parent' &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/15 text-white font-semibold shadow-2xs'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              )}
              style={
                isActive
                  ? { borderLeft: `3px solid ${school.accentColor}` }
                  : undefined
              }
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.badge && (
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold leading-none text-[#0F2557]"
                  style={{ backgroundColor: school.accentColor }}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Subtle Powered-by Attenro+ Footer */}
      <div className="border-t border-white/15 p-3">
        <div className="rounded-xl bg-black/20 px-3 py-2.5">
          <div className="flex items-center justify-between">
            <AttenroLogo variant="dark" size="sm" className="origin-left scale-[0.65]" />
            <span className="font-mono text-[10px] text-white/65">{school.frameworkLabel}</span>
          </div>
          <p className="mt-1 truncate text-[10px] text-white/60">{school.campus}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="flex min-h-screen bg-[#FBFBFB] text-[#0F172A] dark:bg-[#0B1220] dark:text-[#F8FAFC]"
      style={
        {
          '--school-primary': school.primaryColor,
          '--school-accent': school.accentColor,
        } as React.CSSProperties
      }
    >
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 lg:block">
        {SidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[272px] shadow-xl">
            {SidebarBody}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-foreground">{school.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">
                {roleLabel} {userSubtitle ? `· ${userSubtitle}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground md:inline-flex">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: school.accentColor }}
              />
              {clockLabel}
            </span>

            <Button
              variant="outline"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {mounted && theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <div className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5">
              <Avatar className="h-7 w-7">
                <AvatarFallback
                  className="text-[10px] font-bold text-white"
                  style={{ backgroundColor: school.primaryColor }}
                >
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-xs font-semibold text-foreground sm:inline">
                {userName}
              </span>
            </div>

            <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
