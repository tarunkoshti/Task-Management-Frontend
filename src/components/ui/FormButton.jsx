import React from 'react';

const FormButton = ({
    children,
    onClick,
    type = 'button',
    loading = false,
    disabled = false,
    className = "",
    variant = "primary",
    fullWidth = true,
    style = {}
}) => {
    const getVariantClasses = () => {
        switch (variant) {
            case 'danger':
                return 'bg-red-500 hover:bg-red-600 focus:ring-red-500 text-white';
            case 'secondary':
                return 'bg-gray-200 hover:bg-gray-300 focus:ring-gray-500 text-gray-800';
            case 'outline':
                return 'bg-transparent border border-indigo-500 text-indigo-600 hover:bg-indigo-50';
            case 'primary':
            default:
                return 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500 text-white';
        }
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={loading || disabled}
            className={`${fullWidth ? 'w-full' : ''} py-2.5 px-4 font-bold rounded-lg shadow-sm transition-all duration-200 
                focus:outline-none focus:ring-2 focus:ring-offset-2 active:transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed
                flex items-center justify-center cursor-pointer ${getVariantClasses()} ${className}`}
            style={{ ...style }}
        >
            {loading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading...
                </>
            ) : children}
        </button>
    );
};

export default FormButton;
