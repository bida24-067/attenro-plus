import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <div className="max-w-md rounded-lg border border-borderSubtle bg-white p-6 text-center shadow-sm">
        <h1 className="text-lg font-bold text-textPrimary">Access Denied</h1>
        <p className="mt-2 text-xs text-textMuted">
          Your account role does not have permission to view this portal.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-md bg-gisNavy px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
