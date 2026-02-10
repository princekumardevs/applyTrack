import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

// Indexes for search optimization
jobSchema.index({ title: 'text', description: 'text' });
jobSchema.index({ recruiter: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ skills: 1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
