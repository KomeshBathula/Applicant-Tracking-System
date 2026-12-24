import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const descriptions = {
    home: { eyebrow: 'Recruitment, with a clear next step', headline: 'Good opportunities. Thoughtful decisions.', copy: 'A shared place for people finding their next role and teams finding their next colleague.', features: [['For candidates', 'Find roles, share your resume, and follow every application.'], ['For hiring teams', 'Review applicants and bring interviews into one schedule.'], ['For administrators', 'Manage team access and company screening settings.']] },
    register: { eyebrow: 'Your candidate workspace', headline: 'Your experience deserves a place to grow.', copy: 'Create a profile, attach your resume, and start exploring open roles.', features: [['One profile', 'Keep your details and resume ready for applications.'], ['A clear record', 'Follow application updates and upcoming interviews.']] },
    company: { eyebrow: 'Company administration', headline: 'A considered approach to building your team.', copy: 'Manage recruiter access, company postings, and screening configuration.', features: [['Team access', 'Bring recruiters into your company workspace.'], ['Recruitment operations', 'Keep postings and screening settings together.']] },
    admin: { eyebrow: 'Platform administration', headline: 'A clear view of the whole platform.', copy: 'Manage accounts and company administrators from one workspace.', features: [['Account directory', 'Find users and review access by role.'], ['Company onboarding', 'Create administrators for company workspaces.']] },
};

export default function AuthShell({ variant = 'home', title, description, children, footer }) {
    const intro = descriptions[variant];
    return (
        <div className={`public-page public-page-${variant}`}>
            <a className="skip-link" href="#auth-form">Skip to form</a>
            <header className="public-header">
                <Link className="brand-wordmark" to="/home" aria-label="Applicant Tracking System home">
                    <img className="brand-mark" src="/ats-mark.svg" alt="" />
                    <span>Applicant Tracking System</span>
                </Link>
                <nav aria-label="Public navigation" className="public-navigation">
                    <Link to={variant === 'home' ? '/register' : '/home'}>{variant === 'home' ? 'Create an account' : 'Back to sign in'}</Link>
                    <ThemeToggle />
                </nav>
            </header>
            <main className="auth-layout">
                <section className="auth-introduction">
                    <span className="page-eyebrow">{intro.eyebrow}</span>
                    <h1>{intro.headline}</h1>
                    <p className="auth-intro-copy">{intro.copy}</p>
                    <div className="auth-capabilities">{intro.features.map(([heading, copy]) => (
                        <div key={heading}><h2>{heading}</h2><p>{copy}</p></div>
                    ))}</div>
                </section>
                <section id="auth-form" tabIndex={-1} className="auth-form-panel glass-panel" aria-labelledby="auth-form-title">
                    <div className="auth-form-heading"><h2 id="auth-form-title">{title}</h2>{description && <p>{description}</p>}</div>
                    {children}
                    {footer && <div className="auth-form-footer">{footer}</div>}
                </section>
            </main>
            <footer className="public-footer"><span>ATS · A shared recruitment workspace</span><span>Profiles · Applications · Interviews</span></footer>
        </div>
    );
}
