import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: true,
  },
  // Company association
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Location & work mode
  location: {
    type: String,
    required: true,
    trim: true,
  },
  workMode: {
    type: String,
    enum: ['onsite', 'remote', 'hybrid'],
    default: 'onsite',
  },
  // Job classification
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
    default: 'full-time',
  },
  experienceLevel: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'lead', 'executive'],
    default: 'mid',
  },
  // Compensation
  salaryMin: Number,
  salaryMax: Number,
  salaryCurrency: {
    type: String,
    default: 'USD',
    uppercase: true,
  },
  salaryPeriod: {
    type: String,
    enum: ['hourly', 'monthly', 'yearly'],
    default: 'yearly',
  },
  // Skills
  skills: [{
    type: String,
    trim: true,
  }],
  niceToHave: [{
    type: String,
    trim: true,
  }],
  // Benefits & extras
  benefits: [{
    type: String,
    trim: true,
  }],
  // Application
  applicationDeadline: Date,
  customQuestions: [{
    question: { type: String, required: true },
    required: { type: Boolean, default: false },
  }],
  // Status lifecycle
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'closed', 'archived'],
    default: 'draft',
  },
  // Hiring pipeline
  pipelineStages: {
    type: [String],
    default: ['Applied', 'Shortlisted', 'Interview', 'Offer', 'Hired', 'Rejected'],
  },
  // Analytics
  viewCount: {
    type: Number,
    default: 0,
  },
  source: String,
}, { timestamps: true });

/**
 * Auto-generate slug from title + company name before saving.
 */
jobSchema.pre('save', async function() {
  if (!this.isModified('title') && !this.isNew) return;

  let base = this.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  // Append company name if populated
  if (this.populated('company') && this.company?.name) {
    const companySlug = this.company.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    base = `${base}-at-${companySlug}`;
  }

  let candidate = base;
  let counter = 0;
  while (true) {
    const existing = await mongoose.model('Job').findOne({ slug: candidate, _id: { $ne: this._id } });
    if (!existing) break;
    counter++;
    candidate = `${base}-${counter}`;
  }

  this.slug = candidate;
});

// Indexes
jobSchema.index({ title: 'text', description: 'text' });
jobSchema.index({ recruiter: 1 });
jobSchema.index({ company: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ status: 1 });
jobSchema.index({ slug: 1 });
jobSchema.index({ workMode: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ experienceLevel: 1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
