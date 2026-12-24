import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function Unauthorized() {
    const navigate = useNavigate();
    useEffect(() => { document.title = 'Access restricted — ATS'; }, []);
    return (
        <div className="public-page">
            <header className="public-header"><Link className="brand-wordmark" to="/home"><img className="brand-mark" src="/ats-mark.svg" alt="" />Applicant Tracking System</Link><ThemeToggle /></header>
            <main className="access-page glass-panel">
                <span className="page-eyebrow">Access restricted · 403</span>
                <h1>This page belongs to another workspace.</h1>
                <p>Your account does not have permission to view it.</p>
                <div className="action-row"><button className="btn btn-secondary" onClick={() => navigate(-1)}>Go back</button><Link className="btn btn-primary" to="/home">Go to your workspace</Link></div>
            </main>
        </div>
    );
}
