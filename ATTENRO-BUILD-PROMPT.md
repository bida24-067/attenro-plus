# Task: combine two codebases into Attenro+

You are working in a new repository. Two existing projects are in `reference/`:
- `reference/attenro-plus/`: marketing site plus a multi-tenant skeleton (school portals use mock data)
- `reference/attend/`: working single-school app for Gaborone International School (GIS)

Treat `reference/` as read-only. These descriptions come from a summary, so verify them against the code and tell me where they are wrong.

## Goal
One repository, two Cloudflare Workers:
- `apps/marketing`: from attenro-plus. Serves attenro.com and www.attenro.com.
- `apps/school`: from attend. The one template for every school. Serves *.attenro.com.

Every school runs the same code. What differs per school is configuration and data:
name, slug, logo, colours, form/year names, D1 database, R2 bucket, Better Auth secret,
OAuth credentials (optional) and email sender name. No `if (school === 'gis')` anywhere.

If older planning documents say one Worker serves marketing and schools, this prompt wins.

## Brand (see `reference/brand/attenro-brand-sheet.jpeg`)
- Colours: Attenro Red #E22D35, Slate Navy #1E293B, Soft Off-White #F8FAFC. Define once as tokens.
- UI font: Plus Jakarta Sans. The logo is artwork: never retype it in a font.
- Logo: lowercase "attenro", red plus at top right, red dot below it. Use an SVG from attenro-plus if it matches
  the sheet. If not, ask me for a vector file.
- Variants: primary (red on light); dark mode (white letters, red plus and dot, on navy);
  app icon and favicon (white "a", plus and dot on a red rounded square);
  compact with the tagline "Attendance & School Operations".
- Use white, not off-white, for small text on red. Do not use small red text on navy.
- The Attenro brand applies to the marketing site. School portals use the school's logo and colours,
  with a small "Powered by attenro+" in the footer.

## Demo dashboard on the marketing site
- A page at /demo, linked from the home page hero.
- An invented school with an invented name, crest and people. No GIS name, crest or data.
- Tabs for admin, teacher and parent views: attendance today, a tap-to-mark register, a gradebook, notices.
- Runs on static data in the browser. No login, database, API calls or email. A reload resets it.
- Label it "Demo school, sample data".
- Show only features that exist in the school app. Remove other previews that use GIS branding.
- Remove comparison claims about ManageBac or Toddle unless I supply a source.

## The school template is attend
`reference/attend` defines how every school site looks and works: layouts, navigation, components,
screens, wording and user flows. Keep its Tailwind v3 setup. Do not restyle it with attenro-plus
or shadcn components.
- Allowed differences: school name, logo, colours and form names; tenancy; the security changes under Auth;
  the additions under Scope. New screens copy attend's existing patterns.
- In phase 0, screenshot every screen for each role. After each later phase, compare against those
  screenshots and list every visible difference.
- The /demo page on the marketing site looks like the school template, using an invented school.

## Tenancy
- A control D1 holds the school registry (slug, settings, binding names, status).
- Each school has its own D1 and R2 bucket.
- Resolve the school from the request hostname only, never from a body, query or header the user can set.
- Unknown or disabled school: 404. No default database.
- A missing binding is an error. The in-memory store may run only in tests and local development.

## Auth (Better Auth, one setup, one instance per school)
- Write one factory, `createAuth(school, env)`, returning an instance bound to that school's D1, secret and base URL.
- Session cookies are host-only. Never set them on .attenro.com.
- No public sign-up. Accounts are invited or imported by an admin. Google/Microsoft sign-in works only for an invited email.
- Two-factor for admin, head teacher and super admin.
- Sign-in happens on the school's subdomain. Remove the central app.attenro.com school lookup.
- Replace 4-digit PINs for staff and parents. Pupils get a single-use first code, then set something longer.
- Remove custom auth routes that duplicate Better Auth.

## Roles
Admin, head teacher, teacher, parent, student; a super admin at admin.attenro.com for adding schools
(no pupil record browsing). One account can hold more than one role.
Check session, school and role on the server for every request.
Parents see only linked children. Both parents see the same view unless the school restricts one.

## Scope for the first demo
Keep everything attend already does, including the resource bank, 6-digit check-in, excuse notes with
attachments, grades and analytics. Make each of them separate per school.
Add only what is missing: add a school, head teacher read-only view, delayed absence email.
If attend's gradebook cannot handle weighted Cambridge assessments and school-set boundaries, tell me
before changing it.

## Phases
Stop after each phase, report what changed and what you could not verify, and wait for my go-ahead.

0. Read both projects. Report: versions, schema differences, auth flows, every GIS hardcoding,
   security problems (check /api/auth/register and /api/webhooks/*), and `npm audit` results. Change nothing.
1. Set up the repo, copy both apps, make each build and pass its existing tests.
2. Add the control database, hostname routing and `createAuth`. Keep attend's database schema.
3. Move GIS names, colours, crest and forms into school settings. Add a second invented school.
   Apply the brand to the marketing site and build /demo.
4. Add the missing scope items.
5. Write an `add-school` script: create D1 and R2, set secrets, run migrations, add bindings, register, deploy.

## Done means
- Automated tests prove a user, session or file from one school is rejected by the other.
- Tests prove each role is refused what it should not see.
- Adding a third school needs no code edits.
- Seed data is invented.

## Rules
- Never connect to or copy data from the existing GIS database.
- No secrets in the repo and no pupil details in logs.
- Ask before changing the database schema or deploying.
- Say "not tested" when you have not run something.
