import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import AuthShell from '../../components/AuthShell';
import SignInFields from '../../components/SignInFields';

const CompanyAdminLogin = () => {
    const { login, logout, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [validationError, setValidationError] = useState('');
    const [apiError, setApiError] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        document.title = "Company Admin & Recruiter Console";
        if (user) {
            const roleClean = user.role.replace('ROLE_', '');
            if (roleClean === 'COMPANY_ADMIN' || roleClean === 'RECRUITER') {
                navigate('/recruiter/dashboard', { replace: true });
            } else if (roleClean === 'ADMIN') {
                navigate('/admin/dashboard', { replace: true });
            }
        }
    }, [user, navigate]);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get('expired') === 'true') {
            setSessionExpired(true);
        }
    }, [location]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiError('');
        setValidationError('');

        if (!email.trim()) {
            setValidationError('Email or username is required.');
            return;
        }
        if (!password) {
            setValidationError('Password is required.');
            return;
        }

        setLoading(true);
        const result = await login(email.trim(), password);
        setLoading(false);

        if (result.success) {
            const storedUser = JSON.parse(localStorage.getItem('user'));
            const roleClean = storedUser?.role?.replace('ROLE_', '');
            if (roleClean === 'CANDIDATE') {
                logout();
                setApiError('Access Denied: This portal is reserved for Company Admins and Recruiters.');
            } else if (roleClean === 'COMPANY_ADMIN' || roleClean === 'RECRUITER') {
                navigate('/recruiter/dashboard', { replace: true });
            } else if (roleClean === 'ADMIN') {
                navigate('/admin/dashboard', { replace: true });
            }
        } else {
            setApiError(result.message);
        }
    };

    return (
        <AuthShell variant="company" title="Company sign in" description="For company administrators and recruiters.">
            <SignInFields identifier={email} password={password} onIdentifierChange={setEmail} onPasswordChange={setPassword} onSubmit={handleSubmit} loading={loading} error={validationError || apiError} notice={sessionExpired ? 'Your session expired. Sign in again to continue.' : ''} />
        </AuthShell>
    );
};

export default CompanyAdminLogin;
