import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

const RoleSelection = () => {
    const [selectedRole, setSelectedRole] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleFinishSignup = async (role) => {
        const roleToUse = role || selectedRole;
        if (!roleToUse) return;

        setLoading(true);
        const tempUser = JSON.parse(localStorage.getItem('tempUser'));

        if (!tempUser) {
            navigate('/register');
            return;
        }

        try {
            const data = await authService.signup({
                ...tempUser,
                role: roleToUse
            });

            localStorage.removeItem('tempUser');
            localStorage.setItem('user', JSON.stringify(data.user));

            if (roleToUse === 'admin') {
                navigate('/admin-dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full">
            <div className="flex h-screen">
                <div className="hidden md:flex md:w-1/2 items-center justify-center bg-gray-50 overflow-hidden">
                    <img
                        src="/images/Task-mang-signin.png"
                        alt="Task Management"
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="flex w-full md:w-1/2 items-center justify-center bg-white p-4">
                    <div className="w-full max-w-md">
                        <div className="mb-10 text-center md:text-left">
                            <h1 className="text-3xl font-bold mb-2">Choose Your Role</h1>
                            <p className="text-gray-500">Select how you want to use the dashboard</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mb-10">
                            <div className="h-full">
                                <div
                                    className={`h-full p-5 border-2 rounded-[2rem] cursor-pointer transition-all duration-300 flex flex-col justify-between ${selectedRole === 'admin'
                                        ? 'border-indigo-600 bg-white shadow-lg ring-1 ring-indigo-600'
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                        }`}
                                    onClick={() => setSelectedRole('admin')}
                                >
                                    <div>
                                        <h2 className="text-2xl font-bold text-indigo-600 mb-3">Admin</h2>
                                        <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                                            Create, assign, and manage tasks across all users.
                                        </p>
                                        <ul className="space-y-2 mb-6">
                                            {[
                                                'Create, edit, and delete tasks',
                                                'Assign tasks to users',
                                                'View all tasks and users'
                                            ].map((item, i) => (
                                                <li key={i} className="flex items-start text-gray-500 text-sm">
                                                    <span className="mr-2 mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400"></span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleFinishSignup('admin');
                                        }}
                                        disabled={loading}
                                        className={`w-full py-2.5 px-4 rounded-xl font-medium transition-colors ${selectedRole === 'admin'
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200'
                                            : 'bg-indigo-600 text-white hover:bg-indigo-700 opacity-90'
                                            }`}
                                    >
                                        Continue as Admin
                                    </button>
                                </div>
                            </div>

                            <div className="h-full">
                                <div
                                    className={`h-full p-5 border-2 rounded-[2rem] cursor-pointer transition-all duration-300 flex flex-col justify-between ${selectedRole === 'user'
                                        ? 'border-indigo-600 bg-white shadow-lg ring-1 ring-indigo-600'
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                        }`}
                                    onClick={() => setSelectedRole('user')}
                                >
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900 mb-3">User</h2>
                                        <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                                            View and manage tasks assigned to you.
                                        </p>
                                        <ul className="space-y-2 mb-6">
                                            {[
                                                'View assigned tasks',
                                                'Update task status',
                                                'Track your progress'
                                            ].map((item, i) => (
                                                <li key={i} className="flex items-start text-gray-500 text-sm">
                                                    <span className="mr-2 mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400"></span>
                                                    {item}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleFinishSignup('user');
                                        }}
                                        disabled={loading}
                                        className="w-full py-2.5 px-4 rounded-xl font-medium bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors"
                                    >
                                        Continue as User
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoleSelection;
