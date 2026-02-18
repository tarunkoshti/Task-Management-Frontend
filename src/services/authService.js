import axios from './axios';

const authService = {
    login: async (credentials) => {
        const res = await axios.post('/auth/login', credentials);
        return res.data.data;
    },
    signup: async (userData) => {
        const res = await axios.post('/auth/signup', userData);
        return res.data.data;
    },
    logout: async () => {
        try {
            await axios.post('/auth/logout');
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            localStorage.clear();
            window.location.href = '/login';
        }
    }
};

export default authService;
