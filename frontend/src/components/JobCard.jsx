export default function JobCard({ job, onView, onEdit, onDelete, showActions, onApply, isApplied }) {
    return (
        <article className="card job-card">
            <div className="card-header">
                <div>
                    <h3 className="card-title">{job.title}</h3>
                    <p className="card-subtitle">{job.company} · {job.location}</p>
                </div>
                <div className="action-row">
                    {showActions && job.applicantCount != null && <span className="badge badge-info">{job.applicantCount} applicants</span>}
                    <span className={`badge ${job.status === 'OPEN' ? 'badge-success' : 'badge-warning'}`}>{job.status === 'OPEN' ? 'Open' : job.status === 'CLOSED' ? 'Closed' : job.status}</span>
                </div>
            </div>
            <div className="card-body">
                <p>{job.description?.length > 200 ? `${job.description.slice(0, 200)}…` : job.description}</p>
                <div className="job-meta">
                    {job.employmentType && <span>{job.employmentType}</span>}
                    {job.experienceRequired && <span>{job.experienceRequired} experience</span>}
                    {job.salaryRange && <span>{job.salaryRange}</span>}
                </div>
            </div>
            <div className="card-footer">
                {onView && <button type="button" className="btn btn-secondary" onClick={() => onView(job)}>View details</button>}
                {showActions ? <>
                    {onEdit && <button type="button" className="btn btn-outline" onClick={() => onEdit(job)}>Edit</button>}
                    {onDelete && <button type="button" className="btn btn-ghost" onClick={() => onDelete(job.id)}>Delete</button>}
                </> : onApply && <button type="button" className={`btn ${isApplied ? 'btn-secondary' : 'btn-primary'}`} onClick={() => onApply(job)} disabled={isApplied}>
                    {isApplied ? 'Applied' : 'Apply'}
                </button>}
            </div>
        </article>
    );
}
