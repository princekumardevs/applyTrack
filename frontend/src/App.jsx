import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import PrivateRoute from './components/common/PrivateRoute';
import PublicRoute from './components/common/PublicRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import CandidateDashboard from './pages/CandidateDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';
import MyApplications from './components/candidate/MyApplications';
import JobList from './components/candidate/JobList';
import CreateJob from './components/recruiter/CreateJob';
import MyJobs from './components/recruiter/MyJobs';
import Applicants from './components/recruiter/Applicants';
import MyCompanies from './components/recruiter/MyCompanies';
import CompanyForm from './components/recruiter/CompanyForm';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<JobList />} />
            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* Candidate Routes */}
            <Route path="/candidate/dashboard" element={
              <PrivateRoute role="candidate"><CandidateDashboard /></PrivateRoute>
            } />
            <Route path="/candidate/applications" element={
              <PrivateRoute role="candidate"><MyApplications /></PrivateRoute>
            } />

            {/* Recruiter Routes */}
            <Route path="/recruiter/dashboard" element={
              <PrivateRoute role="recruiter"><RecruiterDashboard /></PrivateRoute>
            } />
            <Route path="/recruiter/jobs" element={
              <PrivateRoute role="recruiter"><MyJobs /></PrivateRoute>
            } />
            <Route path="/recruiter/create-job" element={
              <PrivateRoute role="recruiter"><CreateJob /></PrivateRoute>
            } />
            <Route path="/recruiter/applicants/:jobId" element={
              <PrivateRoute role="recruiter"><Applicants /></PrivateRoute>
            } />
            <Route path="/recruiter/companies" element={
              <PrivateRoute role="recruiter"><MyCompanies /></PrivateRoute>
            } />
            <Route path="/recruiter/create-company" element={
              <PrivateRoute role="recruiter"><CompanyForm /></PrivateRoute>
            } />
            <Route path="/recruiter/edit-company/:id" element={
              <PrivateRoute role="recruiter"><CompanyForm /></PrivateRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;
