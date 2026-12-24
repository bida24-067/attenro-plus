'use client';

import { useState } from 'react';
import { CheckCircle2, Globe2, Mail, Palette } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AttenroLogo } from '@/components/brand/attenro-logo';

export default function SettingsPage() {
  const [schoolName, setSchoolName] = useState('Gaborone International School');
  const [slug, setSlug] = useState('gis');
  const [timezone, setTimezone] = useState('Africa/Gaborone');
  const [framework, setFramework] = useState('cambridge_igcse');
  const [accentHex, setAccentHex] = useState('#E22D35');
  const [absenceAlerts, setAbsenceAlerts] = useState(true);
  const [lateDigest, setLateDigest] = useState(true);
  const [otpEnabled, setOtpEnabled] = useState(true);
  const [lateMinutes, setLateMinutes] = useState('15');
  const [replyTo, setReplyTo] = useState('attendance@gis.ac.bw');
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            School Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Branding tokens, <span className="font-mono">Africa/Gaborone</span> clock rules, and Amazon SES alert policies.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Settings saved
            </span>
          )}
          <Button type="submit">Save Changes</Button>
        </div>
      </div>

      {/* Branding Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">White-Label School Branding</CardTitle>
          </div>
          <CardDescription>
            Defaults to the Attenro+ palette (#E22D35 Red, #1E293B Slate Navy, #F8FAFC Off-White).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-name">Institution Name</Label>
              <Input
                id="s-name"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="s-slug">Subdomain Slug</Label>
              <div className="flex items-center">
                <Input
                  id="s-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  className="rounded-r-none font-mono"
                />
                <span className="inline-flex h-9 items-center rounded-r-lg border border-l-0 border-input bg-muted px-3 font-mono text-xs text-muted-foreground">
                  .attenro.com
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="s-color">Primary Brand Accent</Label>
              <div className="flex items-center gap-2">
                <input
                  id="s-color"
                  type="color"
                  value={accentHex}
                  onChange={(e) => setAccentHex(e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-input bg-card p-1"
                />
                <Input
                  value={accentHex}
                  onChange={(e) => setAccentHex(e.target.value)}
                  className="font-mono uppercase"
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Portal Wordmark Preview
                </p>
                <p className="text-xs text-muted-foreground">{schoolName}</p>
              </div>
              <AttenroLogo size="sm" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Regional & Curriculum Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Timezone &amp; Curriculum Engine</CardTitle>
          </div>
          <CardDescription>
            Determines timetable rollover, gate cutoff checks, and unit planner templates.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>School Timezone</Label>
            <Select value={timezone} onValueChange={setTimezone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Africa/Gaborone">Africa/Gaborone (CAT · UTC+2)</SelectItem>
                <SelectItem value="Africa/Johannesburg">Africa/Johannesburg (SAST · UTC+2)</SelectItem>
                <SelectItem value="Africa/Harare">Africa/Harare (CAT · UTC+2)</SelectItem>
                <SelectItem value="UTC">UTC</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Default Curriculum Framework</Label>
            <Select value={framework} onValueChange={setFramework}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cambridge_igcse">Cambridge IGCSE / Foundation</SelectItem>
                <SelectItem value="ib_continuum">IB Continuum (PYP / MYP / DP)</SelectItem>
                <SelectItem value="bgcse">BGCSE / Local National</SelectItem>
                <SelectItem value="multi">Multi-Framework (Planner Choice)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Amazon SES Alert Rules */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Amazon SES Alert Rules</CardTitle>
          </div>
          <CardDescription>
            Dispatched via <span className="font-mono">aws4fetch</span> using verified sender{' '}
            <span className="font-mono">noreply@mail.attenro.com</span>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Instant Unexplained Absence Alerts</p>
              <p className="text-xs text-muted-foreground">
                Email primary guardians immediately when a session closes with an unexcused absence.
              </p>
            </div>
            <Switch checked={absenceAlerts} onCheckedChange={setAbsenceAlerts} />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Daily Late Arrival Summary</p>
              <p className="text-xs text-muted-foreground">
                Send a morning digest at 09:00 CAT to Deputy Principal and Form Advisors.
              </p>
            </div>
            <Switch checked={lateDigest} onCheckedChange={setLateDigest} />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Passwordless Parent Email OTP</p>
              <p className="text-xs text-muted-foreground">
                Allow guardians to sign in with 6-digit single-use codes via Better Auth + SES.
              </p>
            </div>
            <Switch checked={otpEnabled} onCheckedChange={setOtpEnabled} />
          </div>
          <Separator />
          <div className="grid gap-4 pt-1 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="late-min">Late Alert Threshold (minutes after start)</Label>
              <Input
                id="late-min"
                type="number"
                min={5}
                max={60}
                value={lateMinutes}
                onChange={(e) => setLateMinutes(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reply-to">SES Reply-To Address</Label>
              <Input
                id="reply-to"
                type="email"
                value={replyTo}
                onChange={(e) => setReplyTo(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
