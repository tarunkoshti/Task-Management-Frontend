import React from 'react';

const FormInput = ({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder,
    error,
    required = false,
    className = "",
    labelClass = "text-sm font-medium text-gray-500"
}) => {
    return (
        <div className={`mb-4 ${className}`}>
            {label && (
                <label className={`block mb-2 ${labelClass}`}>
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <input
                type={type}
                name={name}
                className={`w-full px-4 py-2 text-base border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
                    }`}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
            />
            {error && <div className="mt-1 text-sm text-red-500">{error}</div>}
        </div>
    );
};

export default FormInput;
