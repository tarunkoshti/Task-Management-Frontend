import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import FormInput from '../../../components/ui/FormInput';
import FormButton from '../../../components/ui/FormButton';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        // Clear error when user types
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Full name is required';
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'Name must be at least 3 characters';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        localStorage.setItem('tempUser', JSON.stringify(formData));
        setTimeout(() => {
            navigate('/role-selection');
        }, 500); // Small delay for UX
    };

    return (
        <div className="min-h-screen w-full text-gray-900">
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
                            <h1 className="text-3xl font-bold mb-2">Create your account</h1>
                            <p className="text-gray-500">Get start with task management in seconds.</p>
                        </div>

                        <form onSubmit={handleSubmit} noValidate>
                            <FormInput
                                label="Full Name"
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                error={errors.name}
                                required
                            />
                            <FormInput
                                label="Email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                error={errors.email}
                                required
                            />
                            <FormInput
                                label="Password"
                                type="password"
                                name="password"
                                placeholder="Enter password"
                                value={formData.password}
                                onChange={handleChange}
                                error={errors.password}
                                required
                            />


                            <FormButton type="submit" loading={loading}>
                                Continue
                            </FormButton>
                        </form>

                        <p className="text-center text-sm text-gray-500 mt-8">
                            Already have an account? <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-500 no-underline hover:underline">Sign in</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
