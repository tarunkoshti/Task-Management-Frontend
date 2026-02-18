import axios from './axios';

const taskService = {
    getAllTasks: async () => {
        const res = await axios.get('/tasks/all');
        return res.data.data;
    },
    getMyTasks: async () => {
        const res = await axios.get('/tasks/my-tasks');
        return res.data.data;
    },
    createTask: async (taskData) => {
        const res = await axios.post('/tasks', taskData);
        return res.data.data;
    },
    updateTask: async (id, taskData) => {
        const res = await axios.put(`/tasks/${id}`, taskData);
        return res.data.data;
    },
    updateStatus: async (id, status) => {
        const res = await axios.patch(`/tasks/${id}/status`, { status });
        return res.data.data;
    },
    deleteTask: async (id) => {
        const res = await axios.delete(`/tasks/${id}`);
        return res.data.data;
    },
};

export default taskService;
