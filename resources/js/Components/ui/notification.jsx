import React, { useState, useEffect } from 'react';
import { 
    CheckCircleIcon, 
    ExclamationTriangleIcon, 
    InformationCircleIcon, 
    XCircleIcon,
    XMarkIcon 
} from '@heroicons/react/24/outline';

const Notification = ({ type = 'success', message, onClose, autoClose = true, duration = 5000 }) => {
    const [isVisible, setIsVisible] = useState(true);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (autoClose && duration > 0) {
            const timer = setTimeout(() => {
                handleClose();
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [autoClose, duration]);

    const handleClose = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setIsVisible(false);
            if (onClose) onClose();
        }, 300);
    };

    if (!isVisible) return null;

    const getNotificationStyles = () => {
        const baseStyles = "fixed top-4 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-lg border-l-4 p-4 transition-all duration-300 ease-in-out transform";
        
        if (isAnimating) {
            return `${baseStyles} translate-x-full opacity-0`;
        }

        const typeStyles = {
            success: "border-green-500",
            error: "border-red-500", 
            warning: "border-yellow-500",
            info: "border-blue-500"
        };

        return `${baseStyles} ${typeStyles[type]} translate-x-0 opacity-100`;
    };

    const getIcon = () => {
        const iconProps = { className: "h-5 w-5" };
        
        switch (type) {
            case 'success':
                return <CheckCircleIcon {...iconProps} className="h-5 w-5 text-green-500" />;
            case 'error':
                return <XCircleIcon {...iconProps} className="h-5 w-5 text-red-500" />;
            case 'warning':
                return <ExclamationTriangleIcon {...iconProps} className="h-5 w-5 text-yellow-500" />;
            case 'info':
                return <InformationCircleIcon {...iconProps} className="h-5 w-5 text-blue-500" />;
            default:
                return <InformationCircleIcon {...iconProps} className="h-5 w-5 text-blue-500" />;
        }
    };

    const getTextColor = () => {
        const colors = {
            success: "text-green-800",
            error: "text-red-800",
            warning: "text-yellow-800", 
            info: "text-blue-800"
        };
        return colors[type] || colors.info;
    };

    return (
        <div className={getNotificationStyles()}>
            <div className="flex items-start">
                <div className="flex-shrink-0">
                    {getIcon()}
                </div>
                <div className="ml-3 flex-1">
                    <p className={`text-sm font-medium ${getTextColor()}`}>
                        {message}
                    </p>
                </div>
                <div className="ml-4 flex-shrink-0 flex">
                    <button
                        onClick={handleClose}
                        className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors duration-150"
                    >
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Notification;
