"use client";

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Check,
  LayoutDashboard,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { PortalShell } from '@/components/portal-shell';
import { PageErrorFallback, PageLoadingBuffer } from '@/components/page-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface SlotItem {
  id: string;
  class_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room?: string;
}

interface ClassItem {
  id: string;
  name: string;
  subject_code: string;
  form_level: string;
  teacher_id: string | null;
  enrolledStudentIds: string[];
  slots?: SlotItem[];
}

const DAY_NAMES: Record<number, string> = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
  0: 'Sun',
};

interface StaffOption {
  id: string;
  name: string;
  email: string;
}

interface StudentOption {
  id: string;
  name: string;
  email: string;
  username: string | null;
}

export default function AdminClassesPage() {
  const { toast } = useToast();
  const [classes, setClasses] = React.useState<ClassItem[]>([]);
  const [teachers, setTeachers] = React.useState<StaffOption[]>([]);
  const [students, setStudents] = React.useState<StudentOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Create form
  const [name, setName] = React.useState('');
  const [subjectCode, setSubjectCode] = React.useState('');
  const [formLevel, setFormLevel] = React.useState('Form 1');
  const [teacherId, setTeacherId] = React.useState('');
  const [creating, setCreating] = React.useState(false);

  // Schedule slot form
  const [slotClassId, setSlotClassId] = React.useState('');
  const [slotDay, setSlotDay] = React.useState(1);
  const [slotStart, setSlotStart] = React.useState('08:00');
  const [slotEnd, setSlotEnd] = React.useState('09:00');
  const [slotRoom, setSlotRoom] = React.useState('');
  const [addingSlot, setAddingSlot] = React.useState(false);

  // Edit class modal
  const [editingClass, setEditingClass] = React.useState<ClassItem | null>(null);
  const [editName, setEditName] = React.useState('');
  const [editCode, setEditCode] = React.useState('');
  const [editForm, setEditForm] = React.useState('Form 1');
  const [editTeacherId, setEditTeacherId] = React.useState('');
  const [savingEdit, setSavingEdit] = React.useState(false);

  // Assign students modal
  const [assigningClass, setAssigningClass] = React.useState<ClassItem | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = React.useState<string[]>([]);
  const [studentSearch, setStudentSearch] = React.useState('');
  const [savingStudents, setSavingStudents] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/classes');
      if (!res.ok) throw new Error('Failed to load classes.');
      const data = await res.json();
      setClasses(data.classes || []);
      setTeachers(data.teachers || []);
      setStudents(data.students || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load classes.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/admin/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          subjectCode,
          formLevel,
          teacherId: teacherId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Create failed', description: data.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Class created', description: `${name} added.`, variant: 'success' });
      setName('');
      setSubjectCode('');
      setTeacherId('');
      loadData();
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (cls: ClassItem) => {
    const res = await fetch(`/api/admin/classes?id=${encodeURIComponent(cls.id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      toast({ title: 'Class removed', description: `${cls.name} deleted.`, variant: 'success' });
      loadData();
    }
  };

  const teacherNameMap = React.useMemo(
    () => new Map(teachers.map((t) => [t.id, t.name])),
    [teachers]
  );

  const filteredStudents = React.useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.username || '').toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const navItems = [
    { label: 'Admin Dashboard', href: '/admin', icon: <LayoutDashboard className="h-4 w-4" /> },
    { label: 'Staff Accounts', href: '/admin/staff', icon: <Users className="h-4 w-4" /> },
    { label: 'Classes', href: '/admin/classes', icon: <BookOpen className="h-4 w-4" /> },
  ];

  return (
    <PortalShell role="admin" userName="GIS Admin Office" navItems={navItems}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            aria-label="Back to Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-borderSubtle bg-white text-textPrimary hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-textPrimary">Class Management</h1>
            <p className="text-sm text-textMuted">
              Create, edit, and remove classes, assign teachers, and enroll students.
            </p>
          </div>
        </div>

        {loading ? (
          <PageLoadingBuffer label="Loading classes..." />
        ) : error ? (
          <PageErrorFallback message={error} onRetry={loadData} />
        ) : (
          <>
            {/* Create Class Form */}
            <Card className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <Plus className="h-4 w-4 text-gisNavy" />
                <h2 className="text-base font-semibold text-textPrimary">Create New Class</h2>
              </div>
              <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Class Name (e.g. Form 3B - Physics)"
                  required
                />
                <Input
                  value={subjectCode}
                  onChange={(e) => setSubjectCode(e.target.value)}
                  placeholder="Subject Code (e.g. PHY301)"
                  required
                />
                <select
                  value={formLevel}
                  onChange={(e) => setFormLevel(e.target.value)}
                  className="h-10 rounded-md border border-borderSubtle bg-white px-3 text-sm text-textPrimary"
                >
                  <option value="Form 1">Form 1</option>
                  <option value="Form 2">Form 2</option>
                  <option value="Form 3">Form 3</option>
                  <option value="Form 4">Form 4</option>
                </select>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="h-10 rounded-md border border-borderSubtle bg-white px-3 text-sm text-textPrimary"
                >
                  <option value="">Unassigned Teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <Button type="submit" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Class'}
                </Button>
              </form>
            </Card>

            {/* Schedule Timetable Slot */}
            <Card className="p-5">
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-gisNavy" />
                <h2 className="text-base font-semibold text-textPrimary">Schedule Class Timetable Slot</h2>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!slotClassId) return;
                  setAddingSlot(true);
                  try {
                    const res = await fetch('/api/admin/classes', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        action: 'add_slot',
                        classId: slotClassId,
                        dayOfWeek: slotDay,
                        startTime: slotStart,
                        endTime: slotEnd,
                        room: slotRoom,
                      }),
                    });
                    if (res.ok) {
                      toast({ title: 'Timetable slot added', variant: 'success' });
                      setSlotRoom('');
                      loadData();
                    }
                  } finally {
                    setAddingSlot(false);
                  }
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
              >
                <select
                  value={slotClassId}
                  onChange={(e) => setSlotClassId(e.target.value)}
                  className="h-10 rounded-md border border-borderSubtle bg-white px-3 text-sm"
                  required
                >
                  <option value="">Select Class...</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={slotDay}
                  onChange={(e) => setSlotDay(Number(e.target.value))}
                  className="h-10 rounded-md border border-borderSubtle bg-white px-3 text-sm"
                >
                  <option value={1}>Monday</option>
                  <option value={2}>Tuesday</option>
                  <option value={3}>Wednesday</option>
                  <option value={4}>Thursday</option>
                  <option value={5}>Friday</option>
                </select>
                <Input type="time" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} required />
                <Input type="time" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} required />
                <Input value={slotRoom} onChange={(e) => setSlotRoom(e.target.value)} placeholder="Room (e.g. Lab 1)" />
                <Button type="submit" disabled={addingSlot}>
                  {addingSlot ? 'Adding...' : 'Add Slot'}
                </Button>
              </form>
            </Card>

            {/* Classes List */}
            <Card className="overflow-hidden">
              <div className="border-b border-borderSubtle bg-canvas px-5 py-3">
                <h2 className="text-sm font-semibold text-textPrimary">
                  Classes ({classes.length})
                </h2>
              </div>
              {classes.length === 0 ? (
                <div className="p-6 text-sm text-textMuted">No classes created yet.</div>
              ) : (
                <div className="divide-y divide-borderSubtle">
                  {classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-textPrimary">{cls.name}</span>
                          <span className="rounded bg-gisGoldLight px-2 py-0.5 font-mono text-[11px] font-bold text-gisNavy">
                            {cls.subject_code}
                          </span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-textMuted">
                            {cls.form_level}
                          </span>
                        </div>
                        <p className="text-xs text-textMuted">
                          Teacher:{' '}
                          <strong className="text-textPrimary">
                            {cls.teacher_id ? teacherNameMap.get(cls.teacher_id) || 'Assigned' : 'Unassigned'}
                          </strong>{' '}
                          · {cls.enrolledStudentIds.length} student(s) enrolled
                        </p>
                        {cls.slots && cls.slots.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {cls.slots.map((slot) => (
                              <span
                                key={slot.id}
                                className="inline-flex items-center gap-1.5 rounded border border-borderSubtle bg-canvas px-2 py-0.5 font-mono text-[11px] text-textPrimary"
                              >
                                {DAY_NAMES[slot.day_of_week] || 'Day'} {slot.start_time}–{slot.end_time}
                                {slot.room ? ` (${slot.room})` : ''}
                                <button
                                  type="button"
                                  aria-label="Delete slot"
                                  onClick={async () => {
                                    const res = await fetch(
                                      `/api/admin/classes?slotId=${encodeURIComponent(slot.id)}`,
                                      { method: 'DELETE' }
                                    );
                                    if (res.ok) {
                                      toast({ title: 'Slot removed', variant: 'success' });
                                      loadData();
                                    }
                                  }}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingClass(cls);
                            setEditName(cls.name);
                            setEditCode(cls.subject_code);
                            setEditForm(cls.form_level);
                            setEditTeacherId(cls.teacher_id || '');
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setAssigningClass(cls);
                            setSelectedStudentIds(cls.enrolledStudentIds);
                            setStudentSearch('');
                          }}
                        >
                          <Users className="h-3.5 w-3.5" />
                          Assign Students
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(cls)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </>
        )}

        {/* Edit Class Modal */}
        {editingClass && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <Card className="w-full max-w-md bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-textPrimary">Edit Class</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSavingEdit(true);
                  try {
                    const res = await fetch('/api/admin/classes', {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        classId: editingClass.id,
                        name: editName,
                        subjectCode: editCode,
                        formLevel: editForm,
                        teacherId: editTeacherId || null,
                      }),
                    });
                    if (res.ok) {
                      toast({ title: 'Class updated', variant: 'success' });
                      setEditingClass(null);
                      loadData();
                    }
                  } finally {
                    setSavingEdit(false);
                  }
                }}
                className="mt-4 space-y-3"
              >
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} required />
                <Input value={editCode} onChange={(e) => setEditCode(e.target.value)} required />
                <select
                  value={editForm}
                  onChange={(e) => setEditForm(e.target.value)}
                  className="h-10 w-full rounded-md border border-borderSubtle bg-white px-3 text-sm"
                >
                  <option value="Form 1">Form 1</option>
                  <option value="Form 2">Form 2</option>
                  <option value="Form 3">Form 3</option>
                  <option value="Form 4">Form 4</option>
                </select>
                <select
                  value={editTeacherId}
                  onChange={(e) => setEditTeacherId(e.target.value)}
                  className="h-10 w-full rounded-md border border-borderSubtle bg-white px-3 text-sm"
                >
                  <option value="">Unassigned Teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setEditingClass(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={savingEdit}>
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Assign Students Modal */}
        {assigningClass && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <Card className="w-full max-w-lg bg-white p-6 shadow-lg">
              <h3 className="text-lg font-bold text-textPrimary">
                Assign Students — {assigningClass.name}
              </h3>
              <Input
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search students by name, username, or email..."
                className="mt-3"
              />
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {filteredStudents.length === 0 ? (
                  <p className="text-xs text-textMuted">No students found.</p>
                ) : (
                  filteredStudents.map((s) => {
                    const checked = selectedStudentIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSelectedStudentIds((prev) =>
                            prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id]
                          )
                        }
                        className={cn(
                          'flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm',
                          checked
                            ? 'border-gisNavy bg-gisGoldLight/40 text-gisNavy'
                            : 'border-borderSubtle bg-white hover:bg-slate-50'
                        )}
                      >
                        <div>
                          <div className="font-medium">{s.name}</div>
                          <div className="text-xs text-textMuted">{s.username || s.email}</div>
                        </div>
                        {checked && <Check className="h-4 w-4 text-gisNavy" />}
                      </button>
                    );
                  })
                )}
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAssigningClass(null)}>
                  Cancel
                </Button>
                <Button
                  disabled={savingStudents}
                  onClick={async () => {
                    setSavingStudents(true);
                    try {
                      const res = await fetch('/api/admin/classes', {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          classId: assigningClass.id,
                          studentIds: selectedStudentIds,
                        }),
                      });
                      if (res.ok) {
                        toast({ title: 'Students assigned', variant: 'success' });
                        setAssigningClass(null);
                        loadData();
                      }
                    } finally {
                      setSavingStudents(false);
                    }
                  }}
                >
                  {savingStudents ? 'Saving...' : 'Save Enrollment'}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
