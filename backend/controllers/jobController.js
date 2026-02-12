import Job from "../models/Job.model.js";
import Company from "../models/Company.model.js";
import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";

// Create a new job (Recruiter only)
export const createJob = async (req, res, next) => {
  try {
    const {
      title, description, location, skills, company,
      workMode, jobType, experienceLevel,
      salaryMin, salaryMax, salaryCurrency, salaryPeriod,
      niceToHave, benefits, applicationDeadline,
      customQuestions, status, pipelineStages, source,
    } = req.body;

    if (!title || !description || !location) {
      throw ApiError.badRequest('Title, description, and location are required', 'MISSING_FIELDS');
    }

    // Validate company ownership if provided
    if (company) {
      const companyDoc = await Company.findById(company);
      if (!companyDoc) {
        throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
      }
      if (!companyDoc.members.some(m => m.toString() === req.user._id.toString())) {
        throw ApiError.forbidden('You are not a member of this company', 'NOT_COMPANY_MEMBER');
      }
    }

    const job = new Job({
      title, description, location,
      skills: skills || [],
      company: company || undefined,
      recruiter: req.user._id,
      workMode, jobType, experienceLevel,
      salaryMin, salaryMax, salaryCurrency, salaryPeriod,
      niceToHave: niceToHave || [],
      benefits: benefits || [],
      applicationDeadline,
      customQuestions: customQuestions || [],
      status: status || 'active',
      pipelineStages,
      source,
    });

    // Populate company for slug generation
    if (company) {
      await job.populate('company', 'name');
    }
    await job.save();

    // Increment company job count
    if (company) {
      await Company.findByIdAndUpdate(company, { $inc: { jobCount: 1 } });
    }

    logger.info({ jobId: job._id, userId: req.user._id }, 'Job created');

    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Get all jobs (Public/Candidate) with advanced filters
export const getAllJobs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter — only show active jobs publicly
    const filter = { status: 'active' };

    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    if (req.query.location) {
      filter.location = { $regex: req.query.location, $options: 'i' };
    }
    if (req.query.workMode) {
      filter.workMode = req.query.workMode;
    }
    if (req.query.jobType) {
      filter.jobType = req.query.jobType;
    }
    if (req.query.experienceLevel) {
      filter.experienceLevel = req.query.experienceLevel;
    }
    if (req.query.skills) {
      const skillsList = req.query.skills.split(',').map(s => s.trim());
      filter.skills = { $in: skillsList };
    }
    if (req.query.salaryMin) {
      filter.salaryMax = { $gte: Number(req.query.salaryMin) };
    }
    if (req.query.salaryMax) {
      filter.salaryMin = { ...filter.salaryMin, $lte: Number(req.query.salaryMax) };
    }

    // Sort options
    let sort = { createdAt: -1 };
    if (req.query.sort === 'salary') {
      sort = { salaryMax: -1 };
    } else if (req.query.sort === 'oldest') {
      sort = { createdAt: 1 };
    }

    const jobs = await Job.find(filter)
      .populate('recruiter', 'name email')
      .populate('company', 'name slug logo industry')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      jobs,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalJobs: total,
    });
  } catch (error) {
    next(error);
  }
};

// Get recruiter's own jobs (Recruiter only)
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id })
      .populate('company', 'name slug logo')
      .sort({ createdAt: -1 });

    res.json({ success: true, jobs });
  } catch (error) {
    next(error);
  }
};

// Get single job by ID
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('recruiter', 'name email')
      .populate('company', 'name slug logo description industry size headquarters website');

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Get job by slug — public, SEO-friendly
export const getJobBySlug = async (req, res, next) => {
  try {
    const job = await Job.findOne({ slug: req.params.slug })
      .populate('recruiter', 'name email')
      .populate('company', 'name slug logo description industry size headquarters website');

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    // Increment view count (no await — fire and forget)
    Job.updateOne({ _id: job._id }, { $inc: { viewCount: 1 } }).exec();

    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Update a job (Recruiter only, must own the job)
export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to update this job', 'NOT_JOB_OWNER');
    }

    const allowedFields = [
      'title', 'description', 'location', 'skills', 'workMode',
      'jobType', 'experienceLevel', 'salaryMin', 'salaryMax',
      'salaryCurrency', 'salaryPeriod', 'niceToHave', 'benefits',
      'applicationDeadline', 'customQuestions', 'pipelineStages', 'source',
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    await job.save();
    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Change job status (separate endpoint for status transitions)
export const changeJobStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['draft', 'active', 'paused', 'closed', 'archived'];

    if (!validStatuses.includes(status)) {
      throw ApiError.badRequest(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 'INVALID_STATUS');
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to change this job status', 'NOT_JOB_OWNER');
    }

    const prevStatus = job.status;
    job.status = status;
    await job.save();

    logger.info({ jobId: job._id, from: prevStatus, to: status }, 'Job status changed');

    res.json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Duplicate a job as a new draft
export const duplicateJob = async (req, res, next) => {
  try {
    const original = await Job.findById(req.params.id);

    if (!original) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    if (original.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to duplicate this job', 'NOT_JOB_OWNER');
    }

    const duplicate = new Job({
      title: `${original.title} (Copy)`,
      description: original.description,
      location: original.location,
      company: original.company,
      recruiter: req.user._id,
      workMode: original.workMode,
      jobType: original.jobType,
      experienceLevel: original.experienceLevel,
      salaryMin: original.salaryMin,
      salaryMax: original.salaryMax,
      salaryCurrency: original.salaryCurrency,
      salaryPeriod: original.salaryPeriod,
      skills: [...original.skills],
      niceToHave: [...original.niceToHave],
      benefits: [...original.benefits],
      customQuestions: original.customQuestions.map(q => ({ ...q.toObject(), _id: undefined })),
      pipelineStages: [...original.pipelineStages],
      status: 'draft',
    });

    if (original.company) {
      await duplicate.populate('company', 'name');
    }
    await duplicate.save();

    logger.info({ originalId: original._id, duplicateId: duplicate._id }, 'Job duplicated');

    res.status(201).json({ success: true, job: duplicate });
  } catch (error) {
    next(error);
  }
};

// Delete a job (Recruiter only, must own the job)
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to delete this job', 'NOT_JOB_OWNER');
    }

    // Decrement company job count
    if (job.company) {
      await Company.findByIdAndUpdate(job.company, { $inc: { jobCount: -1 } });
    }

    await job.deleteOne();

    logger.info({ jobId: req.params.id }, 'Job deleted');

    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};
