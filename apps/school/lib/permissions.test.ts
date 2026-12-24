import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockGetSession = vi.fn();
const mockGetD1Database = vi.fn();

vi.mock('@/lib/auth-guard', () => ({
  getSession: () => mockGetSession(),
}));

vi.mock('@/lib/store', async () => {
  const actual = await vi.importActual<typeof import('./store')>('./store');
  return {
    ...actual,
    getD1Database: () => mockGetD1Database(),
  };
});

describe('Role permission refusals', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetD1Database.mockResolvedValue(null);
  });

  it('refuses head_teacher and admin from entering grades (POST /api/grades)', async () => {
    const { POST } = await import('@/app/api/grades/route');

    for (const role of ['head_teacher', 'admin', 'student', 'parent']) {
      mockGetSession.mockResolvedValue({ userId: 'u1', role, roles: [role] });
      const req = new NextRequest('https://gis.attenro.com/api/grades', {
        method: 'POST',
        body: JSON.stringify({
          classId: 'c1',
          studentId: 's1',
          title: 'Quiz 1',
          score: 18,
          maxScore: 20,
        }),
      });
      const res = await POST(req);
      expect(res.status).toBe(403);
    }
  });

  it('allows head_teacher to post notices (POST /api/notices) but refuses parent and student', async () => {
    const { POST } = await import('@/app/api/notices/route');

    mockGetSession.mockResolvedValue({ userId: 'ht1', role: 'head_teacher', roles: ['head_teacher'] });
    const okRes = await POST(
      new NextRequest('https://gis.attenro.com/api/notices', {
        method: 'POST',
        body: JSON.stringify({ title: 'Assembly', body: '08:00 in hall', audience_tag: 'all' }),
      })
    );
    expect(okRes.status).toBe(201);

    for (const role of ['parent', 'student']) {
      mockGetSession.mockResolvedValue({ userId: 'u2', role, roles: [role] });
      const res = await POST(
        new NextRequest('https://gis.attenro.com/api/notices', {
          method: 'POST',
          body: JSON.stringify({ title: 'Assembly', body: '08:00 in hall', audience_tag: 'all' }),
        })
      );
      expect(res.status).toBe(403);
    }
  });

  it('refuses teacher from reading head_teacher audit logs (GET /api/head-teacher/audit-logs)', async () => {
    const { GET } = await import('@/app/api/head-teacher/audit-logs/route');

    mockGetSession.mockResolvedValue({ userId: 't1', role: 'teacher', roles: ['teacher'] });
    const res = await GET();
    expect(res.status).toBe(403);

    mockGetSession.mockResolvedValue({ userId: 'ht1', role: 'head_teacher', roles: ['head_teacher'] });
    const okRes = await GET();
    expect(okRes.status).toBe(200);
  });

  it('refuses unauthenticated requests to GET /api/notices and GET /api/sessions/[id]', async () => {
    mockGetSession.mockResolvedValue(null);
    const { GET: getNotices } = await import('@/app/api/notices/route');
    const { GET: getSessionDetail } = await import('@/app/api/sessions/[id]/route');

    const noticesRes = await getNotices();
    expect(noticesRes.status).toBe(401);

    const sessionRes = await getSessionDetail(
      new NextRequest('https://gis.attenro.com/api/sessions/s1'),
      { params: Promise.resolve({ id: 's1' }) }
    );
    expect(sessionRes.status).toBe(401);
  });

  it('refuses admin from creating or closing attendance sessions (teacher only)', async () => {
    const { POST: createSession } = await import('@/app/api/sessions/route');
    const { POST: closeSession } = await import('@/app/api/sessions/[id]/close/route');

    mockGetSession.mockResolvedValue({ userId: 'adm1', role: 'admin', roles: ['admin'] });
    const createRes = await createSession(
      new NextRequest('https://gis.attenro.com/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ class_id: 'c1' }),
      })
    );
    expect(createRes.status).toBe(403);

    const closeRes = await closeSession(
      new NextRequest('https://gis.attenro.com/api/sessions/s1/close', { method: 'POST' }),
      { params: Promise.resolve({ id: 's1' }) }
    );
    expect(closeRes.status).toBe(403);
  });
});
