import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import authService from '../../../services/authService';
import FormInput from '../../../components/ui/FormInput';
import FormButton from '../../../components/ui/FormButton';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const navigate = useNavigate();

    const validate = () => {
        const newErrors = {};
        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setApiError('');
        try {
            const data = await authService.login({ email, password });
            localStorage.setItem('user', JSON.stringify(data.user));

            if (data.user.role === 'admin') {
                navigate('/admin-dashboard');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            setApiError(err.response?.data?.message || 'Login failed. Please check your credentials.');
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
                <div className="flex w-full md:w-1/2 items-center justify-center bg-white">
                    <div className="w-full max-w-md p-8">
                        <div className="mb-8 text-center md:text-left">
                            <h1 className="text-3xl font-bold mb-2 text-gray-900">Welcome back 👋</h1>
                            <p className="text-gray-500">Log in to manage your tasks and track progress</p>
                        </div>

                        {apiError && (
                            <div className="flex items-center p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50">
                                <span className="mr-2 text-lg">⚠️</span> {apiError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate>
                            <FormInput
                                label="Email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                error={errors.email}
                                required
                            />
                            <FormInput
                                label="Password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                error={errors.password}
                                required
                            />

                            <div className="flex justify-end items-center mb-6">
                                <Link to="#" className="text-sm font-semibold text-red-500 hover:text-red-600 no-underline hover:underline">
                                    Forgot password?
                                </Link>
                            </div>

                            <FormButton type="submit" loading={loading}>
                                Sign in
                            </FormButton>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-8">
                            Don't have an account? <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-500 no-underline hover:underline">Sign up</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
