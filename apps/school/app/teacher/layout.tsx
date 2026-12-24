import { requireRole } from '@/lib/auth-guard';

export default async function TeacherDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole(['teacher']);
  return <div className="min-h-screen bg-canvas text-textPrimary">{children}</div>;
}
