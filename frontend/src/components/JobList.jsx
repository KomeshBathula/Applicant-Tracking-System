import React from 'react';
import JobCard from './JobCard';
import EmptyState from './EmptyState';

const JobList = ({ jobs, onView, onEdit, onDelete, showActions, onApply, appliedJobIds = new Set() }) => {
    if (!jobs || jobs.length === 0) {
        return <EmptyState title="No jobs found">Try changing your filters or check back for new openings.</EmptyState>;
    }

    return (
        <div className="job-list">
            {jobs.map((job) => (
                <JobCard 
                    key={job.id} 
                    job={job} 
                    onView={onView} 
                    onEdit={onEdit} 
                    onDelete={onDelete} 
                    showActions={showActions} 
                    onApply={onApply}
                    isApplied={appliedJobIds instanceof Set ? appliedJobIds.has(job.id) : (appliedJobIds && typeof appliedJobIds.has === 'function' ? appliedJobIds.has(job.id) : false)}
                />
            ))}
        </div>
    );
};

export default JobList;
