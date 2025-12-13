import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load user from localStorage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('access_token');

        if (storedUser && token) {
            try {
                if (storedUser !== "undefined") {
                    setUser(JSON.parse(storedUser));
                }
            } catch (e) {
                console.error("Failed to parse user from localStorage", e);
                localStorage.removeItem('user');
            }
            // Verify token is still valid
            authAPI.getCurrentUser()
                .then(response => {
                    setUser(response.data);
                    localStorage.setItem('user', JSON.stringify(response.data));
                })
                .catch(() => {
                    // Token invalid, clear data
                    logout();
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        try {
            setError(null);
            const response = await authAPI.login({ email, password });

            // Check for nested data structure from backend
            let accessToken, refreshToken;

            if (response.data.data) {
                // Backend returns { success: true, data: { token, refreshToken, userId } }
                accessToken = response.data.data.token;
                refreshToken = response.data.data.refreshToken;
            } else {
                // Fallback for flat structure
                accessToken = response.data.access_token;
                refreshToken = response.data.refresh_token;
            }

            if (!accessToken) {
                throw new Error('No access token received');
            }

            localStorage.setItem('access_token', accessToken);
            if (refreshToken) localStorage.setItem('refresh_token', refreshToken);

            // Fetch full user details immediately
            const userResponse = await authAPI.getCurrentUser();
            const userData = userResponse.data;

            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (err) {
            console.error("Login error:", err);
            const errorMessage = err.response?.data?.detail || err.message || 'Login failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const register = async (inputData) => {
        try {
            setError(null);
            const response = await authAPI.register(inputData);

            // Check for nested data structure from backend
            let accessToken, refreshToken;

            if (response.data.data) {
                accessToken = response.data.data.token;
                refreshToken = response.data.data.refreshToken;
            } else {
                accessToken = response.data.access_token;
                refreshToken = response.data.refresh_token;
            }

            if (!accessToken) {
                throw new Error('No access token received');
            }

            localStorage.setItem('access_token', accessToken);
            if (refreshToken) localStorage.setItem('refresh_token', refreshToken);

            // Fetch full user details immediately
            const userResponse = await authAPI.getCurrentUser();
            const userData = userResponse.data;

            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);

            return { success: true };
        } catch (err) {
            console.error("Registration error:", err);
            const errorMessage = err.response?.data?.detail || err.message || 'Registration failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
