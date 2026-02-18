import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Login from './views/Authentication/Login';
import Register from './views/Authentication/Register/Index';
import RoleSelection from './views/Authentication/RoleSelection';
import Dashboard from './views/Home/Dashboard';
import Tasks from './views/Tasks/Tasks';
import MainLayout from './components/Layout/MainLayout';

const PublicRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (user) {
    return user.role === 'admin' ? <Navigate to="/admin-dashboard" /> : <Navigate to="/dashboard" />;
  }
  return children || <Outlet />;
};

const ProtectedRoute = ({ allowedRole }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (!user) return <Navigate to="/login" />;

  if (allowedRole && user.role !== allowedRole) {
    return user.role === 'admin' ? <Navigate to="/admin-dashboard" /> : <Navigate to="/dashboard" />;
  }

  return <MainLayout />;
};


function App() {
  return (
    <Router>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/role-selection" element={<RoleSelection />} />

        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/tasks" element={<Tasks />} />
        </Route>

        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/admin-dashboard" element={<Dashboard />} />
        </Route>

        <Route element={<ProtectedRoute allowedRole="user" />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
