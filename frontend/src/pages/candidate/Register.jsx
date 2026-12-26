import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/contexts';
import AuthShell from '../../components/AuthShell';
import { hasPasswordSpecialCharacter } from '../../utils/validation';

const Register = () => {
    const { register, checkUsername, user } = useContext(AuthContext);
    const navigate = useNavigate();

    // Form State
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [signUpError, setSignUpError] = useState('');
    const [signUpSuccess, setSignUpSuccess] = useState('');
    const [signUpLoading, setSignUpLoading] = useState(false);

    // Username Status: 'idle' | 'checking' | 'available' | 'unavailable' | 'invalid'
    const [usernameStatus, setUsernameStatus] = useState('idle');
    const [usernameMessage, setUsernameMessage] = useState('');

    // Password requirement state
    const [pwdChecks, setPwdChecks] = useState({
        length: false,
        capital: false,
        number: false,
        special: false,
    });

    useEffect(() => {
        document.title = "Create candidate account — ATS";
        if (user) {
            navigate('/candidate/dashboard');
        }
    }, [user, navigate]);

    // Live Username Verification
    useEffect(() => {
        let isCurrent = true;
        if (!username || username.trim().length === 0) {
            setUsernameStatus('idle');
            setUsernameMessage('');
            return;
        }

        const clean = username.trim().toLowerCase();
        const validFormat = /^[a-zA-Z0-9._]{3,30}$/.test(clean);
        if (!validFormat) {
            setUsernameStatus('invalid');
            setUsernameMessage('3-30 characters (letters, numbers, underscores, or dots)');
            return;
        }

        setUsernameStatus('checking');
        setUsernameMessage('Checking availability...');

        const timer = setTimeout(async () => {
            const result = await checkUsername(clean);
            if (isCurrent) {
                if (result.available) {
                    setUsernameStatus('available');
                    setUsernameMessage('Username is available');
                } else {
                    setUsernameStatus('unavailable');
                    setUsernameMessage(result.message || 'Username is not available');
                }
            }
        }, 350);

        return () => {
            isCurrent = false;
            clearTimeout(timer);
        };
    }, [username, checkUsername]);

    // Live Password Validation
    useEffect(() => {
        setPwdChecks({
            length: password.length >= 8,
            capital: /[A-Z]/.test(password),
            number: /[0-9]/.test(password),
            special: hasPasswordSpecialCharacter(password),
        });
    }, [password]);

    const isPasswordValid = pwdChecks.length && pwdChecks.capital && pwdChecks.number && pwdChecks.special;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSignUpError('');
        setSignUpSuccess('');

        if (!fullName.trim() || fullName.trim().length < 2) {
            setSignUpError('Full name must be at least 2 characters.');
            return;
        }

        if (usernameStatus !== 'available') {
            setSignUpError('Please enter an available username.');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setSignUpError('Please enter a valid email address.');
            return;
        }

        if (!isPasswordValid) {
            setSignUpError('Password must meet all security requirements.');
            return;
        }

        setSignUpLoading(true);
        const result = await register(fullName.trim(), username.trim().toLowerCase(), email.trim(), password, 'CANDIDATE');
        setSignUpLoading(false);

        if (result.success) {
            setSignUpSuccess('Candidate account created successfully! Redirecting to sign in...');
            setTimeout(() => {
                navigate('/home');
            }, 1800);
        } else {
            setSignUpError(result.message);
        }
    };

    return (
        <AuthShell variant="register" title="Create your account" description="Start with your personal details." footer={<>Already registered? <Link to="/home">Sign in</Link></>}>
            {signUpSuccess && <div className="alert alert-success" role="status">{signUpSuccess}</div>}
            {signUpError && <div className="alert alert-danger" role="alert">{signUpError}</div>}
                        <form onSubmit={handleSubmit} noValidate>
                            <div className="form-group">
                                <label className="form-label" htmlFor="fullName">Full Name</label>
                                <input
                                    type="text"
                                    id="fullName" autoComplete="name"
                                    className="form-control"
                                    placeholder="Enter your full name"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Username Field */}
                            <div className="form-group">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label className="form-label" htmlFor="username">Username</label>
                                    {usernameStatus !== 'idle' && (
                                        <span role="status" style={{
                                            fontSize: '0.78rem',
                                            fontWeight: 600,
                                            color: usernameStatus === 'available' ? 'var(--success-color)' :
                                                   usernameStatus === 'checking' ? 'var(--text-secondary)' : 'var(--danger-color)'
                                        }}>
                                            {usernameMessage}
                                        </span>
                                    )}
                                </div>
                                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                    <span style={{
                                        position: 'absolute',
                                        left: '0.85rem',
                                        color: 'var(--text-secondary)',
                                        fontWeight: 600,
                                        fontSize: '0.95rem'
                                    }}>@</span>
                                    <input
                                        type="text"
                                        id="username" autoComplete="username"
                                        className="form-control"
                                        style={{
                                            paddingLeft: '2.2rem',
                                            borderColor: usernameStatus === 'available' ? 'var(--success-color)' :
                                                        (usernameStatus === 'unavailable' || usernameStatus === 'invalid') ? 'var(--danger-color)' : 'var(--border-color)'
                                        }}
                                        placeholder="janedoe"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="email">Email Address</label>
                                <input
                                    type="email"
                                    id="email" autoComplete="email"
                                    className="form-control"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Password Field with Requirements */}
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="form-label" htmlFor="password">Password</label>
                                <input
                                    type="password"
                                    id="password" autoComplete="new-password"
                                    className="form-control"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                {/* Password Criteria */}
                                <div style={{
                                    marginTop: '0.6rem',
                                    padding: '0.65rem 0.85rem',
                                    borderRadius: '8px',
                                    backgroundColor: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '0.4rem',
                                    fontSize: '0.78rem'
                                }}>
                                    <div style={{ color: pwdChecks.length ? 'var(--success-color)' : 'var(--text-secondary)', fontWeight: pwdChecks.length ? 600 : 400 }}>
                                        Min 8 characters
                                    </div>
                                    <div style={{ color: pwdChecks.capital ? 'var(--success-color)' : 'var(--text-secondary)', fontWeight: pwdChecks.capital ? 600 : 400 }}>
                                        1 Capital letter (A-Z)
                                    </div>
                                    <div style={{ color: pwdChecks.number ? 'var(--success-color)' : 'var(--text-secondary)', fontWeight: pwdChecks.number ? 600 : 400 }}>
                                        1 Number (0-9)
                                    </div>
                                    <div style={{ color: pwdChecks.special ? 'var(--success-color)' : 'var(--text-secondary)', fontWeight: pwdChecks.special ? 600 : 400 }}>
                                        1 Special character
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block"
                                disabled={signUpLoading || usernameStatus !== 'available' || !isPasswordValid}
                                style={{ padding: '0.8rem', fontSize: '1rem', fontWeight: 600 }}
                            >
                                {signUpLoading ? 'Creating Account...' : 'Sign Up'}
                            </button>
                        </form>
        </AuthShell>
    );
};

export default Register;
