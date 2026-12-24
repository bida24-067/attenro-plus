# Competitive Research & Value Propositions (Botswana Private Schools)

*Compiled: 24 December 2026 | Target context: Botswana private & international schools (e.g., Gaborone International School)*

This document evaluates Attenro+ against **ManageBac**, **Toddle**, and related school platforms (**iSAMS**, **Class Charts**) using primary vendor documentation, Botswana statutory context, and Attenro+'s actual Proof-of-Concept (PoC) scope in [docs/01-product.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/01-product.md), [docs/02-poc-scope.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/02-poc-scope.md), and [docs/05-data-protection.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/05-data-protection.md).

---

## 1. Competitor Landscape (Primary Sources)

### 1.1 ManageBac (ManageBac+)
* **Core Positioning:** Curriculum-first learning and assessment platform originally built for the International Baccalaureate (IB PYP, MYP, DP, CP) and expanded to multi-curricula schools, including **Cambridge International Education** (Early Years, Primary, Lower Secondary, IGCSE, O Level, International AS & A Levels). ([managebac.com/cambridge](https://www.managebac.com/cambridge), [managebac.com](https://www.managebac.com/))
* **What They Emphasize:** Collaborative unit planners, curriculum standards mapping, criterion-based term gradebooks, internal mock exam timetables, coursework tracking, and customizable multi-curricula report cards. ([managebac.com](https://www.managebac.com/))
* **Attendance Module:** Offered as an operational layer/add-on split into daily Homeroom Attendance (*My Workspace > Homeroom > Attendance*), per-period Class Attendance, and administrative reporting (*Insights > Attendance Manager*). ([managebac.com](https://www.managebac.com/))
* **Pricing & Billing Model:**
  * No public flat-rate price list. Custom annual quotes based on total enrolled student count, active programmes, and add-on modules (`sales@managebac.com`). ([managebac.com](https://www.managebac.com/))
  * Standard billing and invoicing are in **USD** (credit card, bank transfer, or USD cheques; Net 30 terms; 2%/month late interest). ([managebac.com](https://www.managebac.com/))
* **Support Channels:** Distributed global team providing 24-hour Mon–Fri email/ticket support plus weekend staffing, with a 24-hour max response SLA and an online Help Centre. No local Gaborone/Botswana on-site support. ([fariaedu.com](https://www.fariaedu.com/), [managebac.com](https://www.managebac.com/))

### 1.2 Toddle
* **Core Positioning:** All-in-one teaching, learning, and AI-enabled LMS for IB and Cambridge schools (`Toddle Advanced` and `Toddle Ultimate`). ([toddleapp.com/pricing](https://www.toddleapp.com/pricing), [toddleapp.com/cambridge](https://www.toddleapp.com/cambridge))
* **What They Emphasize:** AI-assisted lesson/unit planning, Cambridge objective mapping, student portfolios, worksheets, gradebooks, progress reports, and (in *Ultimate*) AI Tutors, AI-powered report cards, and AI-assisted grading/feedback. ([toddleapp.com/pricing](https://www.toddleapp.com/pricing))
* **Attendance Module:** Part of **Toddle Class Operations** (`toddleapp.com/class-operations`), supporting daily/period/rotation marking, schedules/timetables, and two-way SIS sync (PowerSchool, Veracross, Blackbaud) or gate kiosks. Automated parent absence alerts depend on school-level rule configuration and module/SIS setup. ([toddleapp.com/class-operations](https://www.toddleapp.com/class-operations))
* **Pricing & Billing Model:**
  * No public flat-rate price list. Custom quotes based on user volume brackets (students, teachers, staff), selected tier (*Advanced* vs. *Ultimate*), data migration, and contract length (2–3 week guided trials available). ([toddleapp.com/pricing](https://www.toddleapp.com/pricing))
* **Support Channels:** Remote "Toddle Buddy" onboarding specialist, `support@toddleapp.com`, and online Help Center (`support.toddleapp.com`). No local Gaborone/Botswana on-site support. ([toddleapp.com](https://www.toddleapp.com/), [support.toddleapp.com](https://support.toddleapp.com/))

### 1.3 Related Platforms (MIS & Behaviour/Attendance)
* **iSAMS** (`isams.com`): Full-school Management Information System (MIS) for independent and international schools covering admissions, timetables, reports, attendance, and parent portals. Quote-based; third-party software guides estimate core licensing around £6,000–£30,000+/yr plus £3,000–£10,000 setup. Built as a heavy whole-school replacement. ([isams.com](https://www.isams.com/))
* **Class Charts by Tes** (`classcharts.com`): Classroom behaviour tracking, seating plans, lesson-by-lesson attendance, and a parent app. Quote-based whole-school subscription designed to sync with an existing MIS (e.g., SIMS, PowerSchool). ([classcharts.com](https://www.classcharts.com/), [tes.com](https://www.tes.com/))

---

## 2. Side-by-Side Comparison

| Dimension | ManageBac+ | Toddle | iSAMS | Attenro+ (Current PoC Scope) |
|---|---|---|---|---|
| **Primary Focus** | IB & Cambridge curriculum planning, grading, report cards | IB & Cambridge LMS, AI planning/grading, portfolios | Full-school MIS (admissions, finance/fees, timetables, MIS) | Daily attendance, 6-digit check-in, parent notices, excuse notes |
| **Pricing Transparency** | Custom quote only | Custom quote only | Custom quote only | Published BWP tiers on marketing site (P2,950 – P12,200/mo, annual)* |
| **Billing Currency** | USD (Net 30, international wire/card) | Custom institutional quote (typically USD) | GBP / international quote | **Botswana Pula (BWP)**, local invoicing |
| **Minimum Adoption Scope** | Whole-school / programme-wide rollout | Whole-school / user-bracket contract (2–3 wk trial) | Whole-school MIS implementation | **Single year group / single workflow** (e.g., absence follow-up) |
| **On-Site Local Support** | None (remote global ticket/email) | None (remote Toddle Buddy + email) | None in Botswana (remote/UK-based) | **Gaborone-based, Africa/Gaborone timezone, on-site capable** |
| **Classroom Check-In** | Teacher roll call (homeroom / period) | Teacher roll call / SIS kiosk sync | Teacher roll call | **Teacher register + 6-digit classroom check-in** |
| **Absence Alerts** | Attendance Manager & configured notices | School-configured rules / Family App | Parent portal / MIS alerts | **Delayed absence email** (cuts false alarms from late arrival)* |
| **Botswana DPA 2024 Posture** | Global SaaS terms (no Botswana copy workflow) | Global SaaS terms (no Botswana copy workflow) | Global/UK SaaS terms | **Built around DPA 2024 s.74 local-copy requirement** (pre-pilot legal check pending) |
| **PSLE + Cambridge Context** | Cambridge built-in; no BEC PSLE focus | Cambridge built-in; no BEC PSLE focus | UK/international; no BEC PSLE focus | **Dual-school attendance/notices across Primary & High** (PSLE grading out of PoC) |

*\*Note: Published BWP pricing is untested with schools; delayed absence email is scheduled in Phase 4 of the PoC build plan ([docs/06-build-plan.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/06-build-plan.md)).*

---

## 3. Genuine, Verifiable Advantages for Attenro+

These differentiators are grounded in Attenro+'s actual architecture and Botswana's operating environment—without overclaiming unbuilt features:

1. **Botswana Pula (BWP) Local Invoicing & Transparent Starting Tiers**
   * ManageBac and Toddle require custom sales quotes and international/USD billing, exposing Botswana schools to FX fluctuations and cross-border payment friction.
   * Attenro+ publishes clear BWP tiers (Starter P2,950, School Ops+ P6,700, Campus Group P12,200/month billed annually) and invoices locally in Pula. *(Validate what the school currently pays before claiming cost savings.)*
2. **Same-Day Gaborone Support in `Africa/Gaborone` Time**
   * ManageBac, Toddle, and iSAMS operate remote ticket queues across global time zones. When a Monday morning register or parent-notice workflow breaks, a school cannot get someone in the room.
   * Attenro+ is built and supported in Gaborone, enabling on-site training and same-day local-hours troubleshooting.
3. **Low-Friction Daily Attendance: 6-Digit Check-In + Delayed Absence Email**
   * Global LMS platforms treat attendance as one module inside a heavy curriculum-planning suite (unit planners, IB/Cambridge rubrics, AI tutors).
   * Attenro+ focuses on fast daily execution (target: 30-pupil register with 2 absences in under 15 seconds per [docs/02-poc-scope.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/02-poc-scope.md)), pairing **6-digit classroom check-in** with **delayed absence emails** so brief late arrivals or register corrections do not trigger false-alarm parent emails.
4. **Botswana Data Protection Act, 2024 (Act No. 18 of 2024) Alignment**
   * The Data Protection Act, 2024 took effect on **14 January 2025**. Under **Section 74**, cross-border transfers of personal data require both a lawful transfer basis (ss.74–78) and a **copy of the transferred data kept in Botswana**. ([lawlab.africa](https://www.lawlab.africa/), [michalsons.com](https://www.michalsons.com/))
   * Unlike global SaaS vendors whose standard contracts assume offshore-only storage, Attenro+ is explicitly designing its pre-pilot compliance checklist around s.74 (scheduled encrypted Botswana export with tested restore), s.55–56 controller/processor contracts, s.29/30 child & health excuse-note handling, and s.63 72-hour breach reporting ([docs/05-data-protection.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/05-data-protection.md)).
5. **Zero-Bloat Pilot Entry (One Year Group, One Task)**
   * Adopting ManageBac, Toddle, or iSAMS typically requires whole-school onboarding, curriculum migration, and multi-year contracts.
   * Attenro+ can be trialled with **one year group and one workflow** (e.g., Form 1 absence follow-up and excuse-note approval) without replacing the school's existing academic or finance systems.
6. **Unified Operations for Dual-Curriculum Botswana Schools (PSLE + Cambridge)**
   * Schools like Gaborone International School run Botswana's national **PSLE** (Standards 1–7, administered by the Botswana Examinations Council, [bec.co.bw](https://www.bec.co.bw/)) alongside **Cambridge IGCSE / AS Level** in High School ([gaboroneinternationalschool.co.bw](https://www.gaboroneinternationalschool.co.bw/)).
   * ManageBac and Toddle are purpose-built for international frameworks (IB/Cambridge) and do not cater to BEC PSLE administration. Attenro+ gives Primary and High School staff a single operational tool for registers, notices, and excuse notes across both divisions—without forcing Primary teachers into an IB/Cambridge LMS.

---

## 4. Claims Attenro+ Must Avoid

To maintain credibility with school leadership (and comply with [docs/01-product.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/01-product.md) and [docs/02-poc-scope.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/02-poc-scope.md)), **never** make the following claims in pitches, demos, or marketing copy:

| Claim to Avoid | Why It Must Be Avoided |
|---|---|
| **"Cheaper than ManageBac / Toddle" or "Save X% on software"** | Neither ManageBac nor Toddle publishes public pricing, and GIS's current spend/renewal cost is not yet confirmed. |
| **"Save X hours per week" / unverified speed percentages** | Time savings have not been benchmarked in a live school pilot. (Use the internal engineering target—registering 30 pupils in <15s—only as a verifiable demo metric, not a claimed school-wide ROI.) |
| **"24/7 support"** | Attenro+ is a solo-developer product; promise **Botswana business-hours & same-day Gaborone response**, not 24/7 coverage. |
| **"Full school management / replaces ManageBac, Toddle, or iSAMS"** | Attenro+ PoC explicitly excludes **report cards, comment banks, timetable builders, fee billing, WhatsApp/SMS, offline mode, native mobile apps, and IB features**. |
| **"Built-in PSLE / BGCSE grading"** | **PSLE and BGCSE grading are explicitly out of PoC scope** ([docs/02-poc-scope.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/02-poc-scope.md)). Pitch unified *attendance and parent operations* across Primary and High School, not PSLE gradebooks. |
| **"Already DPA 2024 certified / compliant"** | Legal review, school processor contracts, privacy notices, and the automated Botswana s.74 local-copy restore are pre-pilot prerequisites ([docs/05-data-protection.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/05-data-protection.md)). Position it as *designed for DPA 2024 compliance*, pending legal sign-off. |

---

## 5. Recommended Positioning & Pitch Messaging

* **Primary Wedge:** *"Daily attendance, 6-digit classroom check-in, and parent absence follow-up—built for Botswana schools, billed in Pula, and supported on-site in Gaborone."*
* **Discovery Framing:** Lead with the questions in [docs/01-product.md](file:///Users/loagomontsho/Downloads/Attenro-plus/docs/01-product.md) (what they use today, what it costs, Monday morning register pain, and whether teachers find current tools heavy) before pitching price or features.
* **Pilot Ask:** Propose a **single year group** (e.g., one High School form) for **absence follow-up and excuse notes**—positioning Attenro+ as a low-risk operational layer rather than a disruptive full-system migration.
