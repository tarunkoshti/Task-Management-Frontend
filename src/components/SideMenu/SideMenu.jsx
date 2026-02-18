import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, LogOut, X } from 'lucide-react';
import authService from '../../services/authService';

const SideMenu = ({ isOpen, onClose }) => {
    const user = JSON.parse(localStorage.getItem('user'));

    const dashboardPath = user?.role === 'admin' ? '/admin-dashboard' : '/dashboard';

    const handleLogout = () => {
        authService.logout();
    };

    return (
        <div className={`sidebar fixed inset-y-0 left-0 z-50 w-64 flex flex-col h-full bg-white shadow-sm transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
            <div className="p-6 mb-2 flex items-center justify-between">
                <div className="flex items-center">
                    <h4 className="font-bold mb-0 text-gray-900 tracking-tight text-xl">Task Management</h4>
                </div>
                <button
                    className="lg:hidden rounded-full p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
                    onClick={onClose}
                >
                    <X size={20} />
                </button>
            </div>

            <div className="flex-grow px-4 py-4 space-y-2">
                <div className="text-gray-500 text-xs font-bold px-4 mb-4 opacity-50 tracking-wider">MENU</div>
                <NavLink
                    to={dashboardPath}
                    onClick={() => window.innerWidth < 992 && onClose()}
                    className={({ isActive }) => `flex items-center p-3 rounded-xl font-medium transition-all duration-200 ${isActive
                        ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-md shadow-indigo-200'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
                        }`}
                >
                    <LayoutDashboard size={20} className="mr-3" />
                    Dashboard
                </NavLink>

                {user?.role === 'admin' && (
                    <NavLink
                        to="/tasks"
                        onClick={() => window.innerWidth < 992 && onClose()}
                        className={({ isActive }) => `flex items-center p-3 rounded-xl font-medium transition-all duration-200 ${isActive
                            ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-md shadow-indigo-200'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-indigo-600'
                            }`}
                    >
                        <CheckSquare size={20} className="mr-3" />
                        Tasks
                    </NavLink>
                )}
            </div>

            <div className="p-4 mt-auto">
                <button
                    onClick={handleLogout}
                    className="flex items-center w-full p-3 text-red-500 font-medium hover:bg-red-50 rounded-xl transition-colors duration-200"
                >
                    <LogOut size={20} className="mr-3" />
                    Logout
                </button>
            </div>
        </div>
    );
};

export default SideMenu;
