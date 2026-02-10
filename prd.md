# ApplyTrack — Product Requirements Document (PRD)

## 1. Introduction

### 1.1 Purpose
ApplyTrack is a **hiring platform that solves the two-sided job market problem**: candidates lose track of dozens of applications across scattered platforms with zero visibility into their status, while small employers drown in spreadsheets, email threads, and $50k+/year enterprise tools just to hire 10 people.

ApplyTrack is a self-hostable, open-source Applicant Tracking System built for **startups (1-200 employees), indie recruiters, bootcamp career services teams, and university placement offices** — organizations that need real hiring infrastructure but can't justify enterprise pricing.

This document defines the complete product specification for ApplyTrack: the problem it solves, who it's for, what it does, how it works, and how we measure success.

### 1.2 Product Vision
**"Give every candidate full visibility into their job search, and every small employer the hiring tools that only Fortune 500 companies could afford."**

### 1.3 The Problem We're Solving

**For Candidates:**
- The average job seeker applies to 50-100+ jobs per search. There is no single place to track all of them.
- 75% of applications go into a "black hole" — candidates never hear back and have no way to check status.
- Candidates accidentally apply to the same job twice, miss follow-up deadlines, and can't analyze what's working.
- Existing tools (spreadsheets, Notion, Trello) require manual data entry and provide no real-time status updates.

**For Employers (Startups & SMBs):**
- Enterprise ATS platforms (Greenhouse, Lever, Workable) cost $5,000–$50,000+/year — impossible for a 10-person startup.
- Without an ATS, hiring managers track candidates in spreadsheets and email, leading to lost candidates, slow response times, and bad candidate experience.
- 60% of candidates report abandoning applications due to clunky or disorganized processes.
- No affordable tool exists that provides a real hiring pipeline (screening → interview → offer) with team collaboration.

**For Bootcamps & Universities:**
- Career services teams manage hundreds of students simultaneously applying to jobs with no centralized tracking.
- Placement rates are a key metric but impossible to track without manual surveys.
- Students need accountability and coaching tools, not just a job board.

### 1.4 Scope — What ApplyTrack Is (and Isn't)

**What it is:**
- A two-sided hiring platform: candidates apply, employers manage their pipeline
- A personal job search tracker for candidates (even for jobs posted elsewhere)
- An applicant tracking system for employers with full pipeline management
- A career services dashboard for educational institutions
- A self-hostable, open-source alternative to enterprise ATS
- A mobile-responsive Progressive Web App (PWA)

