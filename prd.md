# ApplyTrack – Software Requirements Specification (SRS) / Product Requirements Document (PRD)

## 1. Introduction

### 1.1 Purpose
ApplyTrack is a full-stack web application designed to help **job candidates track job applications** and **recruiters manage job postings and applicants**.  
This document defines the functional and non-functional requirements, system design, and development plan for building ApplyTrack.

### 1.2 Scope
The system provides:
- User authentication with roles (Candidate, Recruiter)
- Job posting and job browsing
- Job application tracking
- Recruiter-side application management
- RESTful backend APIs with secure access control

This project is intended as a **learning-focused, resume-ready full-stack project**, not an enterprise production system.

### 1.3 Intended Audience
- Developers building the system
- Interviewers reviewing the project
- Contributors (future)

---

## 2. Overall Description

### 2.1 Problem Statement
Candidates apply to many jobs but lose track of:
- where they applied
- application status
- recruiter responses

Recruiters struggle with:
- managing multiple applicants
- tracking application progress

### 2.2 Solution Overview
ApplyTrack provides:
- A centralized dashboard for candidates to track applications
- A recruiter portal to post jobs and manage applicants
- Secure role-based access control

---

## 3. User Roles

### 3.1 Candidate
- Register and log in
- Browse jobs
- Apply for jobs
- Track application status

### 3.2 Recruiter
- Register and log in
- Post jobs
- View applicants for posted jobs
- Update application status

---

## 4. Functional Requirements

### 4.1 Authentication & Authorization

#### FR-1: User Registration
- Users can register as either `Candidate` or `Recruiter`
- Required fields:
  - Name
  - Email
  - Password
  - Role

#### FR-2: User Login
- Users can log in using email and password
- System issues a JWT upon successful authentication

#### FR-3: Role-Based Access Control (RBAC)
- Candidates cannot access recruiter-only endpoints
- Recruiters cannot apply for jobs

---

### 4.2 Candidate Features

#### FR-4: Browse Jobs
- Candidates can view all active job listings

#### FR-5: Apply for Job
- Candidate can apply to a job only once
- Application is stored with status `Applied`

#### FR-6: Track Applications
- Candidate can view:
  - Job title
  - Company
  - Status
  - Applied date

---

### 4.3 Recruiter Features

#### FR-7: Create Job Posting
- Recruiter can create job postings with:
  - Job title
  - Description
  - Location
  - Required skills

#### FR-8: View Own Job Listings
- Recruiter can see jobs they have posted

#### FR-9: View Applicants
- Recruiter can view candidates who applied for a job

#### FR-10: Update Application Status
- Recruiter can update status:
  - Applied
  - Shortlisted
  - Interview Scheduled
  - Rejected
  - Hired

---

## 5. System Architecture

### 5.1 High-Level Architecture
- Frontend: React.js
- Backend: Node.js + Express.js
- Database: PostgreSQL
- Authentication: JWT
- API Style: REST

---

## 6. Database Design

### 6.1 Users Table

| Column | Type | Description |
|------|------|------------|
| id | UUID | Primary Key |
| name | TEXT | User name |
| email | TEXT | Unique email |
| password_hash | TEXT | Hashed password |
| role | ENUM | candidate / recruiter |
| created_at | TIMESTAMP | Account creation |

---

### 6.2 Jobs Table

| Column | Type | Description |
|------|------|------------|
| id | UUID | Primary Key |
| recruiter_id | UUID | FK → users(id) |
| title | TEXT | Job title |
| description | TEXT | Job details |
| location | TEXT | Job location |
| skills | TEXT | Required skills |
| created_at | TIMESTAMP | Posted date |

---

### 6.3 Applications Table

| Column | Type | Description |
|------|------|------------|
| id | UUID | Primary Key |
| job_id | UUID | FK → jobs(id) |
| candidate_id | UUID | FK → users(id) |
| status | TEXT | Application status |
| applied_at | TIMESTAMP | Applied date |

---

## 7. API Specifications

### 7.1 Authentication APIs

#### POST /auth/register
- Registers a new user

#### POST /auth/login
- Authenticates user
- Returns JWT

---

### 7.2 Candidate APIs

#### GET /jobs
- Fetch all job listings

#### POST /applications/:jobId
- Apply to a job

#### GET /applications/me
- View candidate’s applications

---

### 7.3 Recruiter APIs

#### POST /jobs
- Create job posting

#### GET /jobs/my
- View recruiter’s job postings

#### GET /applications/job/:jobId
- View applicants for a job

#### PATCH /applications/:id/status
- Update application status

---

## 8. Middleware Design

### 8.1 Auth Middleware
- Verifies JWT
- Attaches user info to request

### 8.2 Role Middleware
- Checks user role
- Grants or denies access

---

## 9. Non-Functional Requirements

### 9.1 Security
- Passwords hashed using bcrypt
- JWT stored securely
- SQL injection prevention using parameterized queries

### 9.2 Performance
- Simple pagination for job listings
- Indexed foreign keys

### 9.3 Scalability
- Modular backend structure
- Stateless APIs

---

## 10. Error Handling

- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Server Error

---

## 11. Development Plan

### Phase 1: Backend Core
- Auth
- DB schema
- Core APIs

### Phase 2: Frontend
- Basic UI
- Dashboards

### Phase 3: Testing & Cleanup
- API testing
- Edge cases
- README

---

## 12. Out of Scope (For Now)
- Email notifications
- Resume uploads
- Admin panel
- Payments

---

## 13. Future Enhancements
- Email alerts
- Resume uploads
- Analytics dashboard
- Deployment on cloud

---

## 14. Conclusion
ApplyTrack is a well-scoped, interview-ready full-stack project that demonstrates:
- Backend engineering
- API design
- Authentication
- Database modeling
- Role-based access control
