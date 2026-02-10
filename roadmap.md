# ApplyTrack — Production Development Roadmap

## Overview
**Stack**: MongoDB, Express.js, React, Node.js (MERN)
**Goal**: Ship a production-grade two-sided hiring platform used by real job seekers, employers, and career services teams
**Timeline**: 16 weeks to public launch, continuous iteration after
**Team Size**: 1-3 developers

---

## Current State (What's Already Built)

The following MVP features are implemented and working:

- [x] Project structure (backend/ + frontend/ monorepo)
- [x] Express.js 5.x server with ES Modules
- [x] MongoDB Atlas connection (config/db.js)
- [x] User model (name, email, password, role) with bcrypt + JWT
- [x] Job model (title, description, location, skills, recruiter ref)
- [x] Application model (job ref, candidate ref, status, compound unique index)
- [x] Auth middleware (JWT verification)
- [x] Role-check middleware
- [x] Auth controller (register, login, getMe)
- [x] Job controller (CRUD with pagination/search)
- [x] Application controller (apply, getMyApps, getAppsForJob, updateStatus, withdraw)
- [x] All routes wired up (auth, jobs, applications)
- [x] React 19 + Vite frontend with routing
- [x] AuthContext with localStorage token persistence
- [x] Axios instance with interceptors
- [x] Login, Register, Candidate Dashboard, Recruiter Dashboard pages
- [x] JobList, JobCard, MyApplications components (candidate)
- [x] CreateJob, MyJobs, Applicants components (recruiter)
- [x] Navbar, PrivateRoute, Loader common components
- [x] Modern CSS with indigo/violet design system
- [x] Mongoose 9.x compatibility fixes (async pre-save hooks)

**What's NOT built yet:** Company model, email verification, password reset, OAuth, file uploads, notifications, admin panel, career services, real-time features, testing, deployment infrastructure, public SEO pages, analytics dashboards, external application tracker.

---

## Phase 1: Production-Grade Auth & Security (Week 1-2)

> **Goal:** Make auth production-ready with email verification, password reset, OAuth, and security hardening. No real user will trust a platform without these basics.

### 1.1 Email Verification
- Set up Resend (or SendGrid) for transactional email
- Create `emails/` directory with React Email templates (or Handlebars):
  - `welcome.jsx` — verification link
  - `password-reset.jsx` — reset link
- On registration: generate crypto random token, hash it, store with expiry, send verification email
- `GET /api/auth/verify-email/:token` — marks `emailVerified = true`
- Block login for unverified accounts (return `403 EMAIL_NOT_VERIFIED`)
- Resend verification email endpoint

### 1.2 Password Reset
- `POST /api/auth/forgot-password` — accepts email, generates time-limited token (1 hour), sends reset email
- `POST /api/auth/reset-password/:token` — validates token, updates password, invalidates all sessions
- Rate limit: 3 requests per hour per email
- Frontend pages: ForgotPassword.jsx, ResetPassword.jsx

### 1.3 Refresh Token Rotation
- Current: Simple JWT with 7-day expiry in localStorage (insecure)
- Upgrade to: Access token (15 min) in memory + Refresh token (7 days) in HTTP-only secure cookie
- `POST /api/auth/refresh` — rotate refresh token, detect reuse (invalidate whole family)
- `POST /api/auth/logout` — clear cookie, invalidate refresh token in DB
- Frontend: Axios interceptor auto-refreshes on 401, queues requests during refresh

### 1.4 Google OAuth
- Install `passport` + `passport-google-oauth20`
- Create `config/passport.js` with Google strategy
- Routes: `GET /api/auth/google` → redirect to Google → `GET /api/auth/google/callback` → issue tokens
- Handle: new user (create account), existing user (link), email conflict resolution
- Frontend: "Continue with Google" button on Login/Register pages

### 1.5 Security Hardening
- Install and configure: `helmet`, `express-rate-limit`, `express-mongo-sanitize`, `hpp`
- Create `middleware/rateLimiter.js`:
  - General: 100 req/min per IP
  - Auth endpoints: 10 req/min
  - Registration: 5 req/min
- CORS: Restrict to frontend domain in production
- Request body size limits: 10KB JSON, 5MB file uploads
- All validation via `express-validator` with structured error responses
- Create `utils/ApiError.js` custom error class with error codes
- Create `middleware/errorHandler.js` global error handler with request IDs

### 1.6 Structured Logging
- Install Pino (faster than Winston) + pino-http
- Structured JSON logs with: timestamp, level, requestId, method, url, status, duration
- Sensitive data redaction (passwords, tokens, authorization headers)
- Development: pino-pretty for readable console output
- Production: JSON to stdout (ship to log aggregator later)

### Deliverables
- [ ] Email verification working end-to-end
- [ ] Password reset working end-to-end
- [ ] Refresh token rotation with HTTP-only cookies
- [ ] Google OAuth login/register
- [ ] Security middleware stack (Helmet, rate limiter, sanitization)
- [ ] Structured error responses with error codes
- [ ] Pino structured logging
- [ ] Frontend: ForgotPassword, ResetPassword, VerifyEmail pages
- [ ] Frontend: "Continue with Google" button

---

## Phase 2: Company Profiles & Enhanced Jobs (Week 3-4)

> **Goal:** Transform from a toy app to a real platform where employers have company identities and job postings are rich enough to compete with LinkedIn/Indeed.

