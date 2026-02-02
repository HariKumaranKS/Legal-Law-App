import { useEffect } from 'react';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const getTypeStyles = () => {
        switch (type) {
            case 'error':
                return {
                    background: '#ef4444',
                    borderColor: '#dc2626'
                };
            case 'warning':
                return {
                    background: '#f59e0b',
                    borderColor: '#d97706'
                };
            case 'success':
                return {
                    background: '#10b981',
                    borderColor: '#059669'
                };
            default:
                return {
                    background: '#3b82f6',
                    borderColor: '#2563eb'
                };
        }
    };

    const typeStyles = getTypeStyles();

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '20px',
                left: '20px',
                zIndex: 9999,
                minWidth: '300px',
                maxWidth: '400px',
                padding: '1rem 1.25rem',
                background: typeStyles.background,
                color: 'white',
                borderRadius: '8px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
                border: `2px solid ${typeStyles.borderColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                animation: 'slideInLeft 0.3s ease-out'
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                <div style={{ fontSize: '1.25rem' }}>
                    {type === 'error' && '⚠️'}
                    {type === 'warning' && '⏰'}
                    {type === 'success' && '✅'}
                    {type === 'info' && 'ℹ️'}
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500, lineHeight: '1.4' }}>
                    {message}
                </div>
            </div>
            <button
                onClick={onClose}
                style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    color: 'white',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.2)'}
            >
                ×
            </button>
            <style>
                {`
                    @keyframes slideInLeft {
                        from {
                            transform: translateX(-100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }
                `}
            </style>
        </div>
    );
};

export default Toast;
