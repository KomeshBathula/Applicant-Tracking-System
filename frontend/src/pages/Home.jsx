import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const Home = () => {
    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();
    // Login Form State
    const [loginIdentifier, setLoginIdentifier] = useState(''); // email or username
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    useEffect(() => {
        document.title = "ATS Portal - Career & Applicant Platform";
        if (user) {
            const roleClean = user.role.replace('ROLE_', '');
            if (roleClean === 'ADMIN') navigate('/admin/dashboard');
            else if (roleClean === 'COMPANY_ADMIN' || roleClean === 'RECRUITER') navigate('/recruiter/dashboard');
            else if (roleClean === 'CANDIDATE') navigate('/candidate/dashboard');
        }
    }, [user, navigate]);

    // Handle Login Submit
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');
        if (!loginIdentifier.trim()) {
            setLoginError('Email or username is required.');
            return;
        }
        if (!loginPassword) {
            setLoginError('Password is required.');
            return;
        }

        setLoginLoading(true);
        const result = await login(loginIdentifier.trim(), loginPassword);
        setLoginLoading(false);

        if (!result.success) {
            setLoginError(result.message);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
            {/* Header */}
            <header className="topbar" style={{ padding: '0 2rem' }}>
                <div className="topbar-left">
                    <div className="brand-wordmark">
                        <img className="brand-mark brand-mark-large" src="/ats-mark.svg" alt="" aria-hidden="true" />
                        <span>ATS Careers</span>
                    </div>
                </div>
                <div className="topbar-right">
                    <ThemeToggle />
                </div>
            </header>

            {/* Main Application Container */}
            <div className="auth-split-container" style={{ flex: 1 }}>
                {/* Left Panel: Application Overview & Branding */}
                <div className="auth-split-sidebar">
                    <div className="auth-overview">
                        <div className="auth-brand-lockup">
                            <img className="auth-brand-mark" src="/ats-mark.svg" alt="" aria-hidden="true" />
                            <span>Recruitment workspace</span>
                        </div>
                        <h1 className="auth-overview-title">Hiring, from first application to final decision.</h1>
                        <p className="auth-overview-copy">One place for open roles, candidate profiles, interviews, and application progress.</p>

                        <div className="auth-feature-list">
                            <article className="auth-feature">
                                <span className="auth-feature-index">01</span>
                                <div>
                                    <h2>Manage open roles</h2>
                                    <p>Create job postings and review applicants in one workspace.</p>
                                </div>
                            </article>
                            <article className="auth-feature">
                                <span className="auth-feature-index">02</span>
                                <div>
                                    <h2>Keep hiring moving</h2>
                                    <p>Track application progress and schedule interviews.</p>
                                </div>
                            </article>
                            <article className="auth-feature">
                                <span className="auth-feature-index">03</span>
                                <div>
                                    <h2>Keep candidate details together</h2>
                                    <p>Review profiles, resumes, and application history.</p>
                                </div>
                            </article>
                        </div>
                        <div className="auth-process">
                            <span>Application flow</span>
                            <strong>Applied <i /> Review <i /> Interview <i /> Decision</strong>
                        </div>

                    </div>
                </div>

                {/* Right Panel: Sign In Form */}
                <div className="auth-split-content">
                    <div style={{ width: '100%', maxWidth: '380px', margin: '0 auto' }}>
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>Sign In</h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Enter your credentials to sign in.</p>
                        </div>

                        {loginError && (
                            <div className="alert alert-danger" style={{ marginBottom: '1.25rem' }}>
                                {loginError}
                            </div>
                        )}

                        <form onSubmit={handleLoginSubmit} noValidate>
                            <div className="form-group">
                                <label className="form-label" htmlFor="loginIdentifier">Email Address or Username</label>
                                <input
                                    type="text"
                                    id="loginIdentifier"
                                    className="form-control"
                                    placeholder="Enter email or username"
                                    value={loginIdentifier}
                                    onChange={(e) => setLoginIdentifier(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                                <label className="form-label" htmlFor="loginPassword">Password</label>
                                <input
                                    type="password"
                                    id="loginPassword"
                                    className="form-control"
                                    placeholder="Enter your password"
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block"
                                disabled={loginLoading}
                                style={{ padding: '0.8rem', fontSize: '1rem', fontWeight: 600 }}
                            >
                                {loginLoading ? 'Signing In...' : 'Sign In'}
                            </button>
                        </form>

                        {/* Sign Up Redirect Content below Sign In button */}
                        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Don't have an account? </span>
                            <Link to="/register" style={{ fontWeight: 700, color: 'var(--primary-color)', textDecoration: 'none' }}>
                                Sign up
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
