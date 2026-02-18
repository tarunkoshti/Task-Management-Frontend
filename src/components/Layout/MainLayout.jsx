import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import SideMenu from '../SideMenu/SideMenu';

const MainLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => setIsSidebarOpen(false);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <SideMenu isOpen={isSidebarOpen} onClose={closeSidebar} />

            <div
                className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 lg:hidden ${isSidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                    }`}
                onClick={closeSidebar}
            ></div>

            <div className="flex-1 transition-all duration-300 lg:ml-64 flex flex-col min-h-screen">
                <Outlet context={{ toggleSidebar }} />
            </div>
        </div>
    );
};

export default MainLayout;

