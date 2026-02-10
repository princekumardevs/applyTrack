import Job from "../models/Job.model.js";
import ApiError from "../utils/ApiError.js";

// Create a new job (Recruiter only)
export const createJob = async (req, res, next) => {
  try {
    const { title, description, location, skills } = req.body;

    if (!title || !description || !location) {
      throw ApiError.badRequest('Title, description, and location are required', 'MISSING_FIELDS');
    }

    const job = await Job.create({
      title,
      description,
      location,
      skills: skills || [],
      recruiter: req.user._id
    });

    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// Get all jobs (Public/Candidate)
export const getAllJobs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    if (req.query.location) {
      filter.location = { $regex: req.query.location, $options: 'i' };
    }

    const jobs = await Job.find(filter)
      .populate('recruiter', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      jobs,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalJobs: total
    });
  } catch (error) {
    next(error);
  }
};

// Get recruiter's own jobs (Recruiter only)
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id })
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
      .populate('recruiter', 'name email');

    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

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

    // Verify recruiter owns the job
    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to update this job', 'NOT_JOB_OWNER');
    }

    const { title, description, location, skills } = req.body;
    if (title) job.title = title;
    if (description) job.description = description;
    if (location) job.location = location;
    if (skills) job.skills = skills;

    const updatedJob = await job.save();
    res.json({ success: true, job: updatedJob });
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

    // Verify recruiter owns the job
    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to delete this job', 'NOT_JOB_OWNER');
    }

    await job.deleteOne();
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};
