import React from 'react';

const FormSelect = ({
    label,
    name,
    value,
    onChange,
    options = [],
    error,
    required = false,
    labelClass = "text-sm font-medium text-gray-500"
}) => {
    return (
        <div className="mb-4">
            {label && (
                <label className={`block mb-2 ${labelClass}`}>
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <div className="relative">
                <select
                    name={name}
                    className={`w-full px-4 py-2 text-base border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white cursor-pointer ${error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300'
                        }`}
                    value={value}
                    onChange={onChange}
                    required={required}
                >
                    <option value="">Select {label}</option>
                    {options.map((opt, i) => (
                        <option key={i} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                </div>
            </div>
            {error && <div className="mt-1 text-sm text-red-500">{error}</div>}
        </div>
    );
};

export default FormSelect;
