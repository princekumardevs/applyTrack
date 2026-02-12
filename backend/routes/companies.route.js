import express from "express";
import {
  createCompany, getCompany, getMyCompanies,
  updateCompany, deleteCompany,
  listMembers, addMember, removeMember,
} from "../controllers/companyController.js";
import auth from "../middleware/auth.js";
import roleCheck from "../middleware/roleCheck.js";

const router = express.Router();

// POST /api/companies — create company (recruiter only)
router.post('/', auth, roleCheck('recruiter'), createCompany);

// GET /api/companies/mine — get my companies (recruiter only)
router.get('/mine', auth, roleCheck('recruiter'), getMyCompanies);

// GET /api/companies/:slug — get company by slug (public)
router.get('/:slug', getCompany);

// PUT /api/companies/:id — update company (members only, auth checked in controller)
router.put('/:id', auth, roleCheck('recruiter'), updateCompany);

// DELETE /api/companies/:id — delete company (owner only)
router.delete('/:id', auth, roleCheck('recruiter'), deleteCompany);

// GET /api/companies/:id/members — list members
router.get('/:id/members', auth, roleCheck('recruiter'), listMembers);

// POST /api/companies/:id/members — add member (owner only)
router.post('/:id/members', auth, roleCheck('recruiter'), addMember);

// DELETE /api/companies/:id/members/:userId — remove member (owner only)
router.delete('/:id/members/:userId', auth, roleCheck('recruiter'), removeMember);

export default router;
