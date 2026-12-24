import Link from 'next/link';
import { AttenroLogo } from '@/components/brand/attenro-logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12 text-[#1E293B] dark:bg-[#0B1220] dark:text-[#F8FAFC]">
      <div className="bg-architectural-grid pointer-events-none fixed inset-0 [mask-image:radial-gradient(ellipse_65%_65%_at_50%_40%,#000_25%,transparent_100%)]" />

      <div className="relative z-10 mb-7">
        <Link href="/" className="inline-flex">
          <AttenroLogo size="md" showTagline />
        </Link>
      </div>

      <div className="relative z-10 w-full max-w-[440px]">{children}</div>

      <p className="relative z-10 mt-8 text-center text-xs text-muted-foreground">
        Protected by Better Auth · Isolated per-school Cloudflare D1 storage
      </p>
    </div>
  );
}
