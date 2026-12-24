'use client';

import * as React from 'react';
import { Building2, Palette, Plus, Upload, UserPlus, LogOut } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { SchoolCrest } from '@/components/school-crest';

interface SchoolRow {
  id: string;
  slug: string;
  name: string;
  status: 'active' | 'disabled';
  d1Binding: string;
  r2Binding: string;
  emailSender: string;
  logoKey: string | null;
  palettePrimary: string;
  paletteSecondary: string;
  paletteSurface: string;
  paletteTextOnPrimary: string;
  formNames: string[];
}

export default function SuperAdminDashboardPage() {
  const { toast } = useToast();
  const [schools, setSchools] = React.useState<SchoolRow[]>([]);
  const [selectedSlug, setSelectedSlug] = React.useState<string>('');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  // Edit state for selected school
  const [editName, setEditName] = React.useState('');
  const [editStatus, setEditStatus] = React.useState<'active' | 'disabled'>('active');
  const [editEmailSender, setEditEmailSender] = React.useState('');
  const [editPrimary, setEditPrimary] = React.useState('#0F2557');
  const [editSecondary, setEditSecondary] = React.useState('#FABC03');
  const [editSurface, setEditSurface] = React.useState('#F8FAFC');
  const [editTextOnPrimary, setEditTextOnPrimary] = React.useState('#FFFFFF');
  const [editForms, setEditForms] = React.useState('Form 1, Form 2, Form 3, Form 4');

  // Create new school form
  const [newSlug, setNewSlug] = React.useState('');
  const [newName, setNewName] = React.useState('');

  // First 2 admin accounts form
  const [admin1Name, setAdmin1Name] = React.useState('');
  const [admin1Email, setAdmin1Email] = React.useState('');
  const [admin1Pass, setAdmin1Pass] = React.useState('');
  const [admin2Name, setAdmin2Name] = React.useState('');
  const [admin2Email, setAdmin2Email] = React.useState('');
  const [admin2Pass, setAdmin2Pass] = React.useState('');

  const loadSchools = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/super-admin/schools');
      if (res.status === 401) {
        window.location.href = '/super-admin/login';
        return;
      }
      const data = (await res.json()) as { schools?: SchoolRow[] };
      const list = data.schools ?? [];
      setSchools(list);
      if (list.length > 0 && !selectedSlug) {
        setSelectedSlug(list[0].slug);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedSlug]);

  React.useEffect(() => {
    void loadSchools();
  }, [loadSchools]);

  const selected = schools.find((s) => s.slug === selectedSlug) ?? null;

  React.useEffect(() => {
    if (!selected) return;
    setEditName(selected.name);
    setEditStatus(selected.status);
    setEditEmailSender(selected.emailSender);
    setEditPrimary(selected.palettePrimary);
    setEditSecondary(selected.paletteSecondary);
    setEditSurface(selected.paletteSurface);
    setEditTextOnPrimary(selected.paletteTextOnPrimary);
    setEditForms(selected.formNames.join(', '));
  }, [selected]);

  const handleSaveSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/super-admin/schools/${selected.slug}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          status: editStatus,
          emailSender: editEmailSender,
          palettePrimary: editPrimary,
          paletteSecondary: editSecondary,
          paletteSurface: editSurface,
          paletteTextOnPrimary: editTextOnPrimary,
          formNames: editForms.split(',').map((f) => f.trim()).filter(Boolean),
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        toast({ title: 'Update failed', description: err.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'School updated', description: `${editName} branding saved.` });
      await loadSchools();
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    const fd = new FormData();
    fd.append('logo', file);
    const res = await fetch(`/api/super-admin/schools/${selected.slug}/logo`, {
      method: 'POST',
      body: fd,
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      toast({ title: 'Logo upload failed', description: err.error, variant: 'destructive' });
      return;
    }
    toast({ title: 'Logo uploaded', description: `Updated logo for ${selected.name}.` });
    await loadSchools();
  };

  const handleCreateSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/super-admin/schools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: newSlug, name: newName }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      toast({ title: 'Failed to create school', description: err.error, variant: 'destructive' });
      return;
    }
    toast({ title: 'School created', description: `${newName} registered in Control D1.` });
    setSelectedSlug(newSlug.trim().toLowerCase());
    setNewSlug('');
    setNewName('');
    await loadSchools();
  };

  const handleProvisionAdmins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const admins = [
      { name: admin1Name, email: admin1Email, temporaryPassword: admin1Pass || undefined },
      ...(admin2Name && admin2Email
        ? [{ name: admin2Name, email: admin2Email, temporaryPassword: admin2Pass || undefined }]
        : []),
    ];
    const res = await fetch(`/api/super-admin/schools/${selected.slug}/admins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ admins }),
    });
    const data = (await res.json()) as { error?: string; admins?: Array<{ email: string; emailSent: boolean }> };
    if (!res.ok) {
      toast({ title: 'Admin provisioning failed', description: data.error, variant: 'destructive' });
      return;
    }
    toast({
      title: 'School admins provisioned',
      description: `Created ${data.admins?.length ?? 0} admin(s) with password reset required.`,
    });
    setAdmin1Name('');
    setAdmin1Email('');
    setAdmin1Pass('');
    setAdmin2Name('');
    setAdmin2Email('');
    setAdmin2Pass('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="border-b border-borderSubtle bg-[#1E293B] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#E22D35]">
              Attenro+ Control Plane
            </p>
            <h1 className="text-lg font-bold">Super Admin — School Profiles &amp; Branding</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="border-slate-600 bg-transparent text-white hover:bg-slate-800"
            onClick={async () => {
              await authClient.signOut();
              window.location.href = '/super-admin/login';
            }}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <Card className="border-borderSubtle bg-white p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#1E293B]">
              <Building2 className="h-4 w-4 text-[#E22D35]" />
              Registered Schools ({schools.length})
            </h2>
            {loading ? (
              <p className="text-xs text-textMuted">Loading schools...</p>
            ) : (
              <div className="space-y-2">
                {schools.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSlug(s.slug)}
                    className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                      s.slug === selectedSlug
                        ? 'border-[#1E293B] bg-slate-50 font-semibold'
                        : 'border-borderSubtle hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{s.name}</div>
                      <div className="font-mono text-[11px] text-textMuted">{s.slug}.attenro.com</div>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        s.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {s.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card className="border-borderSubtle bg-white p-4">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#1E293B]">
              <Plus className="h-4 w-4 text-[#E22D35]" />
              Register New School Profile
            </h2>
            <form onSubmit={handleCreateSchool} className="space-y-3">
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="School Name (e.g. Oakridge Academy)"
                required
              />
              <Input
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value.toLowerCase())}
                placeholder="Subdomain slug (e.g. oakridge)"
                className="font-mono"
                required
              />
              <Button type="submit" className="w-full bg-[#1E293B] text-white hover:bg-slate-800">
                Create School Profile
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-8">
          {selected ? (
            <>
              <Card className="border-borderSubtle bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-borderSubtle pb-4">
                  <div className="flex items-center gap-2">
                    <Palette className="h-4 w-4 text-[#E22D35]" />
                    <h2 className="text-base font-bold text-[#1E293B]">
                      Branding &amp; Palette — {selected.name}
                    </h2>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-borderSubtle px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                </div>

                {/* Live Theme Preview */}
                <div
                  className="mb-5 rounded-lg border border-borderSubtle p-4"
                  style={{ backgroundColor: editSurface }}
                >
                  <div
                    className="flex items-center justify-between rounded-md px-4 py-3"
                    style={{ backgroundColor: editPrimary, color: editTextOnPrimary }}
                  >
                    <SchoolCrest
                      size="sm"
                      tone="light"
                      schoolNameOverride={editName}
                      subtitle={editForms}
                    />
                    <span
                      className="rounded px-2.5 py-1 text-xs font-bold"
                      style={{ backgroundColor: editSecondary, color: '#0F172A' }}
                    >
                      Live Preview
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSaveSchool} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">School Name</label>
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as 'active' | 'disabled')}
                      className="h-9 w-full rounded-md border border-borderSubtle bg-white px-3 text-sm"
                    >
                      <option value="active">Active</option>
                      <option value="disabled">Disabled (404)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Email Sender</label>
                    <Input
                      value={editEmailSender}
                      onChange={(e) => setEditEmailSender(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Form / Year Names (comma-separated)
                    </label>
                    <Input value={editForms} onChange={(e) => setEditForms(e.target.value)} />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold">Primary Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editPrimary}
                        onChange={(e) => setEditPrimary(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded border border-borderSubtle"
                      />
                      <Input
                        value={editPrimary}
                        onChange={(e) => setEditPrimary(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Secondary / Accent Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editSecondary}
                        onChange={(e) => setEditSecondary(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded border border-borderSubtle"
                      />
                      <Input
                        value={editSecondary}
                        onChange={(e) => setEditSecondary(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Surface / Canvas Color</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editSurface}
                        onChange={(e) => setEditSurface(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded border border-borderSubtle"
                      />
                      <Input
                        value={editSurface}
                        onChange={(e) => setEditSurface(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Text on Primary</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={editTextOnPrimary}
                        onChange={(e) => setEditTextOnPrimary(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded border border-borderSubtle"
                      />
                      <Input
                        value={editTextOnPrimary}
                        onChange={(e) => setEditTextOnPrimary(e.target.value)}
                        className="font-mono"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <Button
                      type="submit"
                      disabled={saving}
                      className="bg-[#1E293B] text-white hover:bg-slate-800"
                    >
                      {saving ? 'Saving...' : 'Save School Branding & Settings'}
                    </Button>
                  </div>
                </form>
              </Card>

              <Card className="border-borderSubtle bg-white p-6">
                <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-[#1E293B]">
                  <UserPlus className="h-4 w-4 text-[#E22D35]" />
                  Assign First 2 School Admin Accounts
                </h2>
                <p className="mb-4 text-xs text-textMuted">
                  Creates initial admin accounts in {selected.name}&apos;s D1 with temporary passwords and emails them to reset on first sign-in.
                </p>

                <form onSubmit={handleProvisionAdmins} className="space-y-4">
                  <div className="grid gap-3 rounded-md border border-borderSubtle p-3 sm:grid-cols-3">
                    <Input
                      value={admin1Name}
                      onChange={(e) => setAdmin1Name(e.target.value)}
                      placeholder="Admin 1 Full Name"
                      required
                    />
                    <Input
                      type="email"
                      value={admin1Email}
                      onChange={(e) => setAdmin1Email(e.target.value)}
                      placeholder="admin1@school.bw"
                      required
                    />
                    <Input
                      type="text"
                      value={admin1Pass}
                      onChange={(e) => setAdmin1Pass(e.target.value)}
                      placeholder="Default password (optional)"
                    />
                  </div>
                  <div className="grid gap-3 rounded-md border border-borderSubtle p-3 sm:grid-cols-3">
                    <Input
                      value={admin2Name}
                      onChange={(e) => setAdmin2Name(e.target.value)}
                      placeholder="Admin 2 Full Name (optional)"
                    />
                    <Input
                      type="email"
                      value={admin2Email}
                      onChange={(e) => setAdmin2Email(e.target.value)}
                      placeholder="admin2@school.bw"
                    />
                    <Input
                      type="text"
                      value={admin2Pass}
                      onChange={(e) => setAdmin2Pass(e.target.value)}
                      placeholder="Default password (optional)"
                    />
                  </div>
                  <Button type="submit" className="bg-[#E22D35] text-white hover:bg-red-700">
                    Create &amp; Email School Admins
                  </Button>
                </form>
              </Card>
            </>
          ) : (
            <Card className="border-borderSubtle bg-white p-6 text-sm text-textMuted">
              Select a school profile to edit branding or assign initial admins.
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
