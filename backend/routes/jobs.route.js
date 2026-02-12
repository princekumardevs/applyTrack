import express from "express";
import auth from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";
import {
  createJob,
  getAllJobs,
  getMyJobs,
  getJobById,
  getJobBySlug,
  updateJob,
  changeJobStatus,
  duplicateJob,
  deleteJob,
} from "../controllers/jobController.js";

const router = express.Router();

// POST /api/jobs (recruiter only)
router.post('/', auth, roleCheck('recruiter'), createJob);

// GET /api/jobs (all users — public, active jobs only)
router.get('/', getAllJobs);

// GET /api/jobs/my (recruiter only — all statuses)
router.get('/my', auth, roleCheck('recruiter'), getMyJobs);

// GET /api/jobs/slug/:slug (public — SEO-friendly)
router.get('/slug/:slug', getJobBySlug);

// POST /api/jobs/:id/duplicate (recruiter only)
router.post('/:id/duplicate', auth, roleCheck('recruiter'), duplicateJob);

// PATCH /api/jobs/:id/status (recruiter only)
router.patch('/:id/status', auth, roleCheck('recruiter'), changeJobStatus);

// GET /api/jobs/:id (all users)
router.get('/:id', getJobById);

// PUT /api/jobs/:id (recruiter only)
router.put('/:id', auth, roleCheck('recruiter'), updateJob);

// DELETE /api/jobs/:id (recruiter only)
router.delete('/:id', auth, roleCheck('recruiter'), deleteJob);

export default router;
