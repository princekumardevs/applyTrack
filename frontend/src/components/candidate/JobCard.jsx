const WORK_MODE_BADGE = {
  remote: 'bg-emerald-100 text-emerald-700',
  onsite: 'bg-blue-100 text-blue-700',
  hybrid: 'bg-violet-100 text-violet-700',
};

const formatSalary = (min, max, currency = 'USD', period = 'yearly') => {
  if (!min && !max) return null;
  const fmt = (n) => Number(n).toLocaleString();
  const label = period === 'yearly' ? '/yr' : period === 'monthly' ? '/mo' : '/hr';
  if (min && max) return `${currency} ${fmt(min)} – ${fmt(max)}${label}`;
  if (min) return `From ${currency} ${fmt(min)}${label}`;
  return `Up to ${currency} ${fmt(max)}${label}`;
};

const JobCard = ({ job, onApply, hasApplied }) => {
  const salary = formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency, job.salaryPeriod);

  return (
    <div className="bg-white rounded-2xl shadow-md shadow-slate-200/50 border border-slate-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg font-bold text-slate-900 leading-snug">{job.title}</h3>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {job.workMode && (
            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${WORK_MODE_BADGE[job.workMode] || 'bg-slate-100 text-slate-600'}`}>
              {job.workMode}
            </span>
          )}
          {job.jobType && (
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600">
              {job.jobType.replace('-', ' ')}
            </span>
          )}
        </div>
      </div>

      {/* Company & Location */}
      <p className="text-sm font-medium text-primary-600 mb-1">{job.company?.name || job.recruiter?.name || 'Company'}</p>
      <p className="text-sm text-slate-500 mb-2">{job.location}</p>

      {/* Salary & Experience */}
      <div className="flex flex-wrap gap-3 text-sm mb-3">
        {salary && <span className="font-semibold text-emerald-600">{salary}</span>}
        {job.experienceLevel && (
          <span className="text-slate-500">{job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)} level</span>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">{job.description?.substring(0, 150)}...</p>

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills.map((skill, i) => (
            <span key={i} className="px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg">
              {skill}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-auto">
        <div className="flex flex-col gap-0.5 text-xs text-slate-400">
          <span>{new Date(job.createdAt).toLocaleDateString()}</span>
          {job.applicationDeadline && (
            <span className="text-amber-500 font-medium">Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
          )}
        </div>
        <button
          onClick={() => onApply(job._id)}
          disabled={hasApplied}
          className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
            hasApplied
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/25 hover:shadow-lg hover:-translate-y-0.5'
          }`}
        >
          {hasApplied ? 'Applied' : 'Apply'}
        </button>
      </div>
    </div>
  );
};

export default JobCard;
