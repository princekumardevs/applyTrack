# ApplyTrack - MERN Stack Development Roadmap

## 📋 Project Overview
**Stack**: MongoDB, Express.js, React.js, Node.js  
**Timeline**: 4-6 weeks (part-time) or 2-3 weeks (full-time)  
**Difficulty**: Intermediate

---

## 🎯 Phase 1: Project Setup & Foundation (Days 1-2)

### Step 1.1: Initialize Project Structure
```bash
# Create project directory
mkdir applytrack
cd applytrack

# Create backend and frontend folders
mkdir backend frontend
```

### Step 1.2: Backend Setup
```bash
cd backend
npm init -y

# Install dependencies
npm install express mongoose dotenv bcryptjs jsonwebtoken cors
npm install --save-dev nodemon

# Install validation
npm install express-validator
```

**Backend Folder Structure:**
```
backend/
├── config/
│   └── db.js
├── models/
│   ├── User.js
│   ├── Job.js
│   └── Application.js
├── routes/
│   ├── auth.js
│   ├── jobs.js
│   └── applications.js
├── middleware/
│   ├── auth.js
│   └── roleCheck.js
├── controllers/
│   ├── authController.js
│   ├── jobController.js
│   └── applicationController.js
├── .env
├── .gitignore
├── server.js
└── package.json
```

### Step 1.3: Frontend Setup
```bash
cd ../frontend
npx create-react-app .

# Install dependencies
npm install react-router-dom axios
npm install @headlessui/react @heroicons/react  # For UI components (optional)
npm install tailwindcss -D  # For styling (optional)
```

**Frontend Folder Structure:**
```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   ├── PrivateRoute.jsx
│   │   │   └── Loader.jsx
│   │   ├── candidate/
│   │   │   ├── JobList.jsx
│   │   │   ├── JobCard.jsx
│   │   │   └── MyApplications.jsx
│   │   └── recruiter/
│   │       ├── CreateJob.jsx
│   │       ├── MyJobs.jsx
│   │       └── Applicants.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── CandidateDashboard.jsx
│   │   └── RecruiterDashboard.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── utils/
│   │   ├── api.js
│   │   └── auth.js
│   ├── App.js
│   └── index.js
└── package.json
```

