import { redirect } from 'next/navigation';
import { getSuperAdminSession } from '@/lib/auth-guard';
import SuperAdminDashboardClient from './super-admin-client';

export default async function SuperAdminPage() {
  const auth = await getSuperAdminSession();
  if (!auth.session || !auth.user) {
    redirect('/super-admin/login');
  }

  return <SuperAdminDashboardClient />;
}
