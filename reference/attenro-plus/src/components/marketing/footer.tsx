import Link from 'next/link';
import { AttenroLogo } from '@/components/brand/attenro-logo';

export function MarketingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <AttenroLogo size="md" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              Built for private and international schools across Gaborone and Southern Africa.
              Edge-fast attendance, curriculum frameworks, and parent communication at local BWP pricing.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Deployed on Cloudflare Workers + D1 SQLite · Timezone: Africa/Gaborone (CAT)
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-navy">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li><Link href="/#features" className="hover:text-slate-navy">6-Digit Check-In</Link></li>
              <li><Link href="/#features" className="hover:text-slate-navy">Multi-Framework Units</Link></li>
              <li><Link href="/pricing" className="hover:text-slate-navy">BWP School Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-slate-navy">Live Portal Preview</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-navy">
              Schools
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li><Link href="/contact" className="hover:text-slate-navy">Book a Gaborone Demo</Link></li>
              <li><Link href="/login" className="hover:text-slate-navy">School Portal Sign-In</Link></li>
              <li><span className="text-slate-500">hello@attenro.com</span></li>
              <li><span className="text-slate-500">Gaborone, Botswana</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Attenro+. All rights reserved.</p>
          <p className="font-mono">attenro.com · &lt;school&gt;.attenro.com</p>
        </div>
      </div>
    </footer>
  );
}