### 2.1 Company Model & API
- Create `Company.model.js`: name, slug (auto-generated, unique), logo, website, description (Markdown), industry (from predefined list), size enum, founded year, headquarters, locations[], culture, benefits[], techStack[], socialLinks, members[] (User refs), owner (User ref), isVerified, jobCount
- Create `companyController.js`:
  - `createCompany` — recruiter-only, creates company and adds self as owner and member
  - `getCompany` — public by slug (for public company page)
  - `updateCompany` — members only
  - `uploadLogo` — Multer → S3/Cloudinary (see Phase 2.3)
  - `inviteMember` — owner sends email invite to join company
  - `listMembers` — company members
  - `removeMember` — owner only
- Routes: `routes/companies.route.js`
- Validation: company name uniqueness, URL format, industry from enum

### 2.2 Enhanced Job Model
- Extend Job model with: company ref, slug, workMode, jobType, experienceLevel, salaryMin/Max/Currency/Period, niceToHave skills, benefits, applicationDeadline, customQuestions[], status lifecycle (draft/active/paused/closed/archived), pipelineStages (customizable), viewCount, source (UTM tracking)
- Update `jobController.js`:
  - `createJob`: Require company association, support draft/publish flow, custom pipeline stages
  - `getAllJobs`: Add filters for workMode, jobType, experienceLevel, salary range, skills, date posted; sort by relevance/date/salary
  - `getJobBySlug`: Public SEO-friendly endpoint, increment viewCount (debounced per session)
  - `changeJobStatus`: Separate endpoint for status transitions with validation
  - `duplicateJob`: Copy an existing job as new draft
- SEO: Generate job slugs (e.g., "senior-react-developer-at-acme-corp"), add JSON-LD structured data in frontend

### 2.3 File Upload Infrastructure
- Install `multer` for multipart uploads, `@aws-sdk/client-s3` (or Cloudinary SDK)
- Create `config/storage.js` — S3 bucket config or Cloudinary credentials
- Create `services/storageService.js`:
  - `uploadFile(file, folder)` → returns { url, key, filename }
  - `deleteFile(key)` → removes from storage
- File validation: MIME type whitelist (image/jpeg, image/png, image/webp, application/pdf), extension check, 5MB max
- Create `middleware/upload.js` — Multer config with type/size validation

### 2.4 User Profile Enhancement
- Extend User model: headline, phone, location, experience[], education[], socialLinks (linkedin, github, portfolio, website, twitter), resumes[] (multi-resume with isDefault flag), avatar URL, loginProvider
- Create `userController.js`:
  - `updateProfile` — update non-sensitive fields
  - `uploadAvatar` — image upload via storage service
  - `uploadResume` — PDF upload, add to resumes array, set default
  - `listResumes` — get all resumes
  - `setDefaultResume` — mark one as primary
  - `deleteResume` — remove from storage + DB
  - `changePassword` — verify old password, update
  - `updateNotificationPrefs` — toggle email notification types
- Routes: `routes/users.route.js`

### 2.5 Enhanced Application Flow
- Update Application model: coverLetter, customAnswers[], resumeSnapshot (frozen at apply time), candidateNotes, contactInfo {recruiterName, email, phone, notes}, followUpDate, interviewDate, scorecard[], source (UTM)
- Update `applicationController.js`:
  - `applyToJob`: Check job status is active, check deadline, snapshot resume, include cover letter and custom question answers
  - `updateCandidateNotes`: Candidate updates personal notes
  - `setFollowUp`: Candidate sets follow-up reminder date
  - `updateContact`: Candidate tracks recruiter contact info

### Deliverables
- [ ] Company CRUD with logo upload
- [ ] Enhanced job model with all real-world fields
- [ ] Job status lifecycle and slug-based URLs
- [ ] S3/Cloudinary file upload working (avatars, logos, resumes)
- [ ] Multi-resume management for candidates
- [ ] Rich profile editing (experience, education, social links)
- [ ] Enhanced application with cover letter, custom answers, contact tracker

---

## Phase 3: External Application Tracker & Candidate Analytics (Week 5-6)

> **Goal:** This is the feature that makes candidates use ApplyTrack even for jobs NOT posted on the platform. It's the key to building a user base before you have employer supply.

### 3.1 External Application Tracker
- Create `ExternalApplication.model.js`: candidate ref, jobTitle, companyName, jobUrl, platform (LinkedIn/Indeed/Company Site/Referral/Career Fair/Other), status (applied/phone_screen/interview/offer/rejected/ghosted/accepted), appliedDate, notes, contactInfo, followUpDate, salary expectations
- Create `externalApplicationController.js`: CRUD operations (all candidate-only)
- Routes: `routes/external-applications.route.js`
- Frontend component: `ExternalAppTracker.jsx` — form to add external applications, table view with status updates
- This tracker is the "personal CRM for job search" that makes candidates sticky

### 3.2 Unified Application Dashboard
- Merge ApplyTrack applications and external applications into one unified dashboard view
- Sort/filter across both types
- Color-code or badge to distinguish "ApplyTrack" vs "External" applications
- Show combined stats: Total Applied, Response Rate, Avg Time-to-Response
- Weekly application cadence chart (are you applying enough?)

### 3.3 Candidate Analytics Dashboard
- Response rate by company, role type, platform
- Average time-to-first-response (for ApplyTrack applications with tracked status changes)
- Application activity over time (weekly cadence)
- Resume version comparison (which resume file gets more responses)
- Status breakdown pie/donut chart
- Platform breakdown (how many via ApplyTrack vs LinkedIn vs Indeed)
- Charts built with Recharts or Chart.js

