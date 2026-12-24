import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  MailCheck,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { AttenroLogo } from '@/components/brand/attenro-logo';
import { formatBWP } from '@/lib/utils';

const FEATURES = [
  {
    icon: Clock,
    title: '6-Digit Smartboard Check-In',
    description:
      'Launch a timetable-linked or ad-hoc session in one tap. Students check in on mobile with a rotating 6-digit code, or teachers toggle Quick-Tap manual rosters.',
  },
  {
    icon: MailCheck,
    title: 'Delayed Absence Parent Alerts',
    description:
      'Unexplained absences trigger branded email alerts after a 15-minute grace window—so brief late arrivals never cause false-alarm emails to parents.',
  },
  {
    icon: Layers,
    title: 'Zero-Bloat, One-Year-Group Pilot',
    description:
      'Start with a single year group and morning absence follow-up—no forced full-school LMS migration or heavy curriculum setup.',
  },
  {
    icon: ShieldCheck,
    title: 'Isolated Per-School D1 & R2',
    description:
      'Every school gets its own subdomain (<school>.attenro.com), dedicated Cloudflare D1 database, and isolated R2 file storage, built with Botswana Data Protection Act 2024 in mind.',
  },
  {
    icon: Bell,
    title: 'Form-Filtered Notice Board',
    description:
      'Pin urgent announcements to Form 1–4, parents, or whole-school feeds without cluttering WhatsApp groups or parent inboxes.',
  },
  {
    icon: Globe2,
    title: 'Gaborone Support & BWP Billing',
    description:
      'On-site training, same-day help in Africa/Gaborone time, and transparent Botswana Pula invoicing—instead of offshore ticket queues and USD quotes.',
  },
];

const VALUE_PILLARS = [
  {
    title: 'Published Pula Pricing',
    detail: 'Clear BWP tiers invoiced locally—no custom USD quotes or exchange-rate surprises.',
  },
  {
    title: 'Someone in Gaborone',
    detail: 'On-site staff training and same-day help in Botswana time instead of overseas ticket queues.',
  },
  {
    title: 'Start Small, Prove Value',
    detail: 'Pilot with one year group and absence follow-up without replacing your whole curriculum system.',
  },
  {
    title: 'Built for Primary & High School',
    detail: 'Works across PSLE primary and Cambridge high school campuses without forcing Primary teachers into an IB LMS.',
  },
];

const PRICING_PREVIEW = [
  {
    name: 'Starter',
    audience: 'Small academies up to 200 learners',
    priceBwp: 2950,
    highlight: false,
    features: [
      '6-digit code & manual attendance',
      'Form-filtered notice board',
      'Up to 2,500 SES emails / mo',
      'Dedicated D1 database & subdomain',
    ],
  },
  {
    name: 'School Ops+',
    audience: 'Private schools up to 750 learners',
    priceBwp: 6700,
    highlight: true,
    features: [
      'Everything in Starter',
      'Timetable-linked & ad-hoc sessions',
      'Delayed absence alerts & excuse notes',
      'Parent OTP login & gradebook',
      'Up to 15,000 SES emails / mo',
    ],
  },
  {
    name: 'Campus Group',
    audience: 'Multi-campus & 750+ learners',
    priceBwp: 12200,
    highlight: false,
    features: [
      'Everything in School Ops+',
      'Separate subdomains & D1 per campus',
      'On-site onboarding in Gaborone',
      'Custom school branding & logo',
    ],
  },
];

