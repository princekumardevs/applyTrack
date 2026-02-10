const JobCard = ({ job, onApply, hasApplied }) => {
  return (
    <div className="job-card">
      <h3>{job.title}</h3>
      <p className="job-company">{job.recruiter?.name || 'Company'}</p>
      <p className="job-location">{job.location}</p>
      <p className="job-description">{job.description?.substring(0, 150)}...</p>
      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.map((skill, i) => (
            <span key={i} className="skill-tag">{skill}</span>
          ))}
        </div>
      )}
      <div className="job-card-footer">
        <span className="job-date">{new Date(job.createdAt).toLocaleDateString()}</span>
        <button
          className={`btn ${hasApplied ? 'btn-disabled' : 'btn-primary'}`}
          onClick={() => onApply(job._id)}
          disabled={hasApplied}
        >
          {hasApplied ? 'Applied' : 'Apply'}
        </button>
      </div>
    </div>
  );
};

export default JobCard;