### 3.4 Follow-Up Reminder System
- Background job (BullMQ or cron): Check for applications where `followUpDate <= today`
- Create in-app notification: "Time to follow up on your application to {company}"
- Send email reminder if enabled in notification preferences
- Auto-set default follow-up: 7 days after application if no manual date set
- "Snooze" option: Reschedule reminder for 3/7/14 days

### 3.5 Contact Tracker (CRM-Lite)
- Per-application contact log: recruiter name, email, phone, LinkedIn, last contact date, notes
- Timeline of interactions: "Jan 15 — Applied", "Jan 22 — Recruiter Sarah called", "Jan 25 — Technical interview scheduled"
- Quick actions: "Send follow-up email" (opens mail client with pre-filled subject)

### Deliverables
- [ ] External application CRUD working
- [ ] Unified dashboard showing both ApplyTrack + external applications
- [ ] Candidate analytics with charts (response rate, cadence, breakdown)
- [ ] Follow-up reminder system (in-app + email)
- [ ] Contact tracker per application
- [ ] Background job infrastructure (BullMQ or cron) set up

---

## Phase 4: Recruiter Pipeline & Team Collaboration (Week 7-8)

> **Goal:** Give recruiters a pipeline experience that rivals Greenhouse — Kanban board, structured evaluation, interview scheduling, and team collaboration.

### 4.1 Kanban Pipeline View
- Frontend component: `KanbanPipeline.jsx` — columns for each pipeline stage, candidate cards with name/skills/rating/date
- Drag-and-drop via `@hello-pangea/dnd` (maintained fork of react-beautiful-dnd)
- Dropping a card triggers `PATCH /api/applications/:id/status`
- Auto-send notification to candidate on status change
- Alternative: Table view with sortable columns and bulk select

### 4.2 Candidate Detail Panel
- Slide-over panel (or modal) when clicking a candidate card:
  - Full profile info: name, headline, bio, skills, experience, education, links
  - Resume viewer: Embedded PDF viewer or download link
  - Cover letter display
  - Custom question answers
  - Application timeline (all status changes with dates, who changed, notes)
  - Internal notes section: Add/view notes with author and timestamp
  - Star rating (1-5)
  - Status change dropdown
  - "Schedule Interview" button (Phase 4.3)

### 4.3 Interview Scheduling
- Recruiter proposes 2-3 time slots
- Integration with Google Calendar API (create event, send invite)
- Candidate receives email with proposed times + accept link
- Calendar event includes: video meeting link (Zoom/Google Meet URL field), job title, company, interviewer names
- Store interview date on Application for timeline display
- Reminder: Send email 24 hours before interview to both parties

### 4.4 Email Templates
- Create `EmailTemplate` model or use in-memory templates: rejection, interview invite, offer, follow-up
- Template variables: `{{candidateName}}`, `{{jobTitle}}`, `{{companyName}}`, `{{interviewDate}}`, `{{calendarLink}}`
- Recruiter can customize templates per company
- "Send Email" action in candidate detail panel — select template, preview, send
- Track: sent, delivered (if ESP supports webhooks)

### 4.5 Structured Scorecards
- Per-job, define evaluation criteria: e.g., "Technical Skills", "Communication", "Culture Fit"
- Each evaluator rates each criteria (1-5) with optional comment
- Aggregate scores visible on candidate card
- Frontend: `Scorecard.jsx` — form with criteria rows, star ratings, text areas

### 4.6 Team Collaboration
- Company members can access all jobs posted by the company (not just their own)
- Invite team members to evaluate specific candidates (assigns them in the pipeline)
- @mention team members in candidate notes
- Activity feed: "Sarah rated John 4/5 on Technical Skills", "Mike added a note"

### 4.7 Recruiter Analytics Dashboard
- Applications over time (line chart, filterable by job)
- Pipeline funnel (conversion rates: Applied → Screened → Interview → Offer → Hired)
- Average time-to-hire and time-in-each-stage
- Top-performing job postings (by application rate and quality)
- Source attribution (via UTM on job links)
- Charts: Recharts or Chart.js

### Deliverables
- [ ] Kanban drag-and-drop pipeline
- [ ] Candidate detail panel with resume viewer
- [ ] Interview scheduling with Google Calendar
- [ ] Email templates with merge fields
- [ ] Structured scorecards
- [ ] Team collaboration (shared pipeline, mentions, activity)
- [ ] Recruiter analytics dashboard with charts
- [ ] All recruiter pages responsive

---

## Phase 5: Notifications & Real-Time (Week 9-10)

> **Goal:** Make the platform feel alive — candidates get instant status updates, recruiters get new application alerts, follow-up reminders fire on schedule.

### 5.1 Email Service
- Configure Resend (recommended: modern API, React Email support) or SendGrid
- Create email templates (HTML with React Email or Handlebars):
  - Welcome / verify email
  - Password reset
  - Application submitted confirmation (to candidate)
  - New applicant notification (to recruiter)
  - Application status changed (to candidate)
  - Interview invite with calendar details
  - Follow-up reminder
  - Weekly job alert digest
