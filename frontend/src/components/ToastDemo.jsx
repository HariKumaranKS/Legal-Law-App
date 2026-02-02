import { useState } from 'react';
import Toast from '../components/Toast';

/**
 * Demo component to test Toast notifications
 * This is for development/testing only
 * 
 * Usage: Import and add to any page to test toasts
 * <ToastDemo />
 */
const ToastDemo = () => {
    const [toasts, setToasts] = useState([]);

    const addToast = (type) => {
        const messages = {
            error: 'An error occurred! Please try again.',
            warning: 'Your session has expired. Please refresh the page to login again.',
            success: 'Operation completed successfully!',
            info: 'New updates are available.'
        };

        const newToast = {
            id: Date.now(),
            type,
            message: messages[type]
        };

        setToasts(prev => [...prev, newToast]);
    };

    const removeToast = (id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 10000,
            background: 'white',
            padding: '1rem',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb'
        }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem', fontWeight: 'bold' }}>
                Toast Demo
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button
                    onClick={() => addToast('error')}
                    style={{
                        padding: '0.5rem',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                    }}
                >
                    Show Error
                </button>
                <button
                    onClick={() => addToast('warning')}
                    style={{
                        padding: '0.5rem',
                        background: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                    }}
                >
                    Show Warning (Session)
                </button>
                <button
                    onClick={() => addToast('success')}
                    style={{
                        padding: '0.5rem',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                    }}
                >
                    Show Success
                </button>
                <button
                    onClick={() => addToast('info')}
                    style={{
                        padding: '0.5rem',
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                    }}
                >
                    Show Info
                </button>
            </div>

            {/* Render all active toasts */}
            {toasts.map((toast, index) => (
                <div key={toast.id} style={{ position: 'relative', bottom: `${index * 100}px` }}>
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => removeToast(toast.id)}
                        duration={5000}
                    />
                </div>
            ))}
        </div>
    );
};

export default ToastDemo;
