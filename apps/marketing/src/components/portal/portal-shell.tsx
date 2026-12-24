'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Bell,
  BookOpen,
  CalendarClock,
  Check,
  ChevronsUpDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { AttenroLogo, AttenroMark } from '@/components/brand/attenro-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SCHOOL_OPTIONS, type SchoolOption } from '@/lib/mock-data';
import { getGaboroneNow } from '@/lib/gaborone-time';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/notices', label: 'Notices', icon: Bell, badge: '2' },
    ],
  },
  {
    label: 'Attendance',
    items: [
      { href: '/attendance', label: 'Live Roster & Code', icon: ClipboardCheck },
      { href: '/attendance/sessions', label: 'Session Manager', icon: CalendarClock },
    ],
  },
  {
    label: 'School Ops',
    items: [
      { href: '/classes', label: 'Form 1–4 Classes', icon: BookOpen },
      { href: '/users', label: 'Users & Roles', icon: Users },
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState<SchoolOption>(SCHOOL_OPTIONS[0]);
  const [clockLabel, setClockLabel] = useState('CAT');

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

  const SidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <AttenroLogo size="sm" />
        </Link>
        <button
          type="button"
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* School Switcher */}
      <div className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-card px-2.5 py-2 text-left transition-colors hover:bg-accent cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <AttenroMark className="h-8 w-8 rounded-lg" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-foreground">
                    {selectedSchool.name}
                  </p>
                  <p className="truncate font-mono text-[10px] text-muted-foreground">
                    {selectedSchool.slug}.attenro.com
                  </p>
                </div>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel>Switch School Tenant</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {SCHOOL_OPTIONS.map((school) => (
              <DropdownMenuItem
                key={school.slug}
                onSelect={() => setSelectedSchool(school)}
                className="flex items-start justify-between py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{school.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {school.framework} · {school.studentsCount} learners
                  </p>
                </div>
                {selectedSchool.slug === school.slug && (
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2" aria-label="Portal navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive =
                  item.href === '/attendance'
                    ? pathname === '/attendance'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[#FDECEC] text-[#B91C22] dark:bg-[#E22D35]/15 dark:text-[#FCA5A5]'
                          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            isActive ? 'text-[#E22D35]' : 'text-muted-foreground'
                          )}
                        />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#E22D35] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white leading-none">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom meta */}
      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-foreground">
            <span>D1 Tenant Status</span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Healthy
            </span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-muted-foreground">
            SES · {selectedSchool.forms} · {selectedSchool.framework}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-sidebar-border lg:block sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[270px] border-r border-sidebar-border shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Studio Admin Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="relative hidden max-w-sm flex-1 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search students, Form classes, or codes..."
                className="h-9 bg-muted/50 pl-9 border-transparent focus-visible:bg-card focus-visible:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E22D35]" />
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

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full p-0.5 pr-2 transition-colors hover:bg-accent cursor-pointer"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>MK</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-left text-xs md:block">
                    <span className="block font-semibold text-foreground leading-tight">Dr. M. Kgosi</span>
                    <span className="block text-[10px] text-muted-foreground">School Admin</span>
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings className="h-4 w-4" />
                    School Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <LayoutDashboard className="h-4 w-4" />
                    Marketing Site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/login" className="text-rose-600 focus:text-rose-600">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
