import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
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
      'Timetable-linked & ad-hoc sessions',
      'Delayed absence alerts (15-min grace window)',
      'Parent Email OTP & excuse notes with attachments',
      'Gradebook, resource bank & head teacher oversight',
      'Custom school logo, palette & Africa/Gaborone time',
    ],
  },
  {
    name: 'Campus Group',
    monthly: 14500,
    annualPerMonth: 12200,
    cap: '750+ learners · Multi-campus',
    badge: 'Multi-Campus',
    cta: 'Talk to Sales',
    highlight: false,
    items: [
      'Everything in School Ops+',
      'Separate subdomains & D1 databases per campus',
      'CSV roster import & onboarding assistance',
      'On-site staff training in Gaborone',
      'Same-day local-timezone support',
    ],
  },
];

const DIFFERENTIATORS = [
  {
    title: 'Local BWP Invoicing',
    body: 'Global platforms quote annually in USD or GBP. Attenro+ bills in Botswana Pula so school budgets stay predictable.',
  },
  {
    title: 'On-Site Gaborone Help',
    body: 'Instead of waiting on offshore ticket queues, someone in Gaborone trains your teachers and helps when you are stuck.',
  },
  {
    title: 'One-Year-Group Pilot',
    body: 'Start with a single year group and absence follow-up—no need to replace your whole curriculum system on day one.',
  },
];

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

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {DIFFERENTIATORS.map((d) => (
            <Card key={d.title} className="border-slate-200 bg-white">
              <CardContent className="p-6">
                <h2 className="text-base font-bold text-[#1E293B]">{d.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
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