export default function MarketingHomePage() {
  return (
    <div>
      {/* Hero Section — Cruip Simple Light architectural grid */}
      <section className="relative overflow-hidden pb-20 pt-14 sm:pt-20">
        <div className="bg-architectural-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_40%,transparent_100%)]" />

        <div className="relative mx-auto max-w-6xl px-6 text-center">
          <div
            className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs"
            style={{ '--stagger': '0ms' } as React.CSSProperties}
          >
            <span className="h-2 w-2 rounded-full bg-[#E22D35]" />
            Built for Gaborone Private &amp; International Schools
          </div>

          <h1
            className="animate-fade-up mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-[-0.035em] text-[#1E293B] sm:text-6xl sm:leading-[1.06]"
            style={{ '--stagger': '50ms' } as React.CSSProperties}
          >
            Registers and parent updates{' '}
            <span className="text-[#E22D35]">built around your school</span>
          </h1>

          <p
            className="animate-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
            style={{ '--stagger': '100ms' } as React.CSSProperties}
          >
            <strong>Attenro+</strong> unifies 6-digit classroom check-ins, Form 1–4 rosters,
            instant parent absence alerts, gradebook tracking, and school notices—billed locally in{' '}
            <strong>Botswana Pula (BWP)</strong> with same-day support in Gaborone.
          </p>

          <div
            className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ '--stagger': '150ms' } as React.CSSProperties}
          >
            <Button size="lg" asChild>
              <Link href="/demo">
                Try Interactive Demo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="bg-white">
              <Link href="/contact">Book a Gaborone Demo</Link>
            </Button>
          </div>

          {/* Dark Slate Navy Product Preview Shell */}
          <div
            className="animate-fade-up mx-auto mt-14 max-w-5xl rounded-2xl border border-slate-800 bg-[#1E293B] p-2 shadow-[0_28px_70px_-20px_rgba(15,23,42,0.45)]"
            style={{ '--stagger': '200ms' } as React.CSSProperties}
          >
            <div className="flex items-center justify-between rounded-t-xl border-b border-slate-700/80 bg-[#0F172A] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E22D35]" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="rounded-md bg-slate-800 px-3 py-1 font-mono text-[11px] text-slate-300">
                kalahari.attenro.com/attendance
              </div>
              <AttenroLogo variant="dark" size="sm" className="hidden origin-right scale-[0.7] sm:inline-flex" />
            </div>

            <div className="grid items-stretch gap-4 rounded-b-xl bg-[#0F172A]/60 p-5 text-left md:grid-cols-12">
              {/* Left tile: Live 6-digit code card */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-700/80 bg-[#1E293B] p-5 md:col-span-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Active Session · Period 2
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Open
                    </span>
                  </div>
                  <p className="mt-2.5 text-base font-semibold text-white">
                    Form 4A — IGCSE Mathematics
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    MATH-0580 · Block B Room 204 · 08:00 CAT
                  </p>
                </div>

                <div className="my-5 rounded-xl border border-[#E22D35]/40 bg-[#0F172A] px-4 py-6 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Student Check-In Code
                  </p>
                  <p className="mt-1.5 font-mono text-4xl font-bold tracking-[0.24em] text-white tabular-nums">
                    482915
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-700/60 pt-3 text-xs text-slate-300">
                  <span>Checked in: 24 / 26</span>
                  <span className="font-mono font-semibold text-emerald-400">92.3% live</span>
                </div>
              </div>

              {/* Right column: Equal-height KPIs + Roster Feed */}
              <div className="flex flex-col gap-3 md:col-span-7">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Present Today', value: '96.4%', sub: '+1.2% vs Tue' },
                    { label: 'Active Codes', value: '14', sub: 'Across F1–F4' },
                    { label: 'SES Alerts Sent', value: '8', sub: 'Delivered 100%' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="flex flex-col justify-between rounded-xl border border-slate-700/80 bg-[#1E293B] p-3.5"
                    >
                      <p className="text-[11px] font-medium text-slate-400">{kpi.label}</p>
                      <p className="mt-1.5 font-mono text-xl font-bold text-white tabular-nums">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-[11px] text-emerald-400">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-1 flex-col justify-between rounded-xl border border-slate-700/80 bg-[#1E293B] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Live Roster Feed</span>
                    <span className="font-mono text-[11px] text-slate-400">Africa/Gaborone</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {[
                      { name: 'Kagiso Motsumi', code: 'KHS-2026-0104', status: 'Present', method: 'Code · 08:02', color: 'text-emerald-300 bg-emerald-500/15' },
                      { name: 'Thabo Molefe', code: 'KHS-2026-0129', status: 'Late', method: 'Manual · 08:14', color: 'text-amber-300 bg-amber-500/15' },
                      { name: 'Pula Sebego', code: 'KHS-2026-0155', status: 'Alert Sent', method: 'SES · 08:16', color: 'text-rose-300 bg-[#E22D35]/20' },
                    ].map((row) => (
                      <div
                        key={row.code}
                        className="flex items-center justify-between rounded-lg bg-[#0F172A]/70 px-3 py-2 text-xs"
                      >
                        <div>
                          <p className="font-medium text-slate-100">{row.name}</p>
                          <p className="font-mono text-[10px] text-slate-400">{row.code}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="hidden text-[11px] text-slate-400 sm:inline">{row.method}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${row.color}`}>
                            {row.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid — Uniform height tiles */}
      <section id="features" className="border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="red" className="mb-3">
              <Sparkles className="h-3 w-3" />
              Core Operations Suite
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#1E293B] sm:text-4xl">
              Everything a high-trust school runs every morning
            </h2>
            <p className="mt-3 text-slate-600">
              Engineered on Cloudflare Workers &amp; D1 SQLite so teachers never wait for a spinner
              during first period.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <Card
                key={feature.title}
                className="card-lift group flex h-full flex-col border-slate-200/90 bg-[#F8FAFC]/60 hover:border-slate-300 hover:bg-white hover:shadow-md"
              >
                <CardContent className="flex flex-1 flex-col p-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDECEC] text-[#E22D35] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-105 motion-reduce:group-hover:scale-100">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#1E293B]">{feature.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Why Local Private Schools Choose Attenro+ */}
          <div className="mt-16 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
            <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#E22D35]">
                  Built for Botswana Private Schools
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-[#1E293B]">
                  Focused daily operations without global LMS bloat
                </h3>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {VALUE_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <h4 className="text-sm font-bold text-[#1E293B]">{pillar.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BWP Pricing Preview — Bottom-aligned CTAs */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <Badge variant="outline" className="mb-3 bg-white">Transparent Local Billing</Badge>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">
                Simple monthly pricing in BWP
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Transparent monthly pricing invoiced locally in Botswana Pula, with zero foreign-exchange surprises.
              </p>
            </div>
            <Button variant="outline" asChild className="bg-white">
              <Link href="/pricing">
                View Full Pricing Details
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
            {PRICING_PREVIEW.map((tier) => (
              <Card
                key={tier.name}
                className={
                  tier.highlight
                    ? 'relative flex h-full flex-col border-2 border-[#E22D35] bg-white shadow-lg'
                    : 'flex h-full flex-col border-slate-200 bg-white'
                }
              >
                {tier.highlight && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[#E22D35] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                    Most Popular
                  </span>
                )}
                <CardContent className="flex flex-1 flex-col p-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#1E293B]">{tier.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{tier.audience}</p>
                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="font-mono text-3xl font-extrabold text-[#1E293B] tabular-nums">
                        {formatBWP(tier.priceBwp)}
                      </span>
                      <span className="text-xs font-medium text-slate-500">/ month</span>
                    </div>
                  </div>

                  <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
                    {tier.features.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E22D35]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 pt-2">
                    <Button
                      className="w-full"
                      variant={tier.highlight ? 'default' : 'navy'}
                      asChild
                    >
                      <Link href="/contact">Request School Quote</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="rounded-3xl bg-[#1E293B] px-8 py-14 text-center text-white shadow-xl sm:px-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
              <Users className="h-3.5 w-3.5 text-[#E22D35]" />
              Pilot Onboarding Open · Term 2
            </div>
            <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Launch your school subdomain in one afternoon
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
              Bring your Form 1–4 CSV roster. We provision your isolated Cloudflare D1 database,
              Better Auth roles, and Amazon SES alert domain for you.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/contact">Schedule On-Campus Demo</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-slate-600 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <Link href="/dashboard">Try Sample Dashboard</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
