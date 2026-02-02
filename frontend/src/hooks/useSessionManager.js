import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const useSessionManager = () => {
    const navigate = useNavigate();
    const [showSessionExpiredToast, setShowSessionExpiredToast] = useState(false);
    const [sessionExpired, setSessionExpired] = useState(false);

    useEffect(() => {
        // Check if session was marked as expired
        const wasExpired = sessionStorage.getItem('sessionExpired');
        if (wasExpired === 'true') {
            setShowSessionExpiredToast(true);
            setSessionExpired(true);
        }

        // Listen for storage events (session expiry from other tabs/windows)
        const handleStorageChange = (e) => {
            if (e.key === 'token' && !e.newValue && e.oldValue) {
                // Token was removed
                handleSessionExpiry();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        // Check for page refresh after session expiry
        const handleBeforeUnload = () => {
            if (sessionExpired) {
                // Clear everything on refresh after expiry
                localStorage.clear();
                sessionStorage.clear();
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [sessionExpired]);

    const handleSessionExpiry = () => {
        // Mark session as expired
        sessionStorage.setItem('sessionExpired', 'true');
        setShowSessionExpiredToast(true);
        setSessionExpired(true);

        // Don't clear localStorage yet - wait for refresh
        // This allows the toast to show before redirect
    };

    const handleToastClose = () => {
        setShowSessionExpiredToast(false);
    };

    const handleRefreshAfterExpiry = () => {
        // This is called when user refreshes after seeing the toast
        localStorage.clear();
        sessionStorage.clear();
        navigate('/login');
    };

    return {
        showSessionExpiredToast,
        sessionExpired,
        handleSessionExpiry,
        handleToastClose,
        handleRefreshAfterExpiry
    };
};

export default useSessionManager;
