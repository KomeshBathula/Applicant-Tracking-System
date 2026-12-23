import { useState, useId } from 'react';

export default function SearchBar({ onSearch, showStatusFilter = false }) {
    const id = useId();
    const empty = { title: '', company: '', location: '', employmentType: '', status: 'ALL' };
    const [filters, setFilters] = useState(empty);
    const update = event => setFilters(current => ({ ...current, [event.target.name]: event.target.value }));
    return (
        <form className="card search-panel" onSubmit={event => { event.preventDefault(); onSearch(filters); }} aria-label="Filter jobs">
            <div className="card-body">
                <div className="search-grid">
                    {[['title', 'Job title', 'Role or keyword'], ['company', 'Company', 'Company name'], ['location', 'Location', 'City or remote']].map(([name, label, placeholder]) => (
                        <div className="form-group" key={name}>
                            <label className="form-label" htmlFor={`${id}-${name}`}>{label}</label>
                            <input id={`${id}-${name}`} name={name} className="form-control" placeholder={placeholder} value={filters[name]} onChange={update} />
                        </div>
                    ))}
                    <div className="form-group">
                        <label className="form-label" htmlFor={`${id}-type`}>Employment type</label>
                        <select id={`${id}-type`} name="employmentType" className="form-control" value={filters.employmentType} onChange={update}>
                            <option value="">All types</option>
                            {['Full-time', 'Part-time', 'Contract', 'Internship'].map(type => <option key={type}>{type}</option>)}
                        </select>
                    </div>
                    {showStatusFilter && <div className="form-group">
                        <label className="form-label" htmlFor={`${id}-status`}>Status</label>
                        <select id={`${id}-status`} name="status" className="form-control" value={filters.status} onChange={update}>
                            <option value="ALL">All statuses</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option>
                        </select>
                    </div>}
                </div>
                <div className="search-actions">
                    <button type="button" className="btn btn-secondary" onClick={() => { setFilters(empty); onSearch(empty); }}>Clear filters</button>
                    <button className="btn btn-primary" type="submit">Search jobs</button>
                </div>
            </div>
        </form>
    );
}
