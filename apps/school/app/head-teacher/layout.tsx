import { requireRole } from '@/lib/auth-guard';

export default async function HeadTeacherLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['head_teacher']);
  return <>{children}</>;
}
