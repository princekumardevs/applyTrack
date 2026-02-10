import express from "express";
import auth from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";
import {
  createJob,
  getAllJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob
} from "../controllers/jobController.js";

const router = express.Router();

// POST /api/jobs (recruiter only)
router.post('/', auth, roleCheck('recruiter'), createJob);

// GET /api/jobs (all users)
router.get('/', getAllJobs);

// GET /api/jobs/my (recruiter only)
router.get('/my', auth, roleCheck('recruiter'), getMyJobs);

// GET /api/jobs/:id (all users)
router.get('/:id', getJobById);

// PUT /api/jobs/:id (recruiter only)
router.put('/:id', auth, roleCheck('recruiter'), updateJob);

// DELETE /api/jobs/:id (recruiter only)
router.delete('/:id', auth, roleCheck('recruiter'), deleteJob);

export default router;
