'use client';

import { useState } from 'react';
import { MailCheck, Pin, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { INITIAL_NOTICES, type NoticeItem } from '@/lib/mock-data';

const AUDIENCES = ['All', 'All School', 'Parents', 'Form 1', 'Form 2', 'Form 3', 'Form 4', 'Clubs'];

export default function NoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>(INITIAL_NOTICES);
  const [selectedAudience, setSelectedAudience] = useState('All');
  const [open, setOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('All School');
  const [isPinned, setIsPinned] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);

  const filtered = notices
    .filter((n) => selectedAudience === 'All' || n.audience === selectedAudience)
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  function togglePin(id: string) {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)));
  }

  function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    const created: NoticeItem = {
      id: `n-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      author: 'Dr. M. Kgosi',
      authorRole: 'School Admin',
      audience,
      isPinned,
      createdAt: 'Just now',
      sesSent: sendEmail,
    };
    setNotices((prev) => [created, ...prev]);
    setTitle('');
    setBody('');
    setIsPinned(false);
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            School Notice Board
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish targeted announcements to Forms, clubs, or parents with optional SES broadcast.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" />
              Post Announcement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Notice</DialogTitle>
              <DialogDescription>
                Published notices appear immediately in the selected audience feed.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePublish} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="n-title">Headline</Label>
                <Input
                  id="n-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Friday Assembly Moved to 08:15 CAT"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Audience Tag</Label>
                <Select value={audience} onValueChange={setAudience}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {AUDIENCES.filter((a) => a !== 'All').map((a) => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="n-body">Message</Label>
                <Textarea
                  id="n-body"
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write a clear, concise update for families and learners..."
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-xs font-semibold">Pin to top of board</p>
                  <p className="text-[11px] text-muted-foreground">Highlighted on the main dashboard</p>
                </div>
                <Switch checked={isPinned} onCheckedChange={setIsPinned} />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-3">
                <div>
                  <p className="text-xs font-semibold">Dispatch via Amazon SES</p>
                  <p className="text-[11px] text-muted-foreground">Send email copy to linked guardians</p>
                </div>
                <Switch checked={sendEmail} onCheckedChange={setSendEmail} />
              </div>
              <Button type="submit" className="w-full">
                Publish Notice
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Audience Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {AUDIENCES.map((tag) => (
          <Button
            key={tag}
            size="sm"
            variant={selectedAudience === tag ? 'navy' : 'outline'}
            onClick={() => setSelectedAudience(tag)}
          >
            {tag}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((notice) => (
          <Card
            key={notice.id}
            className={notice.isPinned ? 'border-[#E22D35]/40 bg-card' : 'bg-card'}
          >
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={notice.isPinned ? 'red' : 'outline'}>{notice.audience}</Badge>
                  {notice.isPinned && (
                    <Badge variant="outline" className="border-[#E22D35]/30 text-[#E22D35]">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </Badge>
                  )}
                  {notice.sesSent && (
                    <Badge variant="present">
                      <MailCheck className="h-3 w-3" />
                      SES Sent
                    </Badge>
                  )}
                </div>
                <Button size="sm" variant="ghost" onClick={() => togglePin(notice.id)}>
                  <Pin className="h-3.5 w-3.5" />
                  {notice.isPinned ? 'Unpin' : 'Pin'}
                </Button>
              </div>
              <h2 className="mt-3 text-base font-bold text-foreground">{notice.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{notice.body}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                Posted by <span className="font-semibold text-foreground">{notice.author}</span> (
                {notice.authorRole}) · {notice.createdAt}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
