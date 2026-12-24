'use client';

import { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  flexRender,
  type ColumnDef,
} from '@tanstack/react-table';
import { Search, UserPlus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  INITIAL_USERS,
  type UserDirectoryRow,
  type UserRole,
} from '@/lib/mock-data';

const ROLE_FILTERS: Array<'all' | UserRole> = ['all', 'admin', 'coordinator', 'teacher', 'student', 'parent'];

function initials(name: string) {
  return name
    .replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

export default function UsersPage() {
  const [users, setUsers] = useState<UserDirectoryRow[]>(INITIAL_USERS);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [globalFilter, setGlobalFilter] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('teacher');
  const [newDept, setNewDept] = useState('');

  const filteredData = useMemo(
    () => users.filter((u) => roleFilter === 'all' || u.role === roleFilter),
    [users, roleFilter]
  );

  const columns = useMemo<ColumnDef<UserDirectoryRow>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'User',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-[10px]">{initials(row.original.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-foreground">{row.original.name}</p>
              <p className="text-xs text-muted-foreground">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'identifier',
        header: 'ID / Code',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">{row.original.identifier}</span>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <Badge variant={row.original.role === 'admin' ? 'red' : 'outline'} className="capitalize">
            {row.original.role}
          </Badge>
        ),
      },
      {
        accessorKey: 'formOrDept',
        header: 'Form / Department',
        cell: ({ row }) => (
          <span className="text-xs text-foreground">{row.original.formOrDept}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'SES / Account',
        cell: ({ row }) => {
          const st = row.original.status;
          return (
            <Badge
              variant={st === 'active' ? 'present' : st === 'pending' ? 'late' : 'absent'}
              className="capitalize"
            >
              {st}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'lastSeen',
        header: 'Last Active',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">{row.original.lastSeen}</span>
        ),
      },
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const prefix =
      newRole === 'teacher'
        ? 'TCH'
        : newRole === 'student'
          ? 'GIS-2026'
          : newRole === 'parent'
            ? 'PAR'
            : newRole === 'coordinator'
              ? 'CRD'
              : 'ADM';
    const created: UserDirectoryRow = {
      id: `u-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      identifier: `${prefix}-${Math.floor(100 + Math.random() * 899)}`,
      role: newRole,
      formOrDept: newDept.trim() || 'Pending Assignment',
      status: 'pending',
      lastSeen: 'Invited via SES',
    };
    setUsers((prev) => [created, ...prev]);
    setNewName('');
    setNewEmail('');
    setNewDept('');
    setInviteOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Users &amp; Roles
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage Teachers, Coordinators, Students, and linked Parents backed by Better Auth.
          </p>
        </div>

        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4" />
              Invite User
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add School Account</DialogTitle>
              <DialogDescription>
                Better Auth provisions the account and Amazon SES dispatches onboarding credentials.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="u-name">Full Name</Label>
                <Input
                  id="u-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Ms. B. Setlhare"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-email">Email Address</Label>
                <Input
                  id="u-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="name@gis.ac.bw"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select value={newRole} onValueChange={(v) => setNewRole(v as UserRole)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="coordinator">Coordinator</SelectItem>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="u-dept">Form / Dept</Label>
                  <Input
                    id="u-dept"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder="e.g. Form 3B or Physics"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Create Account &amp; Send SES Invite
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ROLE_FILTERS.map((role) => (
            <Button
              key={role}
              size="sm"
              variant={roleFilter === role ? 'navy' : 'outline'}
              className="capitalize"
              onClick={() => setRoleFilter(role)}
            >
              {role === 'all' ? 'All Roles' : `${role}s`}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search name, email, ID..."
            className="pl-9"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    No matching users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
