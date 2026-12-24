import Link from 'next/link';
import { Check, Minus, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatBWP } from '@/lib/utils';

export const metadata = {
  title: 'Pricing (BWP)',
};

const TIERS = [
  {
    name: 'Starter',
    monthly: 3500,
    annualPerMonth: 2950,
    cap: 'Up to 200 learners',
    badge: 'Ideal for boutique schools',
    cta: 'Start Pilot',
    highlight: false,
    items: [
      'Isolated <school>.attenro.com subdomain & D1 DB',
      '6-digit code & manual attendance sessions',
      'Form-filtered notice board',
      '2,500 Amazon SES emails / month',
      'Role-based Better Auth (Admin, Teacher, Student, Parent)',
    ],
  },
  {
    name: 'School Ops+',
    monthly: 7900,
    annualPerMonth: 6700,
    cap: 'Up to 750 learners',
    badge: 'Most Popular in Gaborone',
    cta: 'Book School Ops+ Demo',
    highlight: true,
    items: [
      'Everything in Starter',
      'Timetable-linked & ad-hoc club/exam sessions',
      'Configurable Cambridge IGCSE / IB / Foundation templates',
      'Instant absence alerts & parent OTP magic login',
      '15,000 Amazon SES emails / month',
      'Custom school crest, colors & Africa/Gaborone rules',
    ],
  },
  {
    name: 'Campus Group',
    monthly: 14500,
    annualPerMonth: 12200,
    cap: '750+ learners · Multi-campus',
    badge: 'Enterprise SLA',
    cta: 'Talk to Sales',
    highlight: false,
    items: [
      'Everything in School Ops+',
      'School switcher across multiple campuses',
      'Two-way SIS CSV/API sync & audit logs',
      'Dedicated on-campus staff training in Gaborone',
      'Custom email volume & SLA uptime guarantee',
    ],
  },
];

const COMPARISON_ROWS = [
  { feature: 'Estimated annual cost (500 students)', attenro: 'P80,400 / yr', managebac: '~P160,000–P240,000*', toddle: '~P180,000–P260,000*' },
  { feature: 'Local BWP invoicing (no FX risk)', attenro: true, managebac: false, toddle: false },
  { feature: '6-digit smartboard attendance check-in', attenro: true, managebac: false, toddle: false },
  { feature: 'Multi-framework templates (IGCSE / IB)', attenro: true, managebac: true, toddle: true },
  { feature: 'Per-school isolated SQLite DB at edge', attenro: true, managebac: false, toddle: false },
  { feature: 'Automated SES absence email alerts', attenro: true, managebac: 'Add-on', toddle: 'Add-on' },
  { feature: 'Passwordless Parent Email OTP', attenro: true, managebac: false, toddle: true },
  { feature: 'Gaborone on-site onboarding support', attenro: true, managebac: false, toddle: false },
];

function CellValue({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="mx-auto h-4 w-4 text-emerald-600" />;
  if (value === false) return <Minus className="mx-auto h-4 w-4 text-slate-300" />;
  return <span className="text-xs font-medium text-slate-600">{value}</span>;
}

export default function PricingPage() {
  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="red" className="mb-3">Botswana Pula (BWP) Pricing</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1E293B] sm:text-5xl">
            Predictable school pricing, built for local budgets
          </h1>
          <p className="mt-4 text-base text-slate-600">
            Transparent flat monthly tiers with unlimited teachers, parents, and attendance sessions—no
            per-module USD surprise invoices.
          </p>
        </div>

        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <Card
              key={tier.name}
              className={
                tier.highlight
                  ? 'relative flex h-full flex-col border-2 border-[#E22D35] bg-white shadow-xl'
                  : 'flex h-full flex-col border-slate-200 bg-white'
              }
            >
              {tier.highlight && (
                <span className="absolute -top-3 left-6 rounded-full bg-[#E22D35] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  {tier.badge}
                </span>
              )}
              <CardContent className="flex flex-1 flex-col p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {tier.cap}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#1E293B]">{tier.name}</h2>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-mono text-4xl font-extrabold text-[#1E293B] tabular-nums">
                      {formatBWP(tier.annualPerMonth)}
                    </span>
                    <span className="text-xs text-slate-500">/ mo billed annually</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    or {formatBWP(tier.monthly)} / mo billed termly
                  </p>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
                  {tier.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E22D35]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-2">
                  <Button
                    className="w-full"
                    variant={tier.highlight ? 'default' : 'navy'}
                    asChild
                  >
                    <Link href="/contact">
                      {tier.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h2 className="text-xl font-bold text-[#1E293B]">
            Ready to pilot with one year group?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Start with one year group and absence follow-up, with on-site training and local support in Gaborone.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button asChild>
              <Link href="/demo">Try Interactive Demo</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/contact">Book a Walkthrough</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
