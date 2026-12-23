import React, { createContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        if (storedUser && storedToken) {
            try {
                setUser(JSON.parse(storedUser));
                setToken(storedToken);
            } catch (e) {
                // Clear corrupt storage
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setToken(null);
                setUser(null);
            }
        } else {
            setUser(null);
            setToken(null);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            if (response.data && response.data.success) {
                const { token: jwtToken, user: userDto } = response.data.data;
                localStorage.setItem('token', jwtToken);
                localStorage.setItem('user', JSON.stringify(userDto));
                setToken(jwtToken);
                setUser(userDto);
                return { success: true };
            } else {
                return { success: false, message: response.data.message || 'Login failed' };
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Invalid email or password';
            return { success: false, message };
        }
    };

    const register = async (fullName, username, email, password, role = 'CANDIDATE', companyName = null, companyId = null) => {
        try {
            const response = await api.post('/auth/register', {
                fullName,
                username,
                email,
                password,
                role,
                companyName,
                companyId
            });
            if (response.data && response.data.success) {
                return { success: true, data: response.data.data };
            } else {
                return { success: false, message: response.data.message || 'Registration failed' };
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Registration failed';
            return { success: false, message };
        }
    };

    const checkUsername = async (username) => {
        try {
            const response = await api.get(`/auth/check-username?username=${encodeURIComponent(username)}`);
            if (response.data && response.data.success) {
                const isAvailable = response.data.data.available;
                return {
                    available: isAvailable,
                    message: isAvailable ? 'Username is available' : 'Username is not available'
                };
            }
            return { available: false, message: 'Username is not available' };
        } catch (error) {
            const rawMsg = error.response?.data?.message;
            const message = (rawMsg && !rawMsg.includes('No static resource')) ? rawMsg : 'Username is not available';
            return { available: false, message };
        }
    };

    const changePassword = async (oldPassword, newPassword) => {
        try {
            const response = await api.post('/auth/change-password', { oldPassword, newPassword });
            if (response.data && response.data.success) {
                if (user) {
                    const updated = { ...user, passwordChangeRequired: false };
                    localStorage.setItem('user', JSON.stringify(updated));
                    setUser(updated);
                }
                return { success: true };
            } else {
                return { success: false, message: response.data.message || 'Password change failed' };
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to change password';
            return { success: false, message };
        }
    };

    const updateProfile = async (profile) => {
        try {
            const response = await api.put('/profile/me', profile);
            if (response.data?.success) {
                const { token: updatedToken, user: updatedUser } = response.data.data;
                localStorage.setItem('token', updatedToken);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setToken(updatedToken);
                setUser(updatedUser);
                return { success: true, data: updatedUser };
            }
            return { success: false, message: response.data?.message || 'Could not update your profile.' };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Could not update your profile. Try again.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        navigate('/home', { replace: true });
    };

    const updateUserInContext = (updatedUser) => {
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, checkUsername, changePassword, updateProfile, logout, setUser: updateUserInContext }}>
            {children}
        </AuthContext.Provider>
    );
};
