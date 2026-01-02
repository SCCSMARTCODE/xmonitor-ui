import axios from 'axios';

const API_BASE_URL = 'https://api.xmonitor.ng/v1'; // Example URL || 'http://localhost:8000/api/v1';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and we haven't tried to refresh yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const refreshToken = localStorage.getItem('refresh_token');
                if (refreshToken) {
                    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                        refresh_token: refreshToken,
                    });

                    const { access_token } = response.data;
                    localStorage.setItem('access_token', access_token);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${access_token}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Refresh failed, logout user
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                localStorage.removeItem('user');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Authentication API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getCurrentUser: () => api.get('/auth/me'),
    refreshToken: (refreshToken) => api.post('/auth/refresh', { refresh_token: refreshToken }),
};

// Camera Feeds API
export const feedsAPI = {
    list: () => api.get('/feeds'),
    create: (data) => api.post('/feeds', data),
    get: (id) => api.get(`/feeds/${id}`),
    update: (id, data) => api.patch(`/feeds/${id}`, data),
    delete: (id) => api.delete(`/feeds/${id}`),
    toggle: (id) => api.post(`/feeds/${id}/toggle`),
    getSettings: (id) => api.get(`/feeds/${id}/settings`),
    updateSettings: (id, data) => api.patch(`/feeds/${id}/settings`, data),
};

// Alert Contacts API
export const contactsAPI = {
    list: (feedId) => api.get(`/feeds/${feedId}/contacts`),
    create: (feedId, data) => api.post(`/feeds/${feedId}/contacts`, data),
    delete: (feedId, contactId) => api.delete(`/feeds/${feedId}/contacts/${contactId}`),
};

// Alerts API
export const alertsAPI = {
    list: (params) => api.get('/alerts', { params }),
    get: (id) => api.get(`/alerts/${id}`),
    resolve: (id, data) => api.post(`/alerts/${id}/resolve`, data),
};

// Logs API
export const logsAPI = {
    list: (params) => api.get('/logs', { params }),
    export: (format, params) => api.post('/logs/export', null, { params: { format, ...params }, responseType: 'blob' }),
};

// Analytics API
export const analyticsAPI = {
    systemStatus: () => api.get('/analytics/system-status'),
    quickStats: (feedId) => api.get('/analytics/quick-stats', { params: { feed_id: feedId } }),
    performance: (hours) => api.get('/analytics/performance', { params: { hours } }),
    trends: (hours, feedId) => api.get('/analytics/trends', { params: { hours, feed_id: feedId } }),
    activityFeed: (limit) => api.get('/analytics/activity-feed', { params: { limit } }),
    detections: (params) => api.get('/analytics/detections', { params }),
    submitFeedback: (id, feedback) => api.post(`/analytics/detections/${id}/feedback`, feedback),
};

// Media API
export const mediaAPI = {
    upload: (file, mediaType = 'video') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('media_type', mediaType);

        return api.post('/media/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
};

// Notifications API
export const notificationsAPI = {
    sendSMS: (data) => api.post('/notifications/sms', data),
    makeCall: (data) => api.post('/notifications/call', data),
};

export default api;
