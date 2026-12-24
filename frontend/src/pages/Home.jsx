import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import SignInFields from '../components/SignInFields';

const Home = () => {
    const { login, user } = useContext(AuthContext);
    const navigate = useNavigate();
    // Login Form State
    const [loginIdentifier, setLoginIdentifier] = useState(''); // email or username
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    useEffect(() => {
        document.title = "Applicant Tracking System - Sign In";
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
        <AuthShell title="Sign in" description="Continue to your workspace." footer={<>New to ATS? <Link to="/register">Create a candidate account</Link></>}>
            <SignInFields identifier={loginIdentifier} password={loginPassword} onIdentifierChange={setLoginIdentifier} onPasswordChange={setLoginPassword} onSubmit={handleLoginSubmit} loading={loginLoading} error={loginError} />
        </AuthShell>
    );
};

export default Home;