- Email sending via BullMQ background queue — never block the API response
- Retry logic: 3 retries with exponential backoff (1s, 4s, 16s)
- Unsubscribe links in every email (one-click, GDPR compliant)
- SPF, DKIM, DMARC DNS records for deliverability

### 5.2 In-App Notification System
- `Notification.model.js` already designed
- `services/notificationService.js`:
  - `createNotification(recipient, type, title, message, link, metadata)` → save to DB + push via WebSocket
  - Called from: application controller (status change), job controller (new applicant), reminder job
- API endpoints: get (paginated), unread count, mark read, mark all read, delete
- Frontend: `NotificationBell.jsx` — bell icon with unread count badge, dropdown with recent items, "Mark all read" button
- Full notification page: paginated list with filters (type, read/unread)
- 90-day TTL index for auto-cleanup

### 5.3 Real-Time with WebSocket
- Socket.io server integrated with Express
- Authenticate socket connections with JWT (from cookie or query param)
- Events: `new_notification`, `application_status_changed`
- Frontend: `hooks/useSocket.js` — connect on auth, disconnect on logout
- `NotificationContext.jsx` — manages real-time notification state
- Fallback: If WebSocket fails or isn't available, poll `/api/notifications/unread-count` every 30 seconds

### 5.4 Background Job Queue
- BullMQ with Redis (Upstash or self-hosted)
- Queues:
  - `email-queue`: All transactional emails
  - `reminder-queue`: Follow-up reminders (check daily at 9am)
  - `digest-queue`: Weekly job alert digests (Monday mornings)
  - `cleanup-queue`: Delete expired notifications, archived jobs
- Dashboard: Bull Board for monitoring queue health (admin-only route)

### Deliverables
- [ ] Email service sending all key transactional emails
- [ ] BullMQ background queue processing emails
- [ ] In-app notification center with bell icon
- [ ] Real-time notifications via Socket.io
- [ ] Follow-up reminders firing on schedule
- [ ] Notification preferences respected
- [ ] Unsubscribe links working

---

## Phase 6: Admin Panel & Moderation (Week 10-11)

> **Goal:** A platform without moderation will be overrun by spam. Build admin tools to keep content quality high and users safe.

### 6.1 Admin Dashboard
- Platform stats cards: Total Users (by role), Total Jobs (by status), Total Applications, Active Users (30-day), Growth rate
- Growth charts: New users/week, new jobs/week (line charts)
- System health: API response time average, error rate, queue depth, DB connection count
- Recent activity feed from audit log (last 20 entries)

### 6.2 User Management
- Paginated user list with search (name, email) and filter (role, status, date range)
- User detail view: Profile info, activity summary (jobs posted or applications submitted), account status, last login
- Actions: Suspend (sets isActive = false, blocks login), Unsuspend, Delete (with data retention notice), Change Role
- All actions logged to AuditLog with actor, target, reason

### 6.3 Job Moderation
- Moderation queue: New jobs flagged for review (optional: all jobs require approval, or only flagged ones)
- Job preview showing all details as candidates would see them
- Actions: Approve, Flag for review (with reason), Remove (sends email to recruiter with reason)
- Flagging reasons: spam, inappropriate content, misleading information, missing required fields
- Content quality scoring: Auto-score based on description length, salary transparency, skills listed, completeness

### 6.4 Audit Log
- Model already designed (actor, action, target, details, IP, userAgent)
- Paginated list with: Who did what, to whom, when, from where
- Filters: by action type, actor, target type, date range
- Export to CSV for compliance
- Retention: 1 year

### 6.5 Admin Routes & Protection
- All routes under `/api/admin/*` protected with `roleCheck('admin')`
- Frontend: Admin dashboard page, user management, job moderation, audit log viewer
- Hide admin UI from non-admin navigation

### Deliverables
- [ ] Admin dashboard with platform analytics
- [ ] User management with search, suspend, delete
- [ ] Job moderation queue with approve/remove
- [ ] Audit log viewer with filters and CSV export
- [ ] All admin actions logged
- [ ] Admin routes protected

---

## Phase 7: Career Services Mode (Week 11-12)

> **Goal:** This is a unique feature that no competitor has. Bootcamps and universities are a $100B+ market desperate for placement tracking tools. This is also a powerful distribution channel — every student who enrolls becomes an ApplyTrack user.

