import express from "express";
import auth from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";
import {
  applyToJob,
  getMyApplications,
  getApplicationsForJob,
  updateApplicationStatus,
  withdrawApplication
} from "../controllers/applicationController.js";

const router = express.Router();

// POST /api/applications/:jobId (candidate only)
router.post('/:jobId', auth, roleCheck('candidate'), applyToJob);

// GET /api/applications/me (candidate only)
router.get('/me', auth, roleCheck('candidate'), getMyApplications);

// GET /api/applications/job/:jobId (recruiter only)
router.get('/job/:jobId', auth, roleCheck('recruiter'), getApplicationsForJob);

// PATCH /api/applications/:id/status (recruiter only)
router.patch('/:id/status', auth, roleCheck('recruiter'), updateApplicationStatus);

// DELETE /api/applications/:id (candidate only)
router.delete('/:id', auth, roleCheck('candidate'), withdrawApplication);

export default router;
