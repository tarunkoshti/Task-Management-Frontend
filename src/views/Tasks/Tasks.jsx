import React, { useState, useEffect } from 'react';
import { Search, List, User, Menu, Plus, X, Edit, Trash2 } from 'lucide-react';
import { useLocation, useOutletContext } from 'react-router-dom';

import Table from '../../components/ui/Table';
import taskService from '../../services/taskService';
import userService from '../../services/userService';
import FormButton from '../../components/ui/FormButton';
import FormInput from '../../components/ui/FormInput';
import FormSelect from '../../components/ui/FormSelect';
import FormTextarea from '../../components/ui/FormTextarea';

const Tasks = () => {
    const { toggleSidebar } = useOutletContext();

    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [filter, setFilter] = useState('All');
    const [selectedTask, setSelectedTask] = useState(null);
    const [loading, setLoading] = useState(true);

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedTo: '',
        status: 'Pending'
    });

    // Delete Modal State
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);

    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch users for everyone to show names (best effort)
            let usersData = [];
            try {
                usersData = await userService.getUsers();
            } catch (e) {
                // Fallback for non-admins if listing users is restricted
                console.log("Could not fetch users:", e);
                usersData = [];
            }

            let tasksData;
            if (isAdmin) {
                tasksData = await taskService.getAllTasks();
            } else {
                tasksData = await taskService.getMyTasks();
            }

            setTasks(tasksData || []);
            setUsers(usersData || []);

            const targetTaskId = location.state?.taskId;
            if (targetTaskId) {
                const targetTask = tasksData.find(t => t.id === targetTaskId);
                if (targetTask) {
                    setSelectedTask(targetTask);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredTasks = tasks.filter(task => {
        if (filter === 'All') return true;
        return task.status === filter;
    });

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
            case 'Completed': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
            case 'In Progress': return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };
            default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
        }
    };

    const handleDelete = (id) => {
        if (!isAdmin) return;
        setTaskToDelete(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!taskToDelete) return;
        try {
            await taskService.deleteTask(taskToDelete);
            fetchData();
            if (selectedTask?.id === taskToDelete) setSelectedTask(null);
            setShowDeleteModal(false);
            setTaskToDelete(null);
        } catch (err) {
            alert('Error deleting task');
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await taskService.updateStatus(id, newStatus);
            setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
            if (selectedTask?.id === id) {
                setSelectedTask({ ...selectedTask, status: newStatus });
            }
        } catch (err) {
            alert('Error updating status');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (editingTask) {
                await taskService.updateTask(editingTask.id, formData);
            } else {
                await taskService.createTask(formData);
            }
            setShowModal(false);
            setEditingTask(null);
            setFormData({ title: '', description: '', assignedTo: '', status: 'Pending' });
            fetchData();
        } catch (err) {
            alert('Error saving task');
        } finally {
            setLoading(false);
        }
    };

    const tableHeaders = isAdmin
        ? ['ID', 'TASK TITLE', 'ASSIGNED TO', 'STATUS', 'CREATED ON', { label: 'ACTIONS', align: 'center' }]
        : ['ID', 'TASK TITLE', 'STATUS', 'CREATED ON', { label: 'ACTIONS', align: 'center' }];

    const renderTaskRow = (task) => {
        const colors = getStatusColor(task.status);
        return (
            <>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">#TSK{task.id?.substring(0, 3)}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{task.title}</td>
                {isAdmin && <td className="px-6 py-4 text-sm text-gray-500">{task.assignedToName || 'Unassigned'}</td>}
                <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors.bg} ${colors.text} ${colors.border}`}>
                        {task.status}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(task.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-6 py-4 text-center">
                    <button
                        onClick={(e) => { e.stopPropagation(); setSelectedTask(task); }}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        View
                    </button>
                </td>
            </>
        );
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="animate-spin h-10 w-10 text-indigo-600 border-4 border-current border-t-transparent rounded-full" role="status">
                <span className="sr-only">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen text-gray-900 relative">
            {/* Header */}
            <div className="bg-white px-6 py-3 flex items-center justify-between border-b border-gray-200 sticky top-0 z-40 shadow-sm">
                <div className="flex items-center w-full">
                    <button className="lg:hidden mr-4 p-2 rounded-lg hover:bg-gray-100 text-gray-600" onClick={toggleSidebar}>
                        <Menu size={24} />
                    </button>
                    <div className="relative w-full hidden md:block max-w-md">
                        <Search size={18} className="absolute top-1/2 -translate-y-1/2 text-gray-400 left-3" />
                        <input
                            type="text"
                            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            placeholder="Search tasks..."
                        />
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                    <div>
                        <h2 className="font-bold text-gray-900 mb-2 text-2xl tracking-tight">{isAdmin ? 'All Project Tasks' : 'My Tasks'}</h2>
                        <p className="text-gray-500">{isAdmin ? 'Manage, assign, and track tasks across your team.' : 'View and update your assigned tasks.'}</p>
                    </div>
                    {isAdmin && (
                        <FormButton
                            fullWidth={false}
                            className="rounded-full px-6 py-2 text-sm whitespace-nowrap"
                            onClick={() => { setEditingTask(null); setFormData({ title: '', description: '', assignedTo: '', status: 'Pending' }); setShowModal(true); }}
                        >
                            <Plus size={18} className="mr-2" /> New Task
                        </FormButton>
                    )}
                </div>

                <div className="flex gap-3 mb-6 overflow-x-auto pb-4 scrollbar-hide">
                    {['All', 'Pending', 'In Progress', 'Completed'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-6 py-2 rounded-full font-medium text-sm transition-all whitespace-nowrap ${filter === f
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                : 'bg-white text-gray-500 border border-gray-200 hover:bg-gray-50 hover:text-indigo-600'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
                    <div className="p-0">
                        <Table
                            headers={tableHeaders}
                            data={filteredTasks}
                            onRowClick={setSelectedTask}
                            selectedId={selectedTask?.id}
                            renderRow={renderTaskRow}
                        />
                        {filteredTasks.length === 0 && (
                            <div className="text-center py-12 text-gray-400 font-medium">No tasks found in this category.</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Slide-over Backdrop */}
            {selectedTask && (
                <div
                    className="fixed inset-0 bg-black/20 z-40 transition-opacity"
                    onClick={() => setSelectedTask(null)}
                ></div>
            )}

            {/* Slide-over Panel */}
            <div className={`fixed inset-y-0 right-0 w-full md:w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${selectedTask ? 'translate-x-0' : 'translate-x-full'}`}>
                {selectedTask && (
                    <div className="h-full flex flex-col bg-white">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h4 className="font-bold text-gray-900 text-xl">Task Details</h4>
                            <button
                                onClick={() => setSelectedTask(null)}
                                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <div className={`p-4 flex items-center justify-between rounded-xl mb-6 border ${getStatusColor(selectedTask.status).bg} ${getStatusColor(selectedTask.status).border}`}>
                                <div>
                                    <p className="text-xs font-bold mb-1 opacity-75 uppercase tracking-wider">Status</p>
                                    <p className={`font-bold mb-0 ${getStatusColor(selectedTask.status).text}`}>{selectedTask.status}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setEditingTask({ ...selectedTask, _isStatusUpdate: true });
                                        setFormData({ status: selectedTask.status });
                                        setShowModal(true);
                                    }}
                                    className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold shadow-sm hover:bg-gray-50 text-gray-700 transition-colors"
                                >
                                    Update Status
                                </button>
                            </div>

                            <div className="mb-6">
                                <p className="text-xs text-gray-500 font-bold mb-2 opacity-75 uppercase tracking-wider">TASK TITLE</p>
                                <h5 className="font-bold text-gray-900 mb-0 text-lg">{selectedTask.title}</h5>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div>
                                    <p className="text-xs text-gray-500 font-bold mb-2 opacity-75 uppercase tracking-wider">{isAdmin ? 'ASSIGNED TO' : 'ASSIGNED BY'}</p>
                                    <div className="flex items-center text-gray-900">
                                        <div className="bg-gray-100 rounded-full p-2 mr-2 text-indigo-600"><User size={14} /></div>
                                        <span className="font-bold text-sm">
                                            {isAdmin
                                                ? (selectedTask.assignedToName || 'Unassigned')
                                                : (selectedTask.assignedByName || 'Admin')
                                            }
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500 font-bold mb-2 opacity-75 uppercase tracking-wider">TASK ID</p>
                                    <span className="font-mono text-gray-900 text-sm font-bold bg-gray-100 px-2 py-1 rounded">#TSK{selectedTask.id?.substring(0, 3)}</span>
                                </div>
                            </div>

                            <div className="mb-6">
                                <p className="text-xs text-gray-500 font-bold mb-2 opacity-75 uppercase tracking-wider">DESCRIPTION</p>
                                <p className="text-gray-600 text-sm leading-relaxed mb-0 break-words whitespace-pre-line">{selectedTask.description || "No description provided."}</p>
                            </div>

                            <div className="mb-6">
                                <p className="text-xs text-gray-500 font-bold mb-4 opacity-75 uppercase tracking-wider">ACTIVITY HISTORY</p>
                                <div className="relative pl-6 border-l-2 border-gray-100 ml-2 space-y-6">
                                    <div className="relative">
                                        <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-white"></div>
                                        <div>
                                            <p className="font-bold mb-0 text-sm text-gray-900">Task Created</p>
                                            <p className="text-gray-400 text-xs mt-0.5 font-mono">{new Date(selectedTask.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-white border-2 border-indigo-500 ring-4 ring-white"></div>
                                        <div>
                                            <p className="text-gray-500 mb-0 text-sm font-medium">Latest Status: <span className="text-gray-900 font-bold">{selectedTask.status}</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {isAdmin && (
                            <div className="p-6 border-t border-gray-100 bg-gray-50">
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setEditingTask(selectedTask);
                                            setFormData({
                                                title: selectedTask.title,
                                                description: selectedTask.description,
                                                assignedTo: selectedTask.assignedTo,
                                                status: selectedTask.status
                                            });
                                            setShowModal(true);
                                        }}
                                        className="flex-1 flex items-center justify-center py-2.5 px-4 rounded-xl font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition"
                                    >
                                        <Edit size={18} className="mr-2" /> Edit Task
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleDelete(selectedTask.id);
                                        }}
                                        className="flex-none flex items-center justify-center p-3 rounded-xl font-bold bg-white text-red-500 border border-gray-200 hover:bg-red-50 hover:border-red-200 transition"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Create/Edit/Status Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
                        <div
                            className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
                            aria-hidden="true"
                            onClick={() => setShowModal(false)}
                        ></div>

                        <div className="relative inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-lg leading-6 font-bold text-gray-900" id="modal-title">
                                    {editingTask?._isStatusUpdate ? 'Update Status' : (editingTask ? 'Edit Task' : 'Create Task')}
                                </h3>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="bg-white rounded-full p-1 hover:bg-gray-100 text-gray-400 hover:text-gray-500 focus:outline-none transition-colors"
                                >
                                    <span className="sr-only">Close</span>
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                if (editingTask?._isStatusUpdate) {
                                    setLoading(true);
                                    handleStatusUpdate(editingTask.id, formData.status)
                                        .then(() => {
                                            setShowModal(false);
                                            setEditingTask(null);
                                        })
                                        .catch(() => alert('Error updating status'))
                                        .finally(() => setLoading(false));
                                } else {
                                    handleSubmit(e);
                                }
                            }}>
                                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 text-left">
                                    {editingTask?._isStatusUpdate ? (
                                        <div className="space-y-6">
                                            {/* Status Header Block */}
                                            <div className="flex items-center justify-between bg-amber-50 p-4 rounded-xl border border-amber-100 mb-6">
                                                <div>
                                                    <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Current Status</p>
                                                    <p className="font-bold text-amber-900 text-lg">{editingTask.status}</p>
                                                </div>
                                            </div>

                                            {/* Task Details (Read-only) */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="md:col-span-2">
                                                    <p className="text-xs text-gray-500 font-bold mb-1 opacity-75 uppercase tracking-wider">Task Title</p>
                                                    <p className="font-bold text-gray-900 text-lg">{editingTask.title}</p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-gray-500 font-bold mb-1 opacity-75 uppercase tracking-wider">{isAdmin ? 'Assigned To' : 'Assigned By'}</p>
                                                    <p className="font-bold text-gray-900 text-sm">
                                                        {isAdmin
                                                            ? (editingTask.assignedToName || 'Unassigned')
                                                            : (editingTask.assignedByName || 'Admin')
                                                        }
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500 font-bold mb-1 opacity-75 uppercase tracking-wider">Task ID</p>
                                                    <p className="font-mono text-gray-500 text-sm">#TSK{editingTask.id?.substring(0, 3)}</p>
                                                </div>

                                                <div className="md:col-span-2">
                                                    <p className="text-xs text-gray-500 font-bold mb-1 opacity-75 uppercase tracking-wider">Description</p>
                                                    <p className="text-gray-600 text-sm leading-relaxed">{editingTask.description || "No description provided."}</p>
                                                </div>

                                                <div className="md:col-span-2">
                                                    <p className="text-xs text-gray-500 font-bold mb-2 opacity-75 uppercase tracking-wider">Activity History</p>
                                                    <div className="border-l-2 border-gray-100 pl-3 ml-1 space-y-4">
                                                        <div className="relative">
                                                            <div className="absolute -left-[19px] top-1.5 h-2 w-2 rounded-full bg-gray-300"></div>
                                                            <p className="text-xs text-gray-500">Task Created on {new Date(editingTask.createdAt).toLocaleDateString()}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status Update Control */}
                                            <div className="pt-6 border-t border-gray-100">
                                                <FormSelect
                                                    label="Update Status To"
                                                    value={formData.status}
                                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                                    options={[
                                                        { label: 'Pending', value: 'Pending' },
                                                        { label: 'In Progress', value: 'In Progress' },
                                                        { label: 'Completed', value: 'Completed' }
                                                    ]}
                                                    className="mb-0"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <FormInput
                                                label="Title"
                                                placeholder="What needs to be done?"
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                required
                                                className="mb-0"
                                            />
                                            <FormTextarea
                                                label="Description"
                                                placeholder="Provide more details..."
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                className="mb-0"
                                            />
                                            <FormSelect
                                                label="Assign To"
                                                value={formData.assignedTo}
                                                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                                options={users.map(u => ({ label: u.name, value: u.id }))}
                                                required={isAdmin}
                                                className="mb-0"
                                            />
                                        </div>
                                    )}
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                                    <FormButton type="submit" loading={loading} fullWidth={false} className="w-full sm:w-auto sm:ml-3 rounded-lg">
                                        {editingTask?._isStatusUpdate ? 'Update Status' : (editingTask ? 'Update Task' : 'Post Task')}
                                    </FormButton>
                                    <button
                                        type="button"
                                        className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-3 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[60] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen px-4 text-center sm:p-0">
                        <div 
                            className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity" 
                            onClick={() => setShowDeleteModal(false)}
                        ></div>

                        <div className="relative inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full p-8">
                            <div className="absolute top-5 right-5">
                                <button 
                                    onClick={() => setShowDeleteModal(false)}
                                    className="bg-black rounded-full p-1 text-white hover:bg-gray-800 transition-colors"
                                >
                                    <X size={14} strokeWidth={3} />
                                </button>
                            </div>
                            
                            <div className="text-center mt-2">
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">Delete this task?</h3>
                                <p className="text-gray-400 font-medium text-sm mb-8 leading-relaxed">
                                    This action cannot be undone. The task will be permanently removed.
                                </p>
                            </div>

                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 px-6 py-3.5 bg-gray-50 text-gray-900 font-bold rounded-xl hover:bg-gray-100 transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="flex-1 px-6 py-3.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-200 text-sm"
                                >
                                    Delete Task
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Tasks;
