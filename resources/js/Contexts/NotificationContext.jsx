import React, { createContext, useContext, useState, useCallback } from 'react';
import Notification from '@/Components/ui/notification';

const NotificationContext = createContext();

export const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = useCallback((type, message, options = {}) => {
        const id = Date.now() + Math.random();
        const notification = {
            id,
            type,
            message,
            ...options
        };

        setNotifications(prev => [...prev, notification]);

        // Auto-remove notification after duration
        const duration = options.duration || 5000;
        if (options.autoClose !== false) {
            setTimeout(() => {
                removeNotification(id);
            }, duration);
        }

        return id;
    }, []);

    const removeNotification = useCallback((id) => {
        setNotifications(prev => prev.filter(notification => notification.id !== id));
    }, []);

    const clearAllNotifications = useCallback(() => {
        setNotifications([]);
    }, []);

    // Convenience methods
    const success = useCallback((message, options) => addNotification('success', message, options), [addNotification]);
    const error = useCallback((message, options) => addNotification('error', message, options), [addNotification]);
    const warning = useCallback((message, options) => addNotification('warning', message, options), [addNotification]);
    const info = useCallback((message, options) => addNotification('info', message, options), [addNotification]);

    const value = {
        notifications,
        addNotification,
        removeNotification,
        clearAllNotifications,
        success,
        error,
        warning,
        info
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
            {/* Render notifications */}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {notifications.map((notification) => (
                    <Notification
                        key={notification.id}
                        type={notification.type}
                        message={notification.message}
                        onClose={() => removeNotification(notification.id)}
                        autoClose={notification.autoClose}
                        duration={notification.duration}
                    />
                ))}
            </div>
        </NotificationContext.Provider>
    );
};
