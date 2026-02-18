import axios from './axios';

const userService = {
    getUsers: async () => {
        const res = await axios.get('/users');
        return res.data.data;
    },
};

export default userService;