### Step 1.4: Environment Configuration
**backend/.env:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/applytrack
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
```

**frontend/.env:**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 1.5: Git Initialization
```bash
git init
# Create .gitignore for both backend and frontend
```

---

## 🗄️ Phase 2: Database & Models (Days 3-4)

### Step 2.1: MongoDB Setup
- Install MongoDB locally OR use MongoDB Atlas (cloud)
- Create database connection in `config/db.js`

**config/db.js:**
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### Step 2.2: Create User Model
**models/User.js:**
- Fields: name, email, password, role (enum: 'candidate', 'recruiter')
- Add password hashing middleware (pre-save hook)
- Add method to compare passwords
- Add method to generate JWT

### Step 2.3: Create Job Model
**models/Job.js:**
- Fields: title, description, location, skills, recruiter (ref to User)
- Add timestamps
- Add indexes for search optimization

### Step 2.4: Create Application Model
**models/Application.js:**
- Fields: job (ref), candidate (ref), status (enum)
- Add compound unique index (job + candidate)
- Add timestamps

**Key Points:**
- Use Mongoose schema validation
- Add virtual fields if needed
- Create indexes for frequently queried fields

---

## 🔐 Phase 3: Authentication System (Days 5-7)

### Step 3.1: Auth Middleware
**middleware/auth.js:**
- Verify JWT token from headers
- Decode and attach user to request object
- Handle token expiration errors

### Step 3.2: Role Check Middleware
**middleware/roleCheck.js:**
- Check if user has required role
- Return 403 if unauthorized

### Step 3.3: Auth Controller
**controllers/authController.js:**

**Register Function:**
1. Validate input (email format, password length)
2. Check if user exists
3. Hash password with bcrypt
4. Create user in database
5. Generate JWT token
6. Return user data (without password) and token

**Login Function:**
1. Validate input
2. Find user by email
3. Compare passwords
4. Generate JWT token
5. Return user data and token

### Step 3.4: Auth Routes
**routes/auth.js:**
```
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me (protected - get current user)
```

### Step 3.5: Test Authentication
- Use Postman/Thunder Client to test:
  - Register candidate
  - Register recruiter
  - Login with valid credentials
  - Login with invalid credentials
  - Access protected route with token

---

## 💼 Phase 4: Job Management (Days 8-10)

### Step 4.1: Job Controller
**controllers/jobController.js:**

**Functions to implement:**
1. `createJob` - Recruiter only, create new job posting
2. `getAllJobs` - Public/Candidate, list all active jobs
3. `getMyJobs` - Recruiter only, get own job postings
4. `getJobById` - Get single job details
5. `updateJob` - Recruiter only, update own job
6. `deleteJob` - Recruiter only, delete own job (optional)

**Key Logic:**
- Verify recruiter owns the job before update/delete
- Add pagination for job listings
- Add search/filter capabilities (optional)

### Step 4.2: Job Routes
**routes/jobs.js:**
```
POST /api/jobs (recruiter only)
GET /api/jobs (all users)
GET /api/jobs/my (recruiter only)
GET /api/jobs/:id (all users)
PUT /api/jobs/:id (recruiter only)
DELETE /api/jobs/:id (recruiter only)
```

### Step 4.3: Validation
- Add input validation for job creation
- Required fields check
- Sanitize inputs

### Step 4.4: Test Job APIs
- Create jobs as recruiter
- Fetch all jobs
- Test authorization (candidate shouldn't create jobs)

---

## 📝 Phase 5: Application Management (Days 11-13)

### Step 5.1: Application Controller
**controllers/applicationController.js:**

**Functions to implement:**
1. `applyToJob` - Candidate applies to job
   - Check if already applied
   - Verify job exists
   - Create application with status "Applied"

2. `getMyApplications` - Candidate views their applications
   - Populate job details
   - Show status for each

3. `getApplicationsForJob` - Recruiter views applicants
   - Verify recruiter owns the job
   - Populate candidate details

4. `updateApplicationStatus` - Recruiter updates status
   - Verify recruiter owns the job
   - Update status (Shortlisted, Interview, Rejected, Hired)

5. `withdrawApplication` - Candidate withdraws (optional)

### Step 5.2: Application Routes
**routes/applications.js:**
```
POST /api/applications/:jobId (candidate only)
GET /api/applications/me (candidate only)
GET /api/applications/job/:jobId (recruiter only)
PATCH /api/applications/:id/status (recruiter only)
DELETE /api/applications/:id (candidate only - optional)
```

### Step 5.3: Business Logic
- Prevent duplicate applications
- Only allow status updates by job owner
- Cascade delete applications when job is deleted (optional)

### Step 5.4: Test Application APIs
- Apply to jobs as candidate
- View applications
- Update status as recruiter
- Test edge cases (duplicate applications, unauthorized access)

---

## 🎨 Phase 6: Frontend Foundation (Days 14-16)

### Step 6.1: Auth Context Setup
**context/AuthContext.jsx:**
- Create context for global auth state
- Store: user, token, isAuthenticated, loading
- Actions: login, register, logout, loadUser
- Persist token in localStorage
- Auto-load user on app start

### Step 6.2: API Utility Setup
**utils/api.js:**
- Create axios instance with base URL
- Add request interceptor to attach JWT token
- Add response interceptor for error handling
- Handle 401 (redirect to login)

### Step 6.3: Routing Setup
**App.js:**
- Set up React Router
- Create public routes (Login, Register)
- Create protected routes (Dashboards)
- Role-based route protection

**Routes Structure:**
```
/ → Landing/Home
/login → Login Page
/register → Register Page
/candidate/dashboard → Candidate Dashboard (protected)
/candidate/applications → My Applications (protected)
/recruiter/dashboard → Recruiter Dashboard (protected)
/recruiter/jobs → My Jobs (protected)
/recruiter/applicants/:jobId → View Applicants (protected)
```

### Step 6.4: Create Common Components
1. **Navbar.jsx** - Navigation with conditional links based on role
2. **PrivateRoute.jsx** - Route wrapper for authentication
3. **Loader.jsx** - Loading spinner component

---

## 🔑 Phase 7: Auth UI (Days 17-18)

### Step 7.1: Registration Page
**pages/Register.jsx:**
- Form fields: name, email, password, role (radio buttons)
- Client-side validation
- Call register API
- Show success/error messages
- Redirect to dashboard on success

### Step 7.2: Login Page
**pages/Login.jsx:**
- Form fields: email, password
- Client-side validation
- Call login API
- Store token in localStorage
- Redirect based on user role

### Step 7.3: Logout Functionality
- Clear token from localStorage
- Clear auth context
- Redirect to login

### Step 7.4: Protected Route Logic
- Check if user is authenticated
- Check if user has correct role
- Redirect to login if not authenticated

---

## 👔 Phase 8: Candidate Features (Days 19-21)

### Step 8.1: Job List Component
**components/candidate/JobList.jsx:**
- Fetch all jobs on mount
- Display jobs in cards/table
- Search/filter functionality (optional)
- Pagination (optional)

### Step 8.2: Job Card Component
**components/candidate/JobCard.jsx:**
- Display: title, company (recruiter name), location, skills
- "Apply" button
- Handle apply action
- Disable if already applied

### Step 8.3: My Applications Component
**components/candidate/MyApplications.jsx:**
- Fetch candidate's applications
- Display in table format
- Columns: Job Title, Company, Status, Applied Date
- Color-code status badges
- Search/filter by status

### Step 8.4: Candidate Dashboard
**pages/CandidateDashboard.jsx:**
- Overview stats (Total Applications, Pending, Shortlisted, etc.)
- Recent applications
- Quick apply section

---

## 🏢 Phase 9: Recruiter Features (Days 22-24)

### Step 9.1: Create Job Form
**components/recruiter/CreateJob.jsx:**
- Form fields: title, description, location, skills
- Validation
- Submit to create job API
- Success message and redirect

### Step 9.2: My Jobs Component
**components/recruiter/MyJobs.jsx:**
- Fetch recruiter's job postings
- Display in table/card format
- Edit button (optional)
- Delete button (optional)
- "View Applicants" button → navigate to applicants page

### Step 9.3: Applicants Component
**components/recruiter/Applicants.jsx:**
- Fetch applicants for selected job
- Display candidate details
- Status dropdown for each applicant
- Update status functionality
- Filter by status

### Step 9.4: Recruiter Dashboard
**pages/RecruiterDashboard.jsx:**
- Stats: Total Jobs Posted, Total Applicants, By Status
- Recent applications
- Quick post job button

---

## 🎨 Phase 10: UI/UX Polish (Days 25-26)

### Step 10.1: Styling
- Choose styling approach:
  - Tailwind CSS (recommended)
  - Material-UI
  - Styled Components
  - Plain CSS

### Step 10.2: Responsive Design
- Mobile-first approach
- Test on different screen sizes
- Hamburger menu for mobile

### Step 10.3: User Feedback
- Loading states (spinners)
- Success messages (toasts/alerts)
- Error messages (form validation, API errors)
- Empty states (no jobs, no applications)

### Step 10.4: Accessibility
- Proper HTML semantics
- ARIA labels
- Keyboard navigation
- Focus states

---

## 🧪 Phase 11: Testing & Bug Fixes (Days 27-28)

### Step 11.1: Backend Testing
- Test all API endpoints with Postman
- Edge cases:
  - Duplicate applications
  - Unauthorized access attempts
  - Invalid data inputs
  - Non-existent resources

### Step 11.2: Frontend Testing
- Manual testing of all user flows
- Test as both candidate and recruiter
- Cross-browser testing
- Mobile testing

### Step 11.3: Integration Testing
- End-to-end user journeys:
  - Register → Login → Browse Jobs → Apply
  - Register → Login → Create Job → View Applicants → Update Status

### Step 11.4: Bug Fixes
- Fix identified issues
- Handle edge cases
- Improve error messages

---

## 📚 Phase 12: Documentation & Deployment (Days 29-30)

### Step 12.1: Code Cleanup
- Remove console.logs
- Remove unused imports
- Format code consistently
- Add comments for complex logic

### Step 12.2: Documentation
**Create comprehensive README.md:**
- Project description
- Features list
- Tech stack
- Installation instructions
- API endpoints documentation
- Screenshots
- Environment variables guide
- Future enhancements

### Step 12.3: Deployment Preparation

**Backend:**
- Set up production environment variables
- Add CORS configuration for frontend domain
- Add rate limiting (optional)
- Set up error logging

**Frontend:**
- Update API URL for production
- Build production bundle
- Optimize images

### Step 12.4: Deploy

**Backend Options:**
- Render (free tier)
- Railway
- Heroku
- AWS EC2/Elastic Beanstalk

**Frontend Options:**
- Vercel (recommended)
- Netlify
- GitHub Pages

**Database:**
- MongoDB Atlas (cloud MongoDB)

### Step 12.5: Post-Deployment
- Test production deployment
- Monitor for errors
- Set up environment variables on hosting platform

---

## 📋 Complete Checklist

### Backend ✓
- [ ] Project setup
- [ ] MongoDB connection
- [ ] User model with password hashing
- [ ] Job model
- [ ] Application model
- [ ] Auth middleware
- [ ] Role-based access control
- [ ] Register endpoint
- [ ] Login endpoint
- [ ] Create job endpoint
- [ ] Get all jobs endpoint
- [ ] Get recruiter jobs endpoint
- [ ] Apply to job endpoint
- [ ] Get candidate applications endpoint
- [ ] Get job applicants endpoint
- [ ] Update application status endpoint
- [ ] Input validation
- [ ] Error handling
- [ ] API testing

### Frontend ✓
- [ ] Project setup
- [ ] React Router setup
- [ ] Auth context
- [ ] API utility with axios
- [ ] Registration page
- [ ] Login page
- [ ] Private route component
- [ ] Navbar component
- [ ] Job list component
- [ ] Job card component
- [ ] My applications component
- [ ] Create job form
- [ ] My jobs component
- [ ] Applicants component
- [ ] Candidate dashboard
- [ ] Recruiter dashboard
- [ ] Responsive design
- [ ] Loading states
- [ ] Error handling
- [ ] Form validation

### Polish & Deploy ✓
- [ ] Code cleanup
- [ ] README documentation
- [ ] API documentation
- [ ] Screenshots
- [ ] Backend deployment
- [ ] Frontend deployment
- [ ] Database deployment
- [ ] Production testing

---

## 🚀 Pro Tips for Success

### Development Best Practices
1. **Commit Often**: Commit after completing each feature
2. **Branch Strategy**: Use feature branches (optional for solo project)
3. **Test As You Go**: Don't wait until the end to test
4. **Use Postman Collections**: Save and organize API tests
5. **Console.log Debugging**: Use it liberally during development

### Code Quality
1. **Consistent Naming**: camelCase for variables, PascalCase for components
2. **DRY Principle**: Don't Repeat Yourself - create reusable components
3. **Error Handling**: Always handle errors gracefully
4. **Validation**: Validate on both frontend and backend
5. **Comments**: Comment complex logic

### Time Management
- Don't get stuck on styling early - focus on functionality first
- Use component libraries to speed up UI development
- Set daily goals and track progress
- Take breaks to avoid burnout

### Interview Prep
- Understand every line of code you write
- Be able to explain your architectural decisions
- Know the trade-offs you made
- Have a list of "what I would do differently" ready
- Practice explaining the project in 2-3 minutes

---

## 🎯 Learning Resources

### Backend
- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT.io](https://jwt.io/)
- [REST API Best Practices](https://restfulapi.net/)

### Frontend
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Axios Documentation](https://axios-http.com/)

### Full Stack
- [MERN Stack Tutorial (YouTube)](https://www.youtube.com/results?search_query=mern+stack+tutorial)
- [Full Stack Open](https://fullstackopen.com/)

---

## 🔮 Future Enhancements (After Core is Complete)

### Phase 13+: Advanced Features
1. **Email Notifications**
   - Send email on application status change
   - Use nodemailer or SendGrid

2. **Resume Upload**
   - File upload with Multer
   - Store in cloud (AWS S3, Cloudinary)

3. **Advanced Search**
   - Full-text search
   - Filters (location, skills, salary range)

4. **Analytics Dashboard**
   - Charts with Chart.js or Recharts
   - Application statistics

5. **Real-time Notifications**
   - Socket.io integration
   - Live updates

6. **Profile Management**
   - Edit user profile
   - Profile pictures
   - Resume/portfolio links

7. **Admin Panel**
   - Manage users
   - Moderate job postings

8. **Interview Scheduler**
   - Calendar integration
   - Meeting links

---

## 📊 Timeline Summary

| Phase | Days | Focus |
|-------|------|-------|
| 1 | 1-2 | Project Setup |
| 2 | 3-4 | Database & Models |
| 3 | 5-7 | Authentication |
| 4 | 8-10 | Job Management |
| 5 | 11-13 | Application Management |
| 6 | 14-16 | Frontend Foundation |
| 7 | 17-18 | Auth UI |
| 8 | 19-21 | Candidate Features |
| 9 | 22-24 | Recruiter Features |
| 10 | 25-26 | UI/UX Polish |
| 11 | 27-28 | Testing & Bugs |
| 12 | 29-30 | Documentation & Deploy |

**Total: 30 days (part-time) or 15 days (full-time)**

---

## ✅ Success Criteria

Your ApplyTrack project is complete when:
- ✅ Candidates can register, login, browse jobs, and apply
- ✅ Recruiters can register, login, post jobs, and manage applicants
- ✅ Authentication works with JWT
- ✅ Role-based access control prevents unauthorized actions
- ✅ Application status updates reflect immediately
- ✅ UI is responsive and user-friendly
- ✅ All APIs are tested and working
- ✅ Project is deployed and accessible online
- ✅ README is comprehensive
- ✅ You can explain every part of the codebase

---

## 🎓 What You'll Learn

By completing this project, you'll gain hands-on experience with:
- RESTful API design
- MongoDB schema design and relationships
- Authentication & authorization (JWT)
- Role-based access control (RBAC)
- Express.js middleware
- React hooks and context API
- State management
- Protected routes
- Form handling and validation
- Error handling
- Deployment process
- Full-stack architecture

---

**Good luck with your project! 🚀**

Remember: The goal is to learn, not to build the perfect app. Start simple, get it working, then improve. You've got this!
