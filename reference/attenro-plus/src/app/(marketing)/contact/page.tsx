'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [curriculum, setCurriculum] = useState('cambridge_igcse');
  const [size, setSize] = useState('200_750');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Pitch */}
          <div className="lg:col-span-5">
            <Badge variant="red" className="mb-3">Gaborone Private School Onboarding</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-[#1E293B]">
              Request a live Attenro+ demo
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              See how fast first-period attendance, Form 1–4 rosters, and Amazon SES parent alerts
              run on your school’s own subdomain—live in person or over Google Meet.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#E22D35]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#1E293B]">On-Campus Visits</p>
                  <p className="text-slate-600">Block 8, CBD, Phakalane &amp; Broadhurst, Gaborone</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#E22D35]">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#1E293B]">Operating Hours</p>
                  <p className="text-slate-600">Mon – Fri, 07:30 – 17:00 (Africa/Gaborone CAT)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#E22D35]">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#1E293B]">Email</p>
                  <p className="text-slate-600">demos@attenro.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#E22D35]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#1E293B]">Direct Line</p>
                  <p className="font-mono text-slate-600">+267 390 0000</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <Card className="border-slate-200 bg-white shadow-sm">
              <CardContent className="p-6 sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-[#1E293B]">
                      Demo request received
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">
                      Thank you{schoolName ? `, ${schoolName}` : ''}. Our Gaborone onboarding team
                      will confirm a walkthrough slot within 1 business day.
                    </p>
                    <Button className="mt-6" variant="outline" onClick={() => setSubmitted(false)}>
                      Submit another inquiry
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="full-name">Your full name</Label>
                        <Input id="full-name" required placeholder="Dr. M. Kgosi" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="role">Role at school</Label>
                        <Input id="role" required placeholder="Principal / IT Coordinator" />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="email">School email</Label>
                        <Input id="email" type="email" required placeholder="admin@yourschool.ac.bw" />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="phone">Phone / WhatsApp</Label>
                        <Input id="phone" placeholder="+267 71 000 000" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="school">School name</Label>
                      <Input
                        id="school"
                        required
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="e.g. Gaborone International School"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Primary curriculum</Label>
                        <Select value={curriculum} onValueChange={setCurriculum}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cambridge_igcse">Cambridge IGCSE / A-Level</SelectItem>
                            <SelectItem value="ib">IB (PYP / MYP / DP)</SelectItem>
                            <SelectItem value="bgcse">BGCSE / Local National</SelectItem>
                            <SelectItem value="multi">Multi-Framework</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Learner count</Label>
                        <Select value={size} onValueChange={setSize}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="under_200">Under 200 learners</SelectItem>
                            <SelectItem value="200_750">200 – 750 learners</SelectItem>
                            <SelectItem value="over_750">750+ learners / Multi-campus</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="notes">What would you like to replace or streamline?</Label>
                      <Textarea
                        id="notes"
                        placeholder="Tell us about your current attendance registers, reporting workflow, or migration timeline..."
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full">
                      Request Gaborone Demo
                    </Button>
                    <p className="text-center text-xs text-slate-500">
                      Powered by Attenro+ · We never share school contact details.
                    </p>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
