import React, { useState, useEffect } from 'react';
import {
    Plus, Edit, Trash2, Search, Menu, List, TrendingUp, User, X
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';

import Table from '../../components/ui/Table';
import taskService from '../../services/taskService';
import userService from '../../services/userService';
import FormInput from '../../components/ui/FormInput';
import FormSelect from '../../components/ui/FormSelect';
import FormTextarea from '../../components/ui/FormTextarea';
import FormButton from '../../components/ui/FormButton';

const Dashboard = () => {
    const { toggleSidebar } = useOutletContext();

    const [tasks, setTasks] = useState([]);
    const [users, setUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedTo: '',
        status: 'Pending'
    });

    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setFetchLoading(true);
        try {
            if (isAdmin) {
                const [tasksData, usersData] = await Promise.all([
                    taskService.getAllTasks(),
                    userService.getUsers()
                ]);
                setTasks(tasksData || []);
                setUsers(usersData || []);
            } else {
                const data = await taskService.getMyTasks();
                setTasks(data || []);
            }
        } catch (err) {
            console.error('Error loading dashboard data:', err);
        } finally {
            setFetchLoading(false);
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
            loadData();
        } catch (err) {
            alert('Error saving task');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (task) => {
        setTaskToDelete(task);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!taskToDelete) return;
        setLoading(true);
        try {
            await taskService.deleteTask(taskToDelete.id);
            setDeleteModalOpen(false);
            setTaskToDelete(null);
            loadData();
        } catch (err) {
            alert('Error deleting task');
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'Pending').length,
        inProgress: tasks.filter(t => t.status === 'In Progress').length,
        completed: tasks.filter(t => t.status === 'Completed').length,
    };

    const tableHeaders = isAdmin
        ? ['ID', 'TITLE', 'ASSIGNED TO', 'STATUS', 'CREATED AT', { label: 'ACTIONS', align: 'center' }]
        : ['ID', 'TASK TITLE', 'STATUS', 'CREATED AT', { label: 'UPDATE STATUS', align: 'center' }];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
            case 'Completed': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
            case 'In Progress': return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };
            default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
        }
    };

    const renderRow = (task) => (
        <>
            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                #TSK{task.id?.substring(0, 3)}
            </td>
            <td className="px-6 py-4">
                <div className="text-sm font-bold text-gray-900">{task.title}</div>
                <div className="text-xs text-gray-500 truncate mt-1 max-w-[200px]">
                    {task.description || 'No description'}
                </div>
            </td>

            {isAdmin && (
                <td className="px-6 py-4 text-sm text-gray-900">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
                        {task.assignedToName || 'Unassigned'}
                    </span>
                </td>
            )}

            <td className="px-6 py-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${task.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    task.status === 'In Progress' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                    {task.status}
                </span>
            </td>

            <td className="px-6 py-4 text-sm text-gray-500">
                {new Date(task.createdAt).toLocaleDateString()}
            </td>

            <td className="px-6 py-4 text-center">
                {isAdmin ? (
                    <div className="flex justify-center space-x-2">
                        <button
                            className="p-2 rounded-full text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingTask(task);
                                setFormData({
                                    title: task.title || '',
                                    description: task.description || '',
                                    assignedTo: task.assignedTo || '',
                                    status: task.status || 'Pending'
                                });
                                setShowModal(true);
                            }}
                        >
                            <Edit size={16} />
                        </button>
                        <button
                            className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(task);
                            }}
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="flex justify-center space-x-2">
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setEditingTask({ ...task, _isStatusUpdate: true });
                                setFormData({ status: task.status });
                                setShowModal(true);
                            }}
                            className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-bold shadow-sm hover:bg-gray-50 text-gray-700 transition-colors"
                        >
                            Update Status
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); setSelectedTask(task); }}
                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg shadow-sm text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            View
                        </button>
                    </div>
                )}
            </td>
        </>
    );

    if (fetchLoading) return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="animate-spin h-10 w-10 text-indigo-600 border-4 border-current border-t-transparent rounded-full" role="status">
                <span className="sr-only">Loading...</span>
            </div>
        </div>
    );

    return (
        <div className="bg-gray-50 min-h-screen text-gray-900">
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
                            placeholder="Search tasks, stats, or team members..."
                        />
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 lg:px-8">
                <h2 className="font-bold text-gray-900 mb-8 text-2xl tracking-tight">Dashboard Overview</h2>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
                    {[
                        { title: 'Total Tasks', sub: 'All tasks created so far', value: stats.total, color: '#3b82f6', bg: 'bg-blue-50', text: 'text-blue-600' },
                        { title: 'Pending Tasks', sub: 'Tasks waiting to be started', value: stats.pending, color: '#f59e0b', bg: 'bg-amber-50', text: 'text-amber-600' },
                        { title: 'In Progress Tasks', sub: 'Tasks currently being worked on', value: stats.inProgress, color: '#8b5cf6', bg: 'bg-violet-50', text: 'text-violet-600' },
                        { title: 'Completed Tasks', sub: 'Tasks finished successfully', value: stats.completed, color: '#10b981', bg: 'bg-emerald-50', text: 'text-emerald-600' }
                    ].map((stat, i) => (
                        <div className="h-full" key={i}>
                            <div className="bg-white shadow-sm rounded-xl h-full relative overflow-hidden transition-transform hover:scale-[1.02] duration-300"
                                style={{ borderLeft: `4px solid ${stat.color}` }}>
                                <div className="p-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h6 className="text-gray-500 font-bold mb-1 text-xs tracking-wider uppercase">{stat.title}</h6>
                                            <p className="text-gray-400 text-xs mb-0 font-medium">{stat.sub}</p>
                                        </div>
                                        <div className={`p-2 rounded-lg ${stat.bg}`}>
                                            <TrendingUp size={20} className={stat.text} />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h1 className="font-bold mb-0 text-4xl text-slate-800">{stat.value}</h1>
                                    </div>
                                </div>
                                <div className="absolute bottom-0 left-0 w-full h-10 opacity-80 pointer-events-none">
                                    <div className="w-full h-full" style={{
                                        backgroundImage: `repeating-linear-gradient(90deg, ${stat.color}, ${stat.color} 2px, transparent 2px, transparent 6px)`,
                                        maskImage: 'linear-gradient(to top, black, transparent)',
                                        WebkitMaskImage: 'linear-gradient(to top, black, transparent)'
                                    }}></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <h5 className="font-bold text-gray-800 mb-6 text-xl">Quick actions</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                    <div>
                        <div className="border-0 shadow-sm rounded-2xl p-6 bg-white cursor-pointer h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group"
                            onClick={() => navigate('/tasks')}>
                            <div className="flex items-center">
                                <div className="bg-indigo-50 text-indigo-600 p-4 rounded-xl mr-5 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                    <List size={28} strokeWidth={2.5} />
                                </div>
                                <div className="flex-grow">
                                    <h5 className="font-bold mb-1 text-gray-900">All tasks</h5>
                                    <p className="text-gray-500 text-sm mb-0">View and manage all posted tasks</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {isAdmin && (
                        <div>
                            <div className="border-0 shadow-sm rounded-2xl p-6 bg-white cursor-pointer h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 group"
                                onClick={() => { setEditingTask(null); setFormData({ title: '', description: '', assignedTo: '', status: 'Pending' }); setShowModal(true); }}>
                                <div className="flex items-center">
                                    <div className="bg-indigo-50 text-indigo-600 p-4 rounded-xl mr-5 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                        <Plus size={28} strokeWidth={2.5} />
                                    </div>
                                    <div className="flex-grow">
                                        <h5 className="font-bold mb-1 text-gray-900">Create Task</h5>
                                        <p className="text-gray-500 text-sm mb-0">Create new task and post</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {!isAdmin && (
                    <div className="bg-white shadow-sm rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h5 className="font-bold mb-0 text-gray-900 text-lg">Task Pipeline</h5>
                        </div>
                        <div className="p-0">
                            <Table
                                headers={tableHeaders}
                                data={tasks}
                                renderRow={renderRow}
                                onRowClick={setSelectedTask}
                                selectedId={selectedTask?.id}
                            />
                            {tasks.length === 0 && (
                                <div className="text-center py-12">
                                    <p className="text-gray-400 font-medium">No tasks available in your pipeline.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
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
                                            handleDelete(selectedTask);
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

            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">

                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
                            aria-hidden="true"
                            onClick={() => setShowModal(false)}
                        ></div>

                        {/* Modal Panel */}
                        <div className="relative inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 border-b border-gray-100 flex justify-between items-center">
                                <h3 className="text-lg leading-6 font-bold text-gray-900" id="modal-title">
                                    {editingTask ? 'Edit Task' : 'Create Task'}
                                </h3>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="bg-white rounded-full p-1 hover:bg-gray-100 text-gray-400 hover:text-gray-500 focus:outline-none transition-colors"
                                >
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                if (editingTask?._isStatusUpdate) {
                                    setLoading(true);
                                    taskService.updateStatus(editingTask.id, formData.status)
                                        .then(() => {
                                            setShowModal(false);
                                            setEditingTask(null);
                                            loadData();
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
                                            <div className={`flex items-center justify-between p-4 rounded-xl border mb-6 ${getStatusColor(editingTask.status).bg} ${getStatusColor(editingTask.status).border}`}>
                                                <div>
                                                    <p className={`text-xs font-bold uppercase tracking-wider mb-1 opacity-75 ${getStatusColor(editingTask.status).text}`}>Current Status</p>
                                                    <p className={`font-bold text-lg ${getStatusColor(editingTask.status).text}`}>{editingTask.status}</p>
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
                                            <FormSelect
                                                label="Status"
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
                                    )}
                                </div>
                                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                                    <FormButton type="submit" loading={loading} fullWidth={false} className="w-full sm:w-auto sm:ml-3 rounded-lg">
                                        {editingTask?._isStatusUpdate ? 'Update Status' : (editingTask ? 'Update Task' : 'Add Task')}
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
            {deleteModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
                        <div
                            className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
                            aria-hidden="true"
                            onClick={() => setDeleteModalOpen(false)}
                        ></div>

                        <div className="relative inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
                            <div className="absolute top-0 right-0 pt-4 pr-4">
                                <button
                                    type="button"
                                    className="bg-white rounded-full p-1 text-gray-400 hover:text-gray-500 focus:outline-none"
                                    onClick={() => setDeleteModalOpen(false)}
                                >
                                    <span className="sr-only">Close</span>
                                    <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="sm:flex sm:items-start justify-center text-center">
                                    <div className="mt-3 sm:mt-0 sm:text-center w-full">
                                        <h3 className="text-xl leading-6 font-bold text-gray-900 mb-2" id="modal-title">
                                            Delete this task?
                                        </h3>
                                        <div className="mt-2">
                                            <p className="text-sm text-gray-500">
                                                This action cannot be undone. The task will be permanently removed.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 py-3 sm:px-6 sm:flex sm:flex-row gap-3 justify-center mb-4">
                                <button
                                    type="button"
                                    className="mt-3 w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-gray-100 text-base font-medium text-gray-900 hover:bg-gray-200 focus:outline-none sm:mt-0 sm:w-auto sm:text-sm"
                                    onClick={() => setDeleteModalOpen(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:w-auto sm:text-sm"
                                    onClick={confirmDelete}
                                    disabled={loading}
                                >
                                    {loading ? 'Deleting...' : 'Delete Task'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