**What it's NOT:**
- Not a job board aggregator (we don't scrape jobs from other sites — employers post directly)
- Not an AI auto-apply tool (we help people track and manage, not spam applications)
- Not an enterprise HR suite (no payroll, benefits, onboarding — just hiring)
- Not competing with LinkedIn (we're the tool you use *alongside* LinkedIn to track everything)

### 1.5 Target Users

| Persona | Description | Pain Point | How ApplyTrack Helps |
|---------|-------------|------------|---------------------|
| **Active Job Seeker** | Applying to 20-100+ jobs across LinkedIn, Indeed, company sites | Loses track of where they applied, gets ghosted, can't tell what's working | Single dashboard tracking all applications with real-time status, deadline reminders, follow-up nudges, and response rate analytics |
| **Career Changer** | Switching fields, applying to unfamiliar industries | Doesn't know which skills to highlight, applies broadly | Skill-to-job matching scores, tailored job recommendations, application success analytics |
| **Indie Recruiter** | Manages hiring for 1-5 companies | Tracks candidates in spreadsheets, can't share pipeline with clients | Kanban pipeline view per job, shareable hiring reports, multi-company management |
| **Startup Hiring Manager** | CTO/founder also doing hiring | Enterprise ATS is overkill at $5k+/year, too complex to set up | 5-minute setup, post a job, get a pipeline — the Stripe of hiring tools |
| **HR Team (10-200 employees)** | Small department of 2-10 people | Needs team collaboration but not SAP-level complexity | Shared pipelines, team notes, @mentions, structured scorecards, interview scheduling |
| **Bootcamp Career Services** | Manages 50-500 student job searches per cohort | No centralized view of student outcomes, manual tracking | Cohort dashboards, bulk student import, placement rate tracking, student coaching tools |
| **University Placement Office** | Manages employer partnerships and student placements | Employer outreach is fragmented, student engagement is low | Employer portal, student self-service, automated matching, placement analytics |

### 1.6 Competitive Landscape

| Feature | ApplyTrack | Greenhouse | Lever | Huntr | Teal | LinkedIn |
|---------|-----------|------------|-------|------|------|----------|
| **Free tier** | Yes (full features, 3 active jobs) | No ($6k+/yr) | No ($3.5k+/yr) | Yes (limited) | Yes (limited) | Paid for recruiters |
| **Self-hostable** | Yes | No | No | No | No | No |
| **Open source** | Yes (MIT) | No | No | No | No | No |
| **Candidate tracking** | ✅ Full pipeline visibility | ✅ | ✅ | ✅ Basic | ✅ Basic | ❌ |
| **Employer ATS** | ✅ Full pipeline | ✅ | ✅ | ❌ | ❌ | Limited |
| **Two-sided platform** | ✅ Both candidate + employer | Employer only | Employer only | Candidate only | Candidate only | Sort of |
| **Resume management** | ✅ Multi-version | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Team collaboration** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **API / Webhooks** | ✅ | ✅ | ✅ | ❌ | ❌ | Limited |
| **Custom pipeline** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Career services mode** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Privacy-first** | ✅ Self-host option | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Interview scheduling** | ✅ Calendar integration | ✅ | ✅ | ❌ | ❌ | ❌ |

**Our wedge:** We're the only platform that serves *both sides* of the hiring market as open-source software. Candidates get a real-time tracked job search. Employers get a Kanban pipeline. Career services teams get cohort analytics. And anyone can self-host for complete data ownership.

---

## 2. User Roles & Permissions

### 2.1 Candidate
**Core job search management:**
- Create a rich profile (bio, skills, experience, education, portfolio links, social profiles)
- Upload and manage multiple resumes (PDF, up to 5MB) with version history and per-application selection
- Browse, search, and filter job listings with advanced criteria (location, salary, remote/hybrid/onsite, skills, experience level, job type)
- Save jobs to a wishlist with personal notes and priority ranking
- Apply to jobs with optional cover letter, selecting which resume version to attach
- **Track all applications** with real-time status updates pushed from recruiter actions — zero manual data entry
- View full application timeline (Applied → Screened → Interview → Offer with timestamps and recruiter notes when shared)
- Receive email and in-app notifications on status changes, upcoming deadlines, and new matching jobs
- Withdraw pending applications
- **Application analytics**: Response rate, average time-to-response, most successful skills, best-performing resume versions
- **Follow-up reminders**: Automatic nudge if no response after 7/14/21 days
- **External application tracking**: Manually add jobs applied to on other platforms (LinkedIn, Indeed) to keep everything in one place
- Set up saved search alerts (daily/weekly digest of new matching jobs)
- Export all data (GDPR compliance)

### 2.2 Recruiter
**Full hiring pipeline management:**
- Create and manage a company profile (name, logo, website, description, industry, size, office locations, culture info)
- Post jobs with rich descriptions (Markdown), salary transparency, benefits, skills requirements, work mode, custom application questions
- **Job status lifecycle**: Draft → Active → Paused → Closed → Archived with automatic deadline enforcement
- **Kanban pipeline view**: Drag-and-drop candidates through custom stages (default: Applied → Screening → Interview → Offer → Hired/Rejected)
- Define custom pipeline stages per job (e.g., add "Technical Assessment" or "Culture Fit" stages)
- **Candidate evaluation**: Star ratings (1-5), structured scorecards, internal notes per candidate
- **Team collaboration**: Invite team members to evaluate candidates, @mention in notes, assign interview tasks
- Download candidate resumes, view cover letters
- Bulk actions: Reject, advance, or email multiple candidates at once
- **Interview scheduling**: Propose time slots, integrate with Google Calendar, send calendar invites with video meeting links
- **Hiring analytics dashboard**: Applications over time, pipeline conversion rates, time-to-hire, source tracking, diversity metrics (opt-in)
- **Email templates**: Pre-built rejection, interview invite, and offer templates with merge fields
- **Shareable hiring reports**: Generate client-facing reports with pipeline status and candidate summaries
- Email and in-app notifications on new applications

### 2.3 Career Services Admin (New Role)
**Cohort and placement management for bootcamps/universities:**
- **Cohort management**: Create cohorts (e.g., "Spring 2026 Full-Stack"), bulk import students via CSV
- **Student dashboard**: View each student's application activity, response rates, interview pipeline
- **Placement tracking**: Mark students as placed, track offer details (company, role, salary, start date)
- **Cohort analytics**: Placement rate, average time-to-placement, top hiring companies, salary distribution
- **Employer partnerships**: Manage relationships with hiring partners, track which employers hire from your program
- **Student coaching tools**: Flag students with low activity, send nudge notifications, schedule check-ins
- **Outcome reporting**: Generate placement reports for accreditation, marketing, and stakeholder updates

### 2.4 Platform Admin
**Platform moderation and operations:**
- Platform-wide analytics (users, jobs, applications, growth trends, revenue if monetized)
- Moderate job postings (approve, flag, remove spam or inappropriate content)
- Manage users (view, suspend, unsuspend, delete, change roles)
- **Content quality scoring**: Automated job posting quality scores based on completeness, salary transparency, description length
- Audit log of all admin and system actions
- Configure platform settings (email templates, feature flags, rate limits, pricing tiers)
- **Abuse detection**: Flag suspicious patterns (mass application bots, fake job postings, duplicate accounts)
- System health monitoring (API response times, error rates, queue depths)

---

## 3. Functional Requirements

### 3.1 Authentication & Authorization

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-1 | Email/password registration with email verification | P0 | Verification email with magic link |
| FR-2 | Login with JWT (access + refresh token rotation) | P0 | Access: 15min, Refresh: 7 days in HTTP-only cookie |
| FR-3 | OAuth 2.0 login (Google) | P0 | Critical for adoption — reduces registration friction by 40% |
| FR-4 | OAuth 2.0 login (GitHub) | P1 | Important for developer-focused users |
| FR-5 | Password reset via email (time-limited token) | P0 | 1-hour expiry, one-time use |
| FR-6 | Role-based access control (Candidate, Recruiter, Career Admin, Admin) | P0 | Enforced at middleware level |
| FR-7 | Refresh token rotation with reuse detection | P0 | Invalidate entire token family on reuse |
| FR-8 | Account deactivation with data export (GDPR) | P1 | Soft delete + 30-day anonymization |
| FR-9 | Rate limiting on auth endpoints | P0 | 10 req/min login, 5 req/min register |
| FR-10 | Magic link passwordless login | P2 | Higher conversion for candidates |
| FR-11 | Two-factor authentication (TOTP) | P2 | For recruiter and admin accounts |

### 3.2 Candidate Features

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-20 | Rich profile (name, bio, skills, experience, education, links, avatar) | P0 | LinkedIn-like profile structure |
| FR-21 | Resume upload (PDF, max 5MB) with multi-version management | P0 | Track which resume was used for each application |
| FR-22 | Browse active jobs with pagination (20/page default) | P0 | |
| FR-23 | Advanced job search (keyword, location, salary, job type, experience level, work mode, skills) | P0 | Full-text + filters |
| FR-24 | Save jobs to wishlist with priority and notes | P1 | |
| FR-25 | Apply to job with cover letter + resume selection | P0 | |
| FR-26 | Prevent duplicate applications (compound unique index) | P0 | |
| FR-27 | Real-time application status tracking with full timeline | P0 | Core differentiator |
| FR-28 | Withdraw pending applications | P1 | |
| FR-29 | Email notifications on status changes | P0 | |
| FR-30 | **External application tracker** — manually add jobs from LinkedIn/Indeed/etc. | P1 | Key real-world feature: track ALL applications, not just ApplyTrack jobs |
| FR-31 | **Follow-up reminders** — auto-nudge after 7/14/21 days of no response | P1 | Configurable per application |
| FR-32 | **Application analytics** — response rates, avg time-to-response, skill demand | P1 | Unique to ApplyTrack |
| FR-33 | Saved search alerts (daily/weekly digest) | P2 | |
| FR-34 | Application notes (personal notes per application) | P1 | E.g., "Spoke with recruiter Sarah" |
| FR-35 | **Resume A/B tracking** — see which resume version gets more responses | P2 | Unique feature |
| FR-36 | **Contact tracker** — log recruiter names, emails, call notes per application | P1 | CRM-lite for job seekers |
| FR-37 | **Interview prep area** — per application, store notes, questions, company research | P2 | |

### 3.3 Recruiter Features

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-40 | Company profile management (logo, description, website, industry, size, culture) | P0 | |
| FR-41 | Create job posting with rich fields and Markdown description | P0 | Title, description, location, workMode, jobType, experienceLevel, salary range, skills, benefits, deadline, custom questions |
| FR-42 | Job status lifecycle: Draft → Active → Paused → Closed → Archived | P0 | |
| FR-43 | Edit and manage posted jobs | P0 | |
| FR-44 | Kanban pipeline view with drag-and-drop | P0 | Core recruiter experience |
| FR-45 | Custom pipeline stages per job | P1 | Defaults provided, fully customizable |
| FR-46 | Internal notes and star ratings (1-5) per candidate | P0 | |
| FR-47 | Download candidate resumes | P0 | |
| FR-48 | Bulk status updates (reject/advance multiple candidates) | P1 | |
| FR-49 | Recruiter analytics dashboard | P0 | Applications over time, funnel, time-to-hire |
| FR-50 | Email notifications on new applications | P0 | |
| FR-51 | **Email templates** — pre-built rejection, interview invite, offer templates with merge fields | P1 | Save hours of repetitive writing |
| FR-52 | **Interview scheduling** — propose time slots, calendar integration | P1 | Google Calendar API |
| FR-53 | **Structured scorecards** — define evaluation criteria per job, rate candidates consistently | P2 | |
| FR-54 | Team collaboration — invite members, shared evaluation | P2 | |
| FR-55 | **Candidate sourcing** — share job links with UTM tracking to see which channels produce best applicants | P2 | |
| FR-56 | **Shareable pipeline report** — read-only link for clients/stakeholders | P2 | For agency recruiters |
| FR-57 | Duplicate candidate detection across jobs | P2 | |

### 3.4 Career Services Features

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-60 | Cohort management (create, name, set dates, assign students) | P1 | |
| FR-61 | Bulk student import via CSV (name, email, program) | P1 | |
| FR-62 | Student activity dashboard (applications, interviews, offers per student) | P1 | |
| FR-63 | Placement tracking (mark placed, record offer details) | P1 | |
| FR-64 | Cohort analytics (placement rate, time-to-placement, salary distribution) | P1 | |
| FR-65 | Low-activity alerts (flag students with <X applications in Y days) | P2 | |
| FR-66 | Employer partnership CRM (track outreach, partnerships, hiring history) | P2 | |
| FR-67 | Outcome reports (exportable PDF/CSV for accreditation and marketing) | P2 | |

### 3.5 Admin Features

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-70 | Platform dashboard (total users, jobs, applications, growth) | P0 | |
| FR-71 | User management (view, search, suspend, delete, change roles) | P0 | |
| FR-72 | Job moderation queue (approve, flag, remove) | P1 | |
| FR-73 | Audit log (all admin actions with actor, target, timestamp, IP) | P1 | |
| FR-74 | Platform configuration (feature flags, rate limits, settings) | P2 | |
| FR-75 | Content quality scoring and spam detection | P2 | |

### 3.6 Notifications

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-80 | In-app notification center (bell icon, unread count, dropdown) | P0 | |
| FR-81 | Email notifications for all key events | P0 | Application submitted, status change, new applicant, deadline approaching, follow-up reminder |
| FR-82 | Notification preferences (toggle per event type) | P1 | |
| FR-83 | Real-time push via WebSocket (Socket.io) | P2 | Fallback to 30s polling |
| FR-84 | **Follow-up reminders** for candidates (7/14/21 day nudges) | P1 | |
| FR-85 | **Deadline approaching** alerts for candidates (3 days before application deadline) | P1 | |

### 3.7 Search & Discovery

| ID | Requirement | Priority | Notes |
|----|-------------|----------|-------|
| FR-90 | Full-text search on job title and description (MongoDB text index) | P0 | |
| FR-91 | Multi-facet filtering (location, job type, experience, salary, work mode, skills, date posted) | P0 | |
| FR-92 | Sort by relevance, date posted, salary (high/low) | P0 | |
| FR-93 | Paginated results with configurable page size (default 20, max 100) | P0 | |
| FR-94 | **Public job pages with SEO** — each job gets a public URL, indexable by Google | P0 | Critical for organic growth |
| FR-95 | Saved searches with email alerts | P2 | |
| FR-96 | **Skill-based job matching score** — show candidates how well their skills match each job | P2 | |

---

## 4. System Architecture

### 4.1 High-Level Architecture

```
                    +---------------------------------------------------+
                    |                    Clients                         |
                    | React SPA (PWA) | Mobile Browser | API Consumers  |
                    +--------+--------------------+---------------------+
                             |                    |
                             v                    v
                    +---------------------------------------------------+
                    |         CDN / Edge Layer (Vercel / Cloudflare)     |
                    |  Static assets, SSL termination, DDoS protection  |
                    +---------------------------------------------------+
                                        |
                                        v
                    +---------------------------------------------------+
                    |          Node.js + Express API Server              |
                    |  +----------+ +-----------+ +------------------+  |
                    |  |  Auth    | |  Rate     | | Input Validation |  |
                    |  |Middleware| | Limiter   | | & Sanitization   |  |
                    |  +----------+ +-----------+ +------------------+  |
                    |  +-----------------------------------------------+|
                    |  |        Business Logic Layer                    ||
                    |  |  Controllers -> Services -> Models            ||
                    |  +-----------------------------------------------+|
                    +----+--------+--------+--------+---------+---------+
                         |        |        |        |         |
                         v        v        v        v         v
                    +--------+ +------+ +------+ +--------+ +--------+
                    |MongoDB | |Redis | | S3 / | | Email  | |Calendar|
                    | Atlas  | |      | |Cloud | | Service| | API    |
                    |        | |      | |inary | |(Resend)| |(Google)|
                    +--------+ +------+ +------+ +--------+ +--------+
```

### 4.2 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite 7, React Router v7 | SPA with client-side routing, code splitting |
| **Styling** | Tailwind CSS 4 | Utility-first responsive design |
| **State** | Zustand (or React Context + useReducer) | Lightweight reactive state management |
| **HTTP Client** | Axios with interceptors | API communication, auto-refresh tokens, 401 redirects |
| **Backend** | Express.js 5.x (ES Modules) | REST API server |
| **Database** | MongoDB Atlas 8 | Primary data store with Atlas Search |
| **ODM** | Mongoose 9.x | Schema modeling, validation, hooks |
| **Auth** | JWT (access + refresh), bcryptjs, Passport.js | Stateless auth + OAuth providers |
| **File Storage** | AWS S3 (or Cloudinary or Supabase Storage) | Resume and image uploads with CDN |
| **Email** | Resend (or SendGrid) | Transactional emails with React Email templates |
| **Caching** | Redis (Upstash serverless) | Rate limiting, session store, query cache, job queue |
| **Real-time** | Socket.io 4.x | Live notifications, candidate status updates |
| **Background Jobs** | BullMQ (Redis-backed) | Email sending, digest generation, cleanup tasks |
| **Logging** | Pino (or Winston) + Morgan | Structured JSON logging with correlation IDs |
| **Error Tracking** | Sentry | Frontend + backend error capture with source maps |
| **Analytics** | PostHog (self-hosted or cloud) | Product analytics, feature flags, session replay |
| **Calendar** | Google Calendar API | Interview scheduling integration |
| **CI/CD** | GitHub Actions | Lint → test → build → deploy |
| **Hosting** | Render / Railway (backend), Vercel (frontend) | Auto-deploy from Git |
| **Containerization** | Docker + Docker Compose | Local dev parity, optional production deployment |

### 4.3 Backend Folder Structure

```
backend/
├── config/
│   ├── db.js                    # MongoDB Atlas connection with retry
│   ├── redis.js                 # Redis/Upstash client
│   ├── storage.js               # S3/Cloudinary config
│   ├── email.js                 # Email transport (Resend/SendGrid)
│   ├── passport.js              # OAuth strategies
│   └── calendar.js              # Google Calendar API config
├── models/
│   ├── User.model.js
│   ├── Job.model.js
│   ├── Application.model.js
│   ├── Company.model.js
│   ├── Notification.model.js
│   ├── ExternalApplication.model.js  # Manually tracked external apps
│   ├── Cohort.model.js               # Career services cohorts
│   └── AuditLog.model.js
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── jobController.js
│   ├── applicationController.js
│   ├── companyController.js
│   ├── notificationController.js
│   ├── cohortController.js
│   ├── analyticsController.js
│   └── adminController.js
├── services/
│   ├── emailService.js          # Template rendering + sending
│   ├── storageService.js        # File upload/download/delete
│   ├── notificationService.js   # Create + push notifications
│   ├── analyticsService.js      # Aggregation queries
│   ├── matchingService.js       # Skill-to-job matching scores
│   ├── calendarService.js       # Interview scheduling
│   └── exportService.js         # GDPR data export
├── middleware/
│   ├── auth.js                  # JWT verification
│   ├── roleCheck.js             # RBAC factory
│   ├── rateLimiter.js           # express-rate-limit + Redis store
│   ├── upload.js                # Multer with file type/size validation
│   ├── validate.js              # express-validator runner
│   ├── sanitize.js              # NoSQL injection + XSS prevention
│   └── errorHandler.js          # Global error handler with error codes
├── routes/
│   ├── auth.route.js
│   ├── users.route.js
│   ├── jobs.route.js
│   ├── applications.route.js
│   ├── companies.route.js
│   ├── notifications.route.js
│   ├── cohorts.route.js
│   └── admin.route.js
├── validators/                  # express-validator chains
│   ├── authValidator.js
│   ├── jobValidator.js
│   ├── applicationValidator.js
│   └── userValidator.js
├── utils/
│   ├── logger.js                # Pino structured logger
│   ├── ApiError.js              # Custom error class
│   ├── pagination.js            # Cursor/offset pagination helper
│   ├── constants.js             # Enums, defaults
│   └── helpers.js               # Shared pure functions
├── jobs/                        # BullMQ background processors
│   ├── emailJob.js              # Async email sending
│   ├── digestJob.js             # Weekly job alert digests
│   ├── reminderJob.js           # Follow-up reminders
│   └── cleanupJob.js            # Expired notification cleanup
├── emails/                      # React Email templates (or Handlebars)
│   ├── welcome.jsx
│   ├── verify-email.jsx
│   ├── password-reset.jsx
│   ├── application-received.jsx
│   ├── status-changed.jsx
│   ├── interview-invite.jsx
│   └── weekly-digest.jsx
├── tests/
│   ├── unit/
│   │   ├── models/
│   │   └── services/
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── jobs.test.js
│   │   └── applications.test.js
│   └── fixtures/
│       └── testData.js
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── server.js
└── package.json
```

### 4.4 Frontend Folder Structure

```
frontend/
├── public/
│   ├── manifest.json              # PWA manifest
│   ├── favicon.ico
│   ├── og-image.png               # Social sharing preview image
│   └── icons/                     # PWA icons (192x192, 512x512)
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── NotificationBell.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── SkeletonLoader.jsx
│   │   ├── candidate/
│   │   │   ├── JobList.jsx
│   │   │   ├── JobCard.jsx
│   │   │   ├── JobDetail.jsx
│   │   │   ├── MyApplications.jsx
│   │   │   ├── ApplicationTimeline.jsx
│   │   │   ├── ExternalAppTracker.jsx      # Track non-ApplyTrack apps
│   │   │   ├── FollowUpReminder.jsx
│   │   │   ├── ContactTracker.jsx          # CRM-lite per application
│   │   │   ├── ProfileEditor.jsx
│   │   │   ├── ResumeManager.jsx
│   │   │   ├── SavedJobs.jsx
│   │   │   └── ApplicationAnalytics.jsx    # Response rates, charts
│   │   ├── recruiter/
│   │   │   ├── CreateJob.jsx
│   │   │   ├── EditJob.jsx
│   │   │   ├── MyJobs.jsx
│   │   │   ├── KanbanPipeline.jsx          # Drag-and-drop pipeline
│   │   │   ├── CandidateCard.jsx
│   │   │   ├── CandidateDetailPanel.jsx
│   │   │   ├── CandidateNotes.jsx
│   │   │   ├── Scorecard.jsx
│   │   │   ├── CompanyProfile.jsx
│   │   │   ├── EmailTemplateEditor.jsx
│   │   │   ├── InterviewScheduler.jsx
│   │   │   └── HiringAnalytics.jsx
│   │   ├── career-services/
│   │   │   ├── CohortManager.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── PlacementTracker.jsx
│   │   │   └── OutcomeReport.jsx
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── UserManagement.jsx
│   │       ├── JobModeration.jsx
│   │       └── AuditLogViewer.jsx
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── ResetPassword.jsx
│   │   ├── VerifyEmail.jsx
│   │   ├── CandidateDashboard.jsx
│   │   ├── RecruiterDashboard.jsx
│   │   ├── CareerServicesDashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── JobDetailPage.jsx
│   │   ├── PublicJobPage.jsx             # SEO-optimized public job view
│   │   ├── CompanyPage.jsx               # Public company profile
│   │   ├── ProfilePage.jsx
│   │   ├── SettingsPage.jsx
│   │   ├── PrivacyPolicy.jsx
│   │   ├── TermsOfService.jsx
│   │   └── NotFound.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── NotificationContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useFetch.js
│   │   ├── useDebounce.js
│   │   ├── usePagination.js
│   │   ├── useSocket.js
│   │   └── useMediaQuery.js
│   ├── utils/
│   │   ├── api.js                       # Axios instance with interceptors
│   │   ├── formatters.js                # Date, salary, relative time
│   │   ├── validators.js                # Client-side validation
│   │   └── constants.js                 # Enums, config
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── vite.config.js
├── tailwind.config.js
├── Dockerfile
└── package.json
```

---

## 5. Database Design

### 5.1 Users Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Full name (required) |
| email | String | Unique, indexed, lowercase |
| emailVerified | Boolean | Whether email is confirmed (default: false) |
| password | String | bcrypt hashed (null for OAuth-only users) |
| role | Enum | candidate / recruiter / career_admin / admin |
| avatar | String | Profile image URL (S3/Cloudinary) |
| bio | String | Short bio (max 500 chars) |
| headline | String | Professional headline, e.g. "Full-Stack Developer" (max 120 chars) |
| phone | String | Optional phone number |
| location | String | City, State / Country |
| skills | [String] | Technical and soft skills (candidate) |
| experience | [Object] | [{title, company, location, startDate, endDate, current, description}] |
| education | [Object] | [{degree, field, school, graduationYear}] |
| socialLinks | Object | {linkedin, github, portfolio, website, twitter} |
| resumes | [Object] | [{url, filename, uploadedAt, isDefault}] — multi-resume support |
| company | ObjectId | Reference to Company (recruiter) |
| notificationPrefs | Object | {emailOnStatusChange, emailOnNewApplicant, emailDigest, emailFollowUpReminder} |
| isActive | Boolean | false = suspended/deactivated |
| lastLoginAt | Date | Last login timestamp |
| loginProvider | String | local / google / github |
| refreshToken | String | Hashed refresh token |
| passwordResetToken | String | Hashed reset token |
| passwordResetExpires | Date | Reset token expiry |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: email (unique), role, skills, location, company, createdAt

---

### 5.2 Companies Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Company name (required, unique) |
| slug | String | URL-friendly name (auto-generated, unique) |
| logo | String | Logo image URL |
| website | String | Company website URL |
| description | String | About the company (supports Markdown) |
| industry | String | Industry category from predefined list |
| size | Enum | 1-10 / 11-50 / 51-200 / 201-500 / 501-1000 / 1000+ |
| founded | Number | Year founded |
| headquarters | String | HQ location |
| locations | [String] | All office locations |
| culture | String | Culture and values description |
| benefits | [String] | Company-wide benefits |
| techStack | [String] | Technologies used (useful for tech companies) |
| socialLinks | Object | {linkedin, twitter, glassdoor} |
| members | [ObjectId] | References to User (recruiters in this company) |
| owner | ObjectId | Primary recruiter (who created the company) |
| isVerified | Boolean | Admin-verified company |
| jobCount | Number | Denormalized active job count |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: name (text), slug (unique), industry, members, owner

---

### 5.3 Jobs Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| title | String | Job title (required) |
| slug | String | URL-friendly title (unique per company) |
| description | String | Full description (Markdown) |
| company | ObjectId | Reference to Company |
| recruiter | ObjectId | Reference to User (who posted) |
| location | String | Job location |
| workMode | Enum | remote / onsite / hybrid |
| jobType | Enum | full-time / part-time / contract / internship / freelance |
| experienceLevel | Enum | entry / mid / senior / lead / executive |
| salaryMin | Number | Minimum salary (optional) |
| salaryMax | Number | Maximum salary (optional) |
| salaryCurrency | String | Currency code (default: USD) |
| salaryPeriod | Enum | yearly / monthly / hourly |
| skills | [String] | Required skills |
| niceToHave | [String] | Optional/preferred skills |
| benefits | [String] | Job-specific benefits |
| applicationDeadline | Date | Optional deadline |
| customQuestions | [Object] | [{question, type: text/select, required, options}] |
| status | Enum | draft / active / paused / closed / archived |
| pipelineStages | [String] | Custom stages (default: Applied, Screening, Interview, Offer, Hired, Rejected) |
| applicantCount | Number | Denormalized count |
| viewCount | Number | Unique page views |
| source | String | Tracking UTM source |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: title+description (text), recruiter, company, status, location, skills, jobType, experienceLevel, salaryMin, createdAt, slug (unique compound with company)

---

### 5.4 Applications Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| job | ObjectId | Reference to Job |
| candidate | ObjectId | Reference to User |
| status | String | Current pipeline stage |
| statusHistory | [Object] | [{status, changedAt, changedBy, note}] — full audit trail |
| coverLetter | String | Optional cover letter text |
| customAnswers | [Object] | [{question, answer}] — answers to custom questions |
| resumeSnapshot | Object | {url, filename} — resume at time of application |
| recruiterNotes | [Object] | [{note, author, createdAt}] — internal notes |
| candidateNotes | String | Candidate's private notes on this application |
| rating | Number | 1-5 star rating by recruiter |
| scorecard | [Object] | [{criteria, score, comment, evaluator}] — structured evaluation |
| followUpDate | Date | Next follow-up reminder date |
| contactInfo | Object | {recruiterName, recruiterEmail, phone, notes} — candidate's contact tracker |
| interviewDate | Date | Scheduled interview date/time |
| withdrawnAt | Date | Null unless withdrawn |
| source | String | How the candidate found this job (UTM tracking) |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: {job, candidate} (compound unique), candidate, job, status, createdAt, followUpDate

---

### 5.5 ExternalApplications Collection (New — Track non-ApplyTrack jobs)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| candidate | ObjectId | Reference to User |
| jobTitle | String | Position title |
| companyName | String | Company name |
| jobUrl | String | Link to original job posting |
| platform | String | Where applied (LinkedIn, Indeed, Company Site, Referral, etc.) |
| status | Enum | applied / phone_screen / interview / offer / rejected / ghosted / accepted |
| appliedDate | Date | When they applied |
| notes | String | Personal notes |
| contactInfo | Object | {name, email, phone, notes} |
| followUpDate | Date | When to follow up |
| salary | Object | {min, max, currency} — offered/expected |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: candidate, status, appliedDate, followUpDate

---

### 5.6 Notifications Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| recipient | ObjectId | Reference to User |
| type | Enum | application_received / status_changed / job_alert / follow_up_reminder / deadline_approaching / interview_scheduled / system |
| title | String | Notification title |
| message | String | Notification body |
| link | String | Deep link URL within the app |
| isRead | Boolean | Read/unread status |
| metadata | Object | Flexible payload {jobId, applicationId, interviewDate, etc.} |
| createdAt | Date | Auto-generated |

**Indexes**: recipient + isRead, createdAt (TTL index: auto-delete after 90 days), type

---

### 5.7 Cohorts Collection (New — Career Services)

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Cohort name, e.g. "Spring 2026 Full-Stack" |
| program | String | Program name, e.g. "Web Development Bootcamp" |
| institution | String | School / bootcamp name |
| admin | ObjectId | Reference to User (career_admin role) |
| students | [Object] | [{user: ObjectId, enrolledAt, status, placedAt, offerDetails}] |
| startDate | Date | Cohort start date |
| endDate | Date | Cohort end date |
| targetPlacementRate | Number | Goal placement percentage (e.g., 85) |
| createdAt | Date | Auto-generated |
| updatedAt | Date | Auto-generated |

**Indexes**: admin, startDate, name

---

### 5.8 AuditLogs Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| actor | ObjectId | User who performed the action |
| action | String | e.g. user.suspended, job.removed, status.changed |
| target | Object | {type: User/Job/Application, id: ObjectId} |
| details | Object | Before/after snapshots, reason |
| ip | String | Request IP |
| userAgent | String | Browser/client identifier |
| createdAt | Date | Auto-generated |

**Indexes**: actor, action, target.id, createdAt

---

## 6. API Specifications

### 6.1 Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | Public | Register new user (email/password) |
| POST | /api/auth/login | Public | Login, returns access + refresh tokens |
| POST | /api/auth/refresh | Public | Rotate refresh token (HTTP-only cookie) |
| POST | /api/auth/logout | Auth | Invalidate refresh token |
| POST | /api/auth/forgot-password | Public | Send password reset email |
| POST | /api/auth/reset-password/:token | Public | Reset password with token |
| GET | /api/auth/verify-email/:token | Public | Verify email address |
| GET | /api/auth/me | Auth | Get current user profile |
| GET | /api/auth/google | Public | Initiate Google OAuth flow |
| GET | /api/auth/google/callback | Public | Google OAuth callback |
| GET | /api/auth/github | Public | Initiate GitHub OAuth flow |
| GET | /api/auth/github/callback | Public | GitHub OAuth callback |

### 6.2 Users / Profile

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| PUT | /api/users/profile | Auth | Update own profile |
| POST | /api/users/avatar | Auth | Upload profile picture |
| POST | /api/users/resume | Candidate | Upload resume (PDF, max 5MB) |
| GET | /api/users/resumes | Candidate | Get all own resumes |
| PATCH | /api/users/resumes/:id/default | Candidate | Set default resume |
| DELETE | /api/users/resumes/:id | Candidate | Delete a resume |
| PUT | /api/users/notification-prefs | Auth | Update notification preferences |
| PUT | /api/users/password | Auth | Change password |
| DELETE | /api/users/account | Auth | Deactivate own account |
| GET | /api/users/export | Auth | Export own data (GDPR JSON) |

### 6.3 Companies

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/companies | Recruiter | Create company profile |
| GET | /api/companies/:slug | Public | View company profile (public page) |
| PUT | /api/companies/:id | Recruiter (member) | Update company profile |
| POST | /api/companies/:id/logo | Recruiter (member) | Upload company logo |
| POST | /api/companies/:id/invite | Recruiter (owner) | Invite team member by email |
| GET | /api/companies/:id/members | Recruiter (member) | List team members |
| DELETE | /api/companies/:id/members/:userId | Recruiter (owner) | Remove team member |

### 6.4 Jobs

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/jobs | Recruiter | Create job posting |
| GET | /api/jobs | Public | List/search all active jobs (paginated, filtered) |
| GET | /api/jobs/my | Recruiter | Get own job postings with stats |
| GET | /api/jobs/:id | Public | Get job details (increments viewCount) |
| GET | /api/jobs/:slug | Public | Get job by slug (SEO-friendly URL) |
| PUT | /api/jobs/:id | Recruiter (owner) | Update job posting |
| PATCH | /api/jobs/:id/status | Recruiter (owner) | Change job status |
| POST | /api/jobs/:id/duplicate | Recruiter (owner) | Duplicate a job posting |
| DELETE | /api/jobs/:id | Recruiter (owner) | Archive job posting |
| POST | /api/jobs/:id/save | Candidate | Save job to wishlist |
| DELETE | /api/jobs/:id/save | Candidate | Remove from wishlist |
| GET | /api/jobs/saved | Candidate | Get saved jobs |

### 6.5 Applications (ApplyTrack Jobs)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/applications/:jobId | Candidate | Apply to a job |
| GET | /api/applications/me | Candidate | Get own applications (paginated, filtered) |
| GET | /api/applications/job/:jobId | Recruiter (owner) | Get applicants for a job |
| PATCH | /api/applications/:id/status | Recruiter (owner) | Update application status |
| POST | /api/applications/:id/notes | Recruiter (owner) | Add internal note |
| PATCH | /api/applications/:id/rating | Recruiter (owner) | Rate candidate (1-5) |
| POST | /api/applications/:id/scorecard | Recruiter (owner) | Submit structured evaluation |
| POST | /api/applications/:id/interview | Recruiter (owner) | Schedule interview |
| PATCH | /api/applications/:id/candidate-notes | Candidate | Update personal notes |
| PATCH | /api/applications/:id/follow-up | Candidate | Set follow-up reminder date |
| PATCH | /api/applications/:id/contact | Candidate | Update contact tracker info |
| DELETE | /api/applications/:id | Candidate (own) | Withdraw application |
| POST | /api/applications/bulk-action | Recruiter | Bulk status update |

### 6.6 External Applications (Tracked from Other Platforms)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/external-applications | Candidate | Add externally applied job |
| GET | /api/external-applications | Candidate | Get all external applications |
| PUT | /api/external-applications/:id | Candidate | Update external application |
| DELETE | /api/external-applications/:id | Candidate | Delete external application |

### 6.7 Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/notifications | Auth | Get own notifications (paginated) |
| GET | /api/notifications/unread-count | Auth | Get unread count |
| PATCH | /api/notifications/:id/read | Auth | Mark notification as read |
| PATCH | /api/notifications/read-all | Auth | Mark all as read |
| DELETE | /api/notifications/:id | Auth | Delete a notification |

### 6.8 Cohorts (Career Services)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/cohorts | CareerAdmin | Create a cohort |
| GET | /api/cohorts | CareerAdmin | Get all own cohorts |
| GET | /api/cohorts/:id | CareerAdmin | Get cohort details with students |
| PUT | /api/cohorts/:id | CareerAdmin | Update cohort |
| POST | /api/cohorts/:id/students | CareerAdmin | Add students (single or CSV import) |
| PATCH | /api/cohorts/:id/students/:userId/placement | CareerAdmin | Record placement |
| GET | /api/cohorts/:id/analytics | CareerAdmin | Get cohort analytics |
| GET | /api/cohorts/:id/report | CareerAdmin | Export outcome report |

### 6.9 Analytics

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/analytics/candidate | Candidate | Personal analytics (response rates, etc.) |
| GET | /api/analytics/recruiter | Recruiter | Hiring analytics (funnel, time-to-hire) |
| GET | /api/analytics/recruiter/jobs/:id | Recruiter | Per-job analytics |

### 6.10 Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/admin/dashboard | Admin | Platform analytics |
| GET | /api/admin/users | Admin | List users (paginated, searchable) |
| GET | /api/admin/users/:id | Admin | User detail with activity |
| PATCH | /api/admin/users/:id/suspend | Admin | Suspend user |
| PATCH | /api/admin/users/:id/unsuspend | Admin | Unsuspend user |
| PATCH | /api/admin/users/:id/role | Admin | Change user role |
| DELETE | /api/admin/users/:id | Admin | Delete user |
| GET | /api/admin/jobs | Admin | All jobs (moderation queue) |
| PATCH | /api/admin/jobs/:id/approve | Admin | Approve a job |
| DELETE | /api/admin/jobs/:id | Admin | Remove a job (with reason) |
| GET | /api/admin/audit-logs | Admin | View audit logs (paginated, filtered) |
| GET | /api/admin/audit-logs/export | Admin | Export audit logs to CSV |

### 6.11 Public / SEO

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/public/jobs | Public | Public job listings for SEO pages |
| GET | /api/public/jobs/:slug | Public | Public job detail for SEO |
| GET | /api/public/companies/:slug | Public | Public company profile |
| GET | /api/public/stats | Public | Platform stats (job count, user count) for landing page |
| GET | /api/health | Public | Health check (API + DB status) |

---

## 7. Non-Functional Requirements

### 7.1 Security
- Passwords hashed with bcrypt (12 salt rounds)
- JWT access tokens (15-minute expiry) + refresh tokens (7-day, HTTP-only secure cookie)
- Refresh token rotation with reuse detection (invalidate entire token family)
- Helmet.js security headers (HSTS, CSP, X-Frame-Options, X-Content-Type-Options)
- Rate limiting: 100 req/min general, 10 req/min on auth endpoints, 5/min on registration
- Input sanitization: `express-mongo-sanitize` (NoSQL injection), `xss-clean` or DOMPurify
- File upload validation: MIME type check, extension whitelist, size limits, no executables
- CORS restricted to production frontend domain(s) only
- HTTP parameter pollution prevention (`hpp`)
- Request body size limits (10KB JSON, 5MB file uploads)
- Secrets in .env only, never logged, .gitignore enforced
- Dependency audit in CI: fail on high/critical vulnerabilities
- HTTPS enforced in production (redirect HTTP → HTTPS)
- Content Security Policy preventing inline scripts

### 7.2 Performance
- API response time < 200ms (p95) for standard CRUD queries
- API response time < 500ms (p95) for search/aggregation queries
- MongoDB indexes on all frequently queried fields (covered in schema design)
- Redis caching: job listings (5-min TTL), dashboard aggregations (15-min TTL), rate limiting counters
- Pagination on all list endpoints (default: 20, max: 100)
- Frontend: Code splitting by route, lazy loading below-the-fold components
- Image optimization: WebP format, lazy loading, CDN-served
- Gzip/Brotli compression on all API responses
- Frontend bundle < 200KB gzipped (initial load)
- Time to Interactive < 3 seconds on 3G

### 7.3 Reliability
- Structured error handling with consistent JSON error responses and error codes
- Database connection retry logic with exponential backoff (3 retries, 1s/2s/4s)
- Health check endpoint: `GET /api/health` returning API + DB + Redis status
- Structured JSON logging with correlation IDs for request tracing
- Error reporting: Sentry with source maps (frontend + backend)
- Uptime monitoring: health check every 5 minutes, alert on failure
- MongoDB Atlas replica set with automatic failover
- Graceful shutdown handling (close DB connections, drain queue)

### 7.4 Scalability
- Stateless API (horizontal scaling ready — no server-side sessions)
- Background job processing via BullMQ (emails, digests, reminders never block API)
- Database indexing strategy designed for 100K+ documents per collection
- CDN for static assets with immutable cache headers
- Docker containerization for consistent deployment across environments
- Database connection pooling (Mongoose default: 100 connections)
- Read preference configuration for analytics queries (secondary reads)

### 7.5 Compliance & Privacy
- **GDPR**: Data export (`GET /api/users/export`), account deletion, consent tracking
- **Email compliance**: CAN-SPAM/GDPR unsubscribe links in every email, opt-in only
- Cookie consent banner with granular controls
- Privacy policy and terms of service pages (legally reviewed)
- Data retention policies: Notifications auto-delete after 90 days, audit logs retained 1 year
- Audit logging for all admin and sensitive user actions
- Password policy enforcement (min 8 chars, complexity requirements)
- No PII in logs (passwords, tokens, full emails redacted)

### 7.6 Accessibility
- WCAG 2.1 AA compliance
- Semantic HTML5 elements (`<nav>`, `<main>`, `<article>`, `<aside>`, `<section>`)
- ARIA labels on all interactive elements (buttons, inputs, modals, dropdowns)
- Full keyboard navigation (tab order, focus management, skip links)
- Color contrast ratios ≥ 4.5:1 (normal text), ≥ 3:1 (large text)
- Screen reader testing on critical flows (registration, apply, pipeline management)
- Focus trapping in modals and drawers
- Visible focus indicators (not just browser defaults)
- Alt text on all images, including uploaded company logos

### 7.7 SEO (Critical for Organic Growth)
- Server-side rendered (or pre-rendered) public job pages
- Semantic HTML with proper heading hierarchy
- OpenGraph and Twitter Card meta tags on all public pages
- Structured data (JSON-LD) for job postings using Schema.org `JobPosting` type
- Clean URLs with slugs: `/jobs/senior-react-developer-at-acme-corp`
- XML sitemap for public job and company pages
- Canonical URLs to prevent duplicate content
- robots.txt configured for proper crawling

---

## 8. Error Handling Strategy

### 8.1 Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      { "field": "email", "message": "Must be a valid email address" },
      { "field": "password", "message": "Must be at least 8 characters" }
    ]
  },
  "requestId": "req_7kx9f2mq"
}
```

### 8.2 Error Codes

| HTTP Status | Error Code | Description |
|-------------|------------|-------------|
| 400 | VALIDATION_ERROR | Invalid request data |
| 400 | DUPLICATE_APPLICATION | Already applied to this job |
| 400 | JOB_CLOSED | Job is no longer accepting applications |
| 400 | DEADLINE_PASSED | Application deadline has passed |
| 401 | AUTHENTICATION_REQUIRED | Missing or invalid token |
| 401 | TOKEN_EXPIRED | Access token expired (client should refresh) |
| 401 | INVALID_CREDENTIALS | Wrong email or password |
| 403 | INSUFFICIENT_PERMISSIONS | Role not authorized for this action |
| 403 | EMAIL_NOT_VERIFIED | Email verification required |
| 403 | ACCOUNT_SUSPENDED | Account has been suspended |
| 404 | RESOURCE_NOT_FOUND | Entity does not exist |
| 409 | DUPLICATE_ENTRY | Email already registered |
| 413 | FILE_TOO_LARGE | Upload exceeds 5MB limit |
| 415 | UNSUPPORTED_FILE_TYPE | Only PDF files are accepted |
| 429 | RATE_LIMITED | Too many requests — retry after X seconds |
| 500 | INTERNAL_ERROR | Unexpected server error |

---

## 9. Metrics & Analytics

### 9.1 Product Metrics (Tracked via PostHog)
- **User Growth**: Daily/weekly/monthly signups by role, activation rate (% who complete profile)
- **Engagement**: DAU/MAU ratio, session duration, key feature adoption rates
- **Job Metrics**: Jobs posted per week, views per job, application rate (applies/views), time-on-page
- **Pipeline Metrics**: Conversion rate per stage, time-to-hire (post to offer), time-in-stage
- **Candidate Metrics**: Applications per candidate, response rate (% that move past "Applied"), save-to-apply ratio, external app tracking adoption
- **Platform Health**: API response times (p50/p95/p99), error rates, uptime, queue depth

### 9.2 Recruiter Analytics Dashboard
- Applications over time (line chart, filterable by job)
- Pipeline funnel visualization (conversion rates between stages)
- Top-performing job postings (by application rate and quality)
- Average time-to-hire and time-in-each-stage
- Source attribution (where candidates found the job, via UTM)
- Team activity (who evaluated which candidates)

### 9.3 Candidate Analytics Dashboard
- Application status distribution (pie/donut chart)
- Response rate by company, role type, and industry
- Average time-to-first-response
- Application activity over time (weekly cadence chart)
- Resume version performance comparison (which gets more responses)
- Platform breakdown (ApplyTrack vs LinkedIn vs Indeed applications)

### 9.4 Career Services Analytics
- Cohort placement rate over time
- Average time-to-placement by program
- Top hiring companies (which employers hire the most students)
- Student engagement scores (applications submitted, profile completeness)
- Salary distribution of placed students
- Placement trends across cohorts

---

## 10. Monetization Strategy

### 10.1 Pricing Tiers

| Tier | Price | Target | Features |
|------|-------|--------|----------|
| **Free** | $0/mo | Indie recruiters, solo founders | 3 active jobs, 1 team member, 100 applicants/mo, basic pipeline, email notifications |
| **Starter** | $39/mo | Growing startups (5-50 employees) | 15 active jobs, 5 team members, unlimited applicants, analytics dashboard, email templates, interview scheduling |
| **Professional** | $99/mo | SMBs (50-200 employees) | Unlimited jobs, 20 team members, custom pipelines, structured scorecards, bulk actions, API access, priority support |
| **Enterprise** | Custom | Large orgs, staffing agencies | SSO/SAML, dedicated support, SLA, custom integrations, data residency, white-label option |
| **Career Services** | $199/mo per program | Bootcamps, universities | Cohort management, placement tracking, outcome reporting, bulk student import, employer partnership tools |

### 10.2 Revenue Streams
- SaaS subscriptions (primary)
- Job promotion / featured listings ($29/week to boost visibility)
- API access for integrations (included in Pro+)
- White-label licensing for staffing agencies (Enterprise tier)
- Self-hosted support contracts

**Candidates always free.** The product is free for all candidates — no paywalled features on the candidate side. This ensures candidate supply which is the key value for recruiters.

---

## 11. Go-to-Market Strategy

### 11.1 Launch Strategy (First 90 Days)
1. **Week 1-2**: Soft launch on Product Hunt, Hacker News, r/webdev, r/cscareerquestions
2. **Week 3-4**: Content marketing — "Why I Built an Open-Source ATS" blog post on Dev.to, Hashnode, personal blog
3. **Week 5-8**: Outreach to 50 bootcamps and coding schools for Career Services pilot
4. **Week 9-12**: SEO optimization — public job pages indexed by Google, targeting long-tail keywords

### 11.2 Growth Channels
- **SEO**: Public job pages act as landing pages; target "software engineer jobs [city]" keywords
- **Open Source Community**: GitHub stars, contributor community, self-hosted adoption builds trust
- **Content Marketing**: Weekly blog on hiring tips, job search strategies, career advice
- **Bootcamp Partnerships**: Free Career Services tier for first 10 bootcamps → case studies → paid tier
- **Viral Loops**: Candidates share application status updates; recruiters share job postings
- **Integration Marketplace**: Slack, Discord, Google Calendar, Zapier integrations

### 11.3 Key Partnerships
- **Coding Bootcamps**: Lambda School, General Assembly, Flatiron, App Academy — offer free Career Services tier
- **University Career Centers**: Partner for placement tracking
- **Startup Accelerators**: Y Combinator, Techstars, 500 Startups — offer free Pro tier to portfolio companies
- **Job Board Aggregators**: Cross-post to Indeed, Google Jobs via structured data

---

## 12. Success Metrics

| Metric | Target (3 months) | Target (6 months) | Target (12 months) |
|--------|-------------------|--------------------|--------------------|
| Registered Candidates | 500 | 5,000 | 25,000 |
| Registered Recruiters | 50 | 300 | 1,500 |
| Active Job Postings | 100 | 500 | 2,000 |
| Applications Submitted | 2,000 | 20,000 | 100,000 |
| Monthly Active Users | 200 | 2,000 | 10,000 |
| Candidate Response Rate | 30% | 40% | 50% |
| Avg Time-to-First-Response | < 5 days | < 3 days | < 2 days |
| Recruiter Retention (monthly) | 40% | 55% | 65% |
| Paid Conversions | 5 | 30 | 150 |
| MRR (Monthly Recurring Revenue) | $200 | $2,000 | $15,000 |
| API Uptime | 99.5% | 99.9% | 99.9% |
| Page Load Time (p95) | < 3s | < 2s | < 1.5s |
| GitHub Stars | 100 | 500 | 2,000 |

---

## 13. Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| **Spam job postings** | User trust erosion, candidates leave | High | Admin moderation queue, content quality scoring, rate limiting, mandatory email verification, report button |
| **Low initial candidate supply** | Recruiters don't see value, churn | High | SEO-optimized public jobs, social sharing, external application tracker (candidates use it for ALL jobs), bootcamp partnerships |
| **Low initial recruiter supply** | Candidates don't find jobs | High | Free tier with real features, target YC/Techstars startups, open source community |
| **Data breach** | Legal liability, reputation damage | Medium | Security audit before launch, penetration testing, encryption at rest, GDPR compliance, incident response plan |
| **Competitor response** | Huntr/Teal add ATS features | Medium | Open source moat, self-hosting option, career services niche, two-sided platform advantage |
| **MongoDB performance at scale** | Slow queries, user frustration | Low | Proper indexing from day 1, Redis caching, Atlas auto-scaling, performance monitoring |
| **Email deliverability** | Users miss critical notifications | Medium | Reputable ESP (Resend/SendGrid), SPF/DKIM/DMARC, domain warmup, bounce monitoring |
| **Regulatory compliance** | GDPR fines, app store rejection | Medium | Privacy-by-design, data export/deletion, consent tracking, legal review of ToS/Privacy Policy |
| **Open source freeloading** | Revenue loss from self-hosters | Low | Open core model (basic features open, premium features in cloud), support contracts, most SMBs prefer hosted |

---

## 14. Conclusion

ApplyTrack is not another portfolio project — it's a real product solving a real problem for millions of job seekers and hundreds of thousands of small employers who are currently underserved by both enterprise ATS platforms and manual spreadsheet tracking.

**For candidates**: A single dashboard to track every job application (on ApplyTrack or anywhere else), with real-time status updates, follow-up reminders, and analytics to improve their job search strategy.

**For employers**: The hiring infrastructure that only Fortune 500 companies could afford — Kanban pipelines, team collaboration, structured evaluations, and analytics — at a price point that a 5-person startup can justify.

**For education**: The first ATS with a dedicated career services mode, enabling bootcamps and universities to track student outcomes, improve placement rates, and generate accreditation-ready reports.

Built open-source on the MERN stack, self-hostable for maximum privacy, and designed to scale from 1 user to 100,000 without a rewrite.
