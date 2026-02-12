import mongoose from "mongoose";

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  logo: String,
  website: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  industry: {
    type: String,
    enum: [
      'Technology', 'Healthcare', 'Finance', 'Education', 'Retail',
      'Manufacturing', 'Media', 'Consulting', 'Government', 'Non-Profit',
      'Real Estate', 'Transportation', 'Energy', 'Telecommunications',
      'Hospitality', 'Legal', 'Agriculture', 'Other',
    ],
  },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5000+'],
  },
  founded: Number,
  headquarters: {
    type: String,
    trim: true,
  },
  locations: [{
    type: String,
    trim: true,
  }],
  culture: {
    type: String,
    default: '',
  },
  benefits: [{
    type: String,
    trim: true,
  }],
  techStack: [{
    type: String,
    trim: true,
  }],
  socialLinks: {
    linkedin: String,
    twitter: String,
    github: String,
  },
  // Ownership and membership
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  isVerified: {
    type: Boolean,
    default: false,
  },
  jobCount: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

/**
 * Auto-generate slug from name before saving.
 */
companySchema.pre('save', function() {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
});

/**
 * Ensure uniqueness of slug — append random suffix on conflict.
 */
companySchema.pre('save', async function() {
  if (!this.isModified('slug')) return;

  const baseSlug = this.slug;
  let candidate = baseSlug;
  let counter = 0;

  while (true) {
    const existing = await mongoose.model('Company').findOne({ slug: candidate, _id: { $ne: this._id } });
    if (!existing) break;
    counter++;
    candidate = `${baseSlug}-${counter}`;
  }

  this.slug = candidate;
});

// Indexes
companySchema.index({ name: 'text' });
companySchema.index({ owner: 1 });
companySchema.index({ members: 1 });
companySchema.index({ industry: 1 });

const Company = mongoose.model('Company', companySchema);
export default Company;
