import React, { useState, useEffect } from 'react';
import { ThemeContext } from './contexts';

export const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(localStorage.getItem('theme') !== 'light');

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.remove('light-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
