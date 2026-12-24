-- Delayed absence email queue: prevents false-alarm alerts if a learner checks in late
CREATE TABLE IF NOT EXISTS pending_absence_emails (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  send_after TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'cancelled')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS pending_absence_emails_status_send_idx
  ON pending_absence_emails (status, send_after);
