import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, token, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Verifying session...</p>
            </div>
        );
    }

    if (!token || !user) {
        // All roles use the shared sign-in page. This also prevents a brief
        // role-specific login redirect while logout clears the current session.
        return <Navigate to="/home" replace />;
    }

    // Convert ROLE_ADMIN -> ADMIN, ROLE_RECRUITER -> RECRUITER, ROLE_CANDIDATE -> CANDIDATE
    const userRoleClean = user.role.replace('ROLE_', '');

    if (allowedRoles && !allowedRoles.includes(userRoleClean)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
};

export default ProtectedRoute;
