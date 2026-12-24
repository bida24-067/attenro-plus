# Architecture

## Repo and deployment
- apps/marketing (from attenro-plus): attenro.com, www.attenro.com
- apps/school (from attend): *.attenro.com, one Worker for all schools
- Stack: Next.js on Cloudflare via OpenNext, D1, R2, Better Auth, Amazon SES.
  attend keeps Tailwind v3; attenro-plus keeps v4.

## Tenancy
- Control D1: school registry and super admins
- One D1 and one R2 bucket per school
- School comes from the hostname only. Unknown host: 404. No default database.
- In-memory store in tests and local development only
- Keep attend's database schema

Adding a school: script creates D1 and R2, sets secrets, runs migrations, adds bindings, registers, deploys.

## Per school
Name, slug, logo, colours, form names, database, bucket, auth secret, OAuth credentials (optional), email sender.

## Auth
One createAuth(school, env) setup, one instance per school. Host-only cookies. Invite or import only.
Two-factor for admin, head teacher and super admin. Sign-in on the school subdomain.
No scheduled password changes.

## Email
SES. Request production access early (new accounts only send to verified addresses).
Set up SPF, DKIM and DMARC. No pupil marks in email bodies.

## Time
Store UTC, display Africa/Gaborone.