### 7.1 Career Admin Role
- New role: `career_admin`
- Career admins can: manage cohorts, view student activity, track placements, generate reports
- Career admins cannot: post jobs, apply to jobs (they're not candidates or recruiters)

### 7.2 Cohort Management
- `Cohort.model.js`: name, program, institution, admin (ref), students [{user, enrolledAt, status, placedAt, offerDetails}], startDate, endDate, targetPlacementRate
- Create, edit, archive cohorts
- Bulk student import via CSV (name, email, program) — auto-creates candidate accounts with temporary passwords + "set your password" email
- Add/remove individual students
- Student view: Students see a banner "You're part of [Cohort Name] — your career services team can see your progress"

### 7.3 Student Activity Dashboard
- Per-student view: Total applications (ApplyTrack + external), response rate, interview count, offers
- Activity status: "Active" (applied this week), "At Risk" (no activity in 14+ days), "Placed"
- Cohort-wide view: Table of all students with activity metrics, sortable by each column
- Flag low-activity students with visual indicators

### 7.4 Placement Tracking
- Mark student as "Placed" with details: company name, job title, start date, salary, location
- Track: accepted vs declined offers
- Cohort placement rate: Placed / Total Students × 100
- Average time-to-placement: Days from cohort start to placement date

### 7.5 Outcome Reports
- Exportable report: Placement rate, average salary, top hiring companies, time-to-placement, student breakdown
- Format: PDF or CSV
- Use case: Accreditation bodies, marketing materials, investor updates

### 7.6 Low-Activity Intervention
- Automated alert when a student has no applications in 14+ days
- Career admin can send nudge notification: "Hey [Student], your career coach noticed you haven't applied to any jobs this week. Need help with your resume?"
- Schedule check-in reminders

### Deliverables
- [ ] career_admin role with proper authorization
- [ ] Cohort CRUD with bulk student CSV import
- [ ] Student activity dashboard (per-student and cohort-wide)
- [ ] Placement tracking with offer details
- [ ] Outcome report generation (PDF/CSV)
- [ ] Low-activity alerts and nudge notifications
- [ ] Student-facing cohort awareness (banner, career services contact info)

---

## Phase 8: Public Pages, SEO & Landing Page (Week 12-13)

> **Goal:** Build the organic growth engine. Every job posting becomes a Google-indexed landing page. The landing page converts visitors to sign-ups.

### 8.1 Public Job Pages
- Route: `/jobs/:slug` — clean, SEO-friendly URL
- Server-rendered (or pre-rendered via Vite SSG plugin) for Google indexing
- Content: Full job description, company info, location, salary, skills, apply button (redirects to register/login if not authenticated)
- JSON-LD structured data using Schema.org `JobPosting` type
- OpenGraph meta tags for social sharing (title, description, company logo, salary)
- "Share this job" button (copy link, LinkedIn, Twitter)

### 8.2 Public Company Pages
- Route: `/companies/:slug`
- Company profile: description, culture, benefits, tech stack, office locations
- "Open Positions" section listing active jobs at this company
- SEO-optimized with company-specific meta tags

### 8.3 Landing Page
- Hero: Value proposition + dual CTA ("Find Jobs" for candidates, "Post a Job" for employers)
- Feature highlights: For Candidates (track applications, get status updates, follow-up reminders) + For Employers (Kanban pipeline, team collaboration, analytics)
- "How it works": 3-step process for each persona
- Social proof: Job count, user count, application count (live from API)
- Pricing section (linking to pricing tiers from PRD)
- FAQ section
- Footer: About, Privacy Policy, Terms of Service, Contact, GitHub repo link

### 8.4 SEO Infrastructure
- XML sitemap generator: `/sitemap.xml` listing all active public job pages and company pages
- `robots.txt` configured for proper crawling
- Canonical URLs on all pages
- Page title and meta description on every route
- Schema.org `Organization` markup on company pages
- Alt text on all images

### 8.5 Legal Pages
- Privacy Policy (template + customization)
- Terms of Service
- Cookie consent banner with accept/reject and preference management
- Created as simple React pages with Markdown content

### Deliverables
- [ ] Public job pages with SEO-optimized URLs and JSON-LD
- [ ] Public company pages
- [ ] Landing page with value proposition and conversion CTAs
- [ ] XML sitemap
- [ ] OpenGraph/Twitter Card meta tags on all public pages
- [ ] Privacy Policy & Terms of Service
- [ ] Cookie consent banner

---

## Phase 9: Testing & Quality Assurance (Week 13-14)

> **Goal:** No real user will trust a platform that breaks when they try to apply to a job. Test the critical paths that lose users if they fail.

### 9.1 Backend Unit Tests (Vitest or Jest)
- Model methods: password hashing, JWT generation, slug generation
- Utility functions: pagination helpers, date formatters, validators
- Service layers: email service (mocked), notification service (mocked), analytics queries
- Target: 80%+ coverage on models, services, and utilities

### 9.2 Backend Integration Tests (Vitest + Supertest)
- Use `mongodb-memory-server` for isolated in-memory database per test suite
- Critical flows:
  - Auth: Register → verify email → login → refresh → logout
  - Auth: Register → forgot password → reset password → login with new password
  - Auth: Google OAuth flow (mocked provider)
  - Jobs: Create company → create job (draft) → publish → search → get by slug
  - Applications: Apply → recruiter updates status → candidate sees update → withdraw
  - External apps: Add → update status → set follow-up → get analytics
  - Admin: Login as admin → suspend user → verify blocked → unsuspend
  - Cohorts: Create cohort → add students → track placement → generate report
- Authorization checks: Verify 401/403 on protected routes, verify ownership checks
- Edge cases: Duplicate application, expired token, invalid file type, rate limit trigger

### 9.3 Frontend Component Tests (Vitest + React Testing Library)
- Auth flow: Login form validation, registration with role selection, token storage
- Job application: Apply button state changes (Apply → Applied → Withdraw)
- Dashboard rendering: Stats cards display correct numbers, empty states show
- Protected routes: Redirect to login if unauthenticated, redirect if wrong role
- Form validation: Error messages appear, submit disabled until valid

### 9.4 End-to-End Tests (Playwright)
- **Candidate journey**: Register → verify email → browse jobs → view detail → apply → view applications → add external app → set follow-up
- **Recruiter journey**: Register → create company → post job → view applicants → move through pipeline → schedule interview
- **Admin journey**: Login → view dashboard → suspend user → moderate job
- Run against: Chrome, Firefox, Mobile Safari viewport
- CI integration: Run on every PR

### 9.5 Load Testing (k6)
- Endpoint: `GET /api/jobs` (public, most common)
- Endpoint: `POST /api/applications/:jobId` (critical, most sensitive)
- Targets: 500 concurrent users, < 500ms p95, < 1% error rate
- Run before launch and after major changes

### Deliverables
- [ ] 80%+ backend test coverage (unit + integration)
- [ ] Frontend component tests for auth and critical flows
- [ ] 3 Playwright E2E tests for critical user journeys
- [ ] k6 load test scripts for key endpoints
- [ ] All tests passing in CI
- [ ] npm audit clean (no high/critical vulnerabilities)

---

## Phase 10: CI/CD, Docker & Production Deployment (Week 14-15)

> **Goal:** Deploy to production with automated pipelines, monitoring, and the ability to ship fixes in minutes, not hours.

### 10.1 Docker
- `backend/Dockerfile`: Multi-stage build (build → production), non-root user, health check
- `frontend/Dockerfile`: Build stage (npm run build) → Nginx serving static files
- `docker-compose.yml`: Backend + frontend + MongoDB + Redis for local development parity
- `docker-compose.prod.yml`: Production-ready with environment variable injection
- `.dockerignore`: node_modules, .env, .git, tests

### 10.2 GitHub Actions CI Pipeline
- **On Pull Request**:
  - Lint (ESLint)
  - Backend unit + integration tests
  - Frontend component tests
  - npm audit (fail on high/critical)
  - Build check (both backend and frontend)
- **On Merge to Main**:
  - Full test suite (including E2E)
  - Build production bundles
  - Push Docker images to container registry
  - Deploy to staging environment
  - Run smoke tests against staging
- **On Release Tag**:
  - Promote staging to production
  - Tag Docker images as `latest`
  - Post deployment notification (Slack/Discord)

### 10.3 Backend Deployment (Render or Railway)
- Auto-deploy from `main` branch
- Environment variables configured via platform dashboard
- Health check endpoint: `GET /api/health` returns `{ status: 'ok', db: 'connected', redis: 'connected' }`
- Custom domain with SSL (e.g., `api.applytrack.io`)
- CORS configured for production frontend domain only
- `NODE_ENV=production`
- Auto-restart on crash

### 10.4 Frontend Deployment (Vercel)
- Auto-deploy from `main` branch
- Build command: `npm run build`
- SPA fallback: Rewrite all routes to `index.html`
- Environment variables: `VITE_API_URL=https://api.applytrack.io`
- Custom domain: `applytrack.io`
- Edge caching for static assets
- Preview deployments on PRs

### 10.5 Database & Services
- **MongoDB Atlas**: Upgrade from M0 free to M10 for production (if needed). Enable daily backups (7-day retention), IP whitelist, monitoring alerts
- **Redis (Upstash)**: Serverless Redis for rate limiting, BullMQ, caching. Free tier sufficient for launch
- **Resend**: Production email domain with SPF/DKIM/DMARC records. Verify sender domain
- **S3 / Cloudinary**: Production bucket with proper IAM policies. CDN for serving uploaded files
- **Sentry**: Frontend + backend error tracking with source maps. Alert on error rate spikes

### 10.6 Monitoring & Alerting
- **Sentry**: Capture unhandled errors, slow transactions, source maps for stack traces
- **UptimeRobot** (or Better Stack): Health check every 5 minutes, alert via email/SMS on downtime
- **PostHog** (or Plausible): Privacy-friendly analytics — page views, feature usage, funnels
- **Custom**: Log API response times (p50, p95, p99) via Pino + log aggregator
- **Alerts**: Notify on: error rate > 1%, health check failure, high response times > 2s, Redis connection failure

### 10.7 Production Launch Checklist
- [ ] All environment variables set
- [ ] HTTPS enforced everywhere
- [ ] CORS locked to production domain
- [ ] Rate limiting active and tested
- [ ] Email sending verified (check inbox, check spam folder)
- [ ] File upload/download working
- [ ] Health check returning 200
- [ ] Sentry capturing test error correctly
- [ ] Uptime monitoring active
- [ ] Database backups configured
- [ ] DNS + SSL on custom domain
- [ ] Smoke tests passing on production
- [ ] Privacy policy and ToS pages live
- [ ] Cookie consent banner functional
- [ ] OpenGraph meta tags working (test with https://cards-dev.twitter.com/validator)

### Deliverables
- [ ] Docker setup for local dev and production
- [ ] GitHub Actions CI/CD pipeline running
- [ ] Backend deployed on Render/Railway with custom domain + SSL
- [ ] Frontend deployed on Vercel with custom domain + SSL
- [ ] MongoDB Atlas production cluster configured
- [ ] Email deliverability confirmed
- [ ] Monitoring and alerting active
- [ ] All launch checklist items checked

---

## Phase 11: Documentation & Public Launch (Week 15-16)

> **Goal:** Documentation is marketing, marketing is documentation. A great README gets GitHub stars, GitHub stars get users.

### 11.1 README.md
- **Hero section**: Logo, one-line description, badges (build status, license, stars)
- **Screenshots/GIFs**: Dashboard views, Kanban pipeline, application tracker (at least 4 screenshots)
- **Live demo link**: Link to hosted production instance
- **Feature list**: Organized by persona (Candidate / Recruiter / Career Services / Admin)
- **Tech stack**: With version numbers and links
- **Getting started**: Prerequisites, clone, install, env setup, seed data, run (both backend and frontend)
- **Docker quickstart**: `docker-compose up` for one-command local setup
- **API documentation link**
- **Contributing guidelines**: Code style, branch strategy, PR process
- **License**: MIT
- **Roadmap**: Link to this roadmap or a public GitHub Projects board

### 11.2 API Documentation
- OpenAPI/Swagger spec auto-generated or hand-written
- Swagger UI hosted at `/api/docs` (using `swagger-ui-express`)
- Document every endpoint: Method, URL, auth requirements, request body (with examples), query params, response format, error codes
- Postman collection export for external developers

### 11.3 Seed Data Script
- `backend/scripts/seed.js`: Create realistic demo data
  - 3 companies (tech startup, digital agency, enterprise corp)
  - 5 recruiters across companies
  - 20 candidates with profiles, skills, resumes
  - 30 jobs across companies with various statuses
  - 100 applications at various pipeline stages
  - 1 admin user
  - 1 career admin with a cohort of 10 students
- Reset command: `npm run seed:reset` clears and repopulates

### 11.4 Contributing Guide
- `CONTRIBUTING.md`: Code style (ESLint/Prettier config), branch strategy (feature → PR → main), PR template with checklist, issue templates (bug report, feature request), development setup, testing guide

### 11.5 Launch Activities
- **Product Hunt**: Schedule launch with screenshots, demo video, description
- **Hacker News**: "Show HN: Open-Source ATS for Startups and Job Seekers"
- **Reddit**: r/webdev, r/cscareerquestions, r/startups, r/SideProject
- **Dev.to / Hashnode**: "Why I Built an Open-Source Alternative to Greenhouse" blog post
- **LinkedIn / Twitter**: Demo video, personal story
- **Discord/Slack**: Reactiflux, Node.js, startup communities
- **GitHub**: Star request in README, "Good First Issue" labels for community contributions
- **Bootcamp outreach**: Email 50 bootcamps offering free Career Services tier
- Collect initial user feedback via: GitHub Issues, in-app feedback form, landing page contact form

### Deliverables
- [ ] Comprehensive README with screenshots
- [ ] Swagger API documentation at `/api/docs`
- [ ] Seed data script with realistic demo data
- [ ] CONTRIBUTING.md with PR template and issue templates
- [ ] Launch post published on 3+ platforms
- [ ] Feedback collection mechanism live

---

## Phase 12: Post-Launch Iteration (Week 16+, Ongoing)

> **Goal:** Listen to users, fix what's broken, double down on what's working.

### 12.1 First 30 Days Post-Launch
- Monitor Sentry errors daily — fix critical bugs within 24 hours
- Respond to every GitHub issue within 48 hours
- Track: signups per day, activation rate (% who complete profile), retention (% who return in week 2)
- Weekly user survey (Google Forms or Typeform): "What's the #1 thing you wish ApplyTrack did?"
- Prioritize top 3 user-requested features for next sprint

### 12.2 Growth Features (Prioritized Backlog)

**GitHub OAuth (P1)** — quick win, important for developer-focused users

**Resume Parsing (P2)** — parse uploaded PDFs to auto-fill profile fields (skills, experience, education). Use Affinda API or open-source pdf-parse

**Advanced Search & Filters (P2)** — Atlas Search for fuzzy matching, autocomplete on job titles/skills, location radius search with geocoding

**Interview Scheduling v2 (P2)** — Zoom/Teams meeting auto-creation, multiple interviewer support, candidate self-scheduling (choose from proposed slots)

**AI-Powered Features (P3)**:
- Job description generator: Given title + company, generate a quality job description
- Candidate-job matching score: Skill overlap analysis, displayed as "85% match"
- Smart search suggestions: "You might also like..."
- Resume screening hints: Highlight relevant experience for recruiter

**Mobile App (P3)** — Progressive Web App (PWA) enhancements: push notifications, offline mode, home screen install, mobile-optimized apply flow

**Job Board Integrations (P3)** — Cross-post to Indeed/Google Jobs via structured data and API. Import applications from LinkedIn.

**Zapier/Webhook Integration (P3)** — Webhooks for key events (new application, status change). Zapier integration for connecting to 1000+ other tools.

**Multi-Language Support (P3)** — i18n with react-i18next, start with English + Spanish + Hindi

### 12.3 Monetization Implementation
- Stripe integration for subscription billing
- Usage metering: Active jobs, team members, applicants per month
- Free tier enforcement: Soft limit with upgrade prompts
- Pricing page with tier comparison
- Billing management: Upgrade, downgrade, cancel, invoices

### 12.4 Community Building
- GitHub Discussions for feature requests and Q&A
- Discord server for community support and announcements
- Monthly changelog blog posts
- "Good First Issue" labels for new contributors
- Contributor leaderboard in README
- Annual "State of ApplyTrack" report with platform metrics

---

## Complete Checklist

### Backend
- [ ] MongoDB Atlas production cluster with backups
- [ ] All models with indexes (User, Company, Job, Application, ExternalApplication, Notification, Cohort, AuditLog)
- [ ] Auth: register, login, refresh, logout, forgot/reset password, email verification, Google OAuth
- [ ] Rate limiting (general + auth-specific)
- [ ] Company CRUD with logo upload and team management
- [ ] Job CRUD with status lifecycle, slugs, and advanced search
- [ ] Application pipeline with status history, notes, ratings, scorecards
- [ ] External application tracker (CRUD)
- [ ] Candidate profile with multi-resume management
- [ ] Interview scheduling with Google Calendar
- [ ] Email templates and email service via background queue
- [ ] In-app notifications with WebSocket push
- [ ] Follow-up reminder system
- [ ] Candidate analytics aggregation endpoints
- [ ] Recruiter analytics aggregation endpoints
- [ ] Career services: Cohorts, student tracking, placement, reports
- [ ] Admin: user management, job moderation, audit logs
- [ ] Structured logging (Pino)
- [ ] Health check endpoint
- [ ] Integration tests with 80%+ coverage
- [ ] Swagger API documentation

### Frontend
- [ ] React Router with protected routes for 4 roles (candidate, recruiter, career_admin, admin)
- [ ] AuthContext with refresh token rotation (HTTP-only cookie)
- [ ] Landing page with value proposition and conversion CTAs
- [ ] Auth pages (register, login, forgot/reset password, verify email, Google OAuth)
- [ ] Candidate: dashboard, job search with filters, job detail, unified application tracker (ApplyTrack + external), follow-up reminders, contact tracker, profile editor, resume manager, analytics, settings
- [ ] Recruiter: dashboard, company profile, create/edit job, my jobs, Kanban pipeline, candidate detail panel, scorecards, email templates, interview scheduler, analytics, settings
- [ ] Career Services: cohort manager, student activity dashboard, placement tracker, outcome reports
- [ ] Admin: dashboard, user management, job moderation, audit log viewer
- [ ] Common components (navbar, footer, toast, modal, confirm dialog, pagination, skeleton loaders, empty states, file upload, notification bell, status badges)
- [ ] Public SEO pages (job detail, company profile)
- [ ] Responsive design (mobile-first, tested at 375px, 768px, 1024px, 1440px)
- [ ] Loading skeletons and illustrated empty states
- [ ] Accessibility (WCAG 2.1 AA, keyboard nav, screen reader tested)
- [ ] Frontend component tests on critical flows
- [ ] Playwright E2E tests for critical journeys

### DevOps & Production
- [ ] Docker + Docker Compose (dev + prod)
- [ ] GitHub Actions CI/CD pipeline (lint → test → build → deploy)
- [ ] Backend deployed (Render/Railway) with custom domain + SSL
- [ ] Frontend deployed (Vercel) with custom domain + SSL
- [ ] MongoDB Atlas production cluster with daily backups
- [ ] Redis (Upstash) for caching, rate limiting, job queue
- [ ] S3/Cloudinary for file storage
- [ ] Resend/SendGrid for transactional email with domain verification
- [ ] Sentry error tracking (frontend + backend)
- [ ] Uptime monitoring with alerting
- [ ] Product analytics (PostHog or Plausible)
- [ ] Seed data script for demo
- [ ] README with screenshots and setup guide
- [ ] API documentation (Swagger) published
- [ ] Privacy policy and terms of service
- [ ] Cookie consent banner
- [ ] Sitemap and SEO meta tags

---

## Timeline Summary

| Phase | Weeks | Focus |
|-------|-------|-------|
| 1 | 1-2 | Production auth (email verification, password reset, Google OAuth, security hardening) |
| 2 | 3-4 | Companies, enhanced jobs, file uploads, user profiles |
| 3 | 5-6 | External application tracker, candidate analytics, follow-up reminders |
| 4 | 7-8 | Recruiter Kanban pipeline, team collaboration, interview scheduling, analytics |
| 5 | 9-10 | Email service, in-app notifications, real-time WebSocket, background jobs |
| 6 | 10-11 | Admin panel (dashboard, user management, job moderation, audit logs) |
| 7 | 11-12 | Career services mode (cohorts, placement tracking, outcome reports) |
| 8 | 12-13 | Public SEO pages, landing page, legal pages, sitemap |
| 9 | 13-14 | Testing (unit, integration, E2E, load testing) |
| 10 | 14-15 | Docker, CI/CD, production deployment, monitoring |
| 11 | 15-16 | Documentation, seed data, launch activities |
| 12 | 16+ | Post-launch iteration, growth features, monetization |

**Total to Launch: 16 weeks (part-time, solo developer) or 8 weeks (full-time, 2 developers)**

---

## Success Criteria

ApplyTrack is production-ready when:

1. **Real candidates** can register (email or Google), build rich profiles with multi-resume management, search/filter/save jobs, apply with cover letters, track both ApplyTrack and external applications in one unified dashboard, receive follow-up reminders, and analyze their job search performance
2. **Real employers** can set up companies, post rich job listings with custom pipelines, manage applicants via Kanban board with drag-and-drop, evaluate candidates with scorecards and notes, schedule interviews, and make data-driven hiring decisions with analytics
3. **Career services teams** can manage student cohorts, track placement outcomes, flag at-risk students, and generate accreditation-ready reports
4. **Admins** can moderate content, manage users, and audit all platform activity
5. **The platform handles 1,000+ concurrent users** without degradation
6. **API uptime is 99.5%+** with sub-200ms response times (p95)
7. **Zero critical security vulnerabilities** (npm audit clean, penetration tested)
8. **Core flows are tested with 80%+ backend coverage** and E2E tests for 3 critical journeys
9. **The product is deployed, monitored, and actively collecting user feedback**
10. **SEO is working**: Public job pages are indexed by Google and driving organic traffic
