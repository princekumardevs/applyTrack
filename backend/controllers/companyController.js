import Company from "../models/Company.model.js";
import ApiError from "../utils/ApiError.js";
import logger from "../config/logger.js";

// Create a company — recruiter only
export const createCompany = async (req, res, next) => {
  try {
    const { name, website, description, industry, size, founded, headquarters, locations, culture, benefits, techStack, socialLinks } = req.body;

    if (!name) {
      throw ApiError.badRequest('Company name is required', 'MISSING_FIELDS');
    }

    const company = await Company.create({
      name,
      website,
      description,
      industry,
      size,
      founded,
      headquarters,
      locations,
      culture,
      benefits,
      techStack,
      socialLinks,
      owner: req.user._id,
      members: [req.user._id],
    });

    logger.info({ companyId: company._id, userId: req.user._id }, 'Company created');

    res.status(201).json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// Get company by slug — public
export const getCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ slug: req.params.slug })
      .populate('owner', 'name email')
      .populate('members', 'name email');

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    res.json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// Get my companies — recruiter only
export const getMyCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({
      members: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

// Update company — members only
export const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    // Check membership
    if (!company.members.some(m => m.toString() === req.user._id.toString())) {
      throw ApiError.forbidden('Only company members can update the company', 'NOT_MEMBER');
    }

    const allowedFields = [
      'name', 'website', 'description', 'industry', 'size', 'founded',
      'headquarters', 'locations', 'culture', 'benefits', 'techStack', 'socialLinks',
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        company[field] = req.body[field];
      }
    });

    await company.save();

    logger.info({ companyId: company._id, userId: req.user._id }, 'Company updated');

    res.json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

// Delete company — owner only
export const deleteCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    if (company.owner.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Only the company owner can delete it', 'NOT_OWNER');
    }

    await company.deleteOne();

    logger.info({ companyId: req.params.id, userId: req.user._id }, 'Company deleted');

    res.json({
      success: true,
      message: 'Company deleted',
    });
  } catch (error) {
    next(error);
  }
};

// List members
export const listMembers = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('members', 'name email role');

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    res.json({
      success: true,
      members: company.members,
      owner: company.owner,
    });
  } catch (error) {
    next(error);
  }
};

// Add member — owner only
export const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const company = await Company.findById(req.params.id);

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    if (company.owner.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Only the company owner can add members', 'NOT_OWNER');
    }

    if (company.members.some(m => m.toString() === userId)) {
      throw ApiError.conflict('User is already a member', 'ALREADY_MEMBER');
    }

    company.members.push(userId);
    await company.save();

    logger.info({ companyId: company._id, newMember: userId }, 'Member added to company');

    res.json({
      success: true,
      message: 'Member added',
    });
  } catch (error) {
    next(error);
  }
};

// Remove member — owner only
export const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const company = await Company.findById(req.params.id);

    if (!company) {
      throw ApiError.notFound('Company not found', 'COMPANY_NOT_FOUND');
    }

    if (company.owner.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Only the company owner can remove members', 'NOT_OWNER');
    }

    if (userId === company.owner.toString()) {
      throw ApiError.badRequest('Cannot remove the owner from the company', 'CANNOT_REMOVE_OWNER');
    }

    company.members = company.members.filter(m => m.toString() !== userId);
    await company.save();

    logger.info({ companyId: company._id, removedMember: userId }, 'Member removed from company');

    res.json({
      success: true,
      message: 'Member removed',
    });
  } catch (error) {
    next(error);
  }
};
