import Application from "../models/Application.model.js";
import Job from "../models/Job.model.js";
import ApiError from "../utils/ApiError.js";

// Apply to a job (Candidate only)
export const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      candidate: req.user._id
    });
    if (existingApplication) {
      throw ApiError.conflict('You have already applied to this job', 'DUPLICATE_APPLICATION');
    }

    // Create application
    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      status: 'Applied'
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

// Get candidate's own applications (Candidate only)
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'recruiter', select: 'name email' }
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// Get all applications for a specific job (Recruiter only)
export const getApplicationsForJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Verify recruiter owns the job
    const job = await Job.findById(jobId);
    if (!job) {
      throw ApiError.notFound('Job not found', 'JOB_NOT_FOUND');
    }
    if (job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to view applicants for this job', 'NOT_JOB_OWNER');
    }

    const applications = await Application.find({ job: jobId })
      .populate('candidate', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

// Update application status (Recruiter only)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Rejected', 'Hired'];
    if (!validStatuses.includes(status)) {
      throw ApiError.badRequest(`Status must be one of: ${validStatuses.join(', ')}`, 'INVALID_STATUS');
    }

    const application = await Application.findById(id).populate('job');
    if (!application) {
      throw ApiError.notFound('Application not found', 'APPLICATION_NOT_FOUND');
    }

    // Verify recruiter owns the job
    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to update this application', 'NOT_JOB_OWNER');
    }

    application.status = status;
    await application.save();

    res.json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

// Withdraw application (Candidate only)
export const withdrawApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    const application = await Application.findById(id);
    if (!application) {
      throw ApiError.notFound('Application not found', 'APPLICATION_NOT_FOUND');
    }

    // Verify candidate owns the application
    if (application.candidate.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Not authorized to withdraw this application', 'NOT_APPLICATION_OWNER');
    }

    await application.deleteOne();
    res.json({ success: true, message: 'Application withdrawn successfully' });
  } catch (error) {
    next(error);
  }
};
