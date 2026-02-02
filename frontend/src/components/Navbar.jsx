import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Toast from './Toast';

const Navbar = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [userData, setUserData] = useState(null);
    const [showSessionExpiredToast, setShowSessionExpiredToast] = useState(false);

    // Check if user is logged in
    const isAuthenticated = !!localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    // Check for session expiry on mount
    useEffect(() => {
        const wasExpired = sessionStorage.getItem('sessionExpired');
        if (wasExpired === 'true') {
            setShowSessionExpiredToast(true);
        }

        // Listen for beforeunload to logout if session expired
        const handleBeforeUnload = () => {
            if (sessionStorage.getItem('sessionExpired') === 'true') {
                localStorage.clear();
                sessionStorage.clear();
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    // Fetch user data when authenticated
    useEffect(() => {
        const fetchUserData = async () => {
            const token = localStorage.getItem('token');
            if (!token || !isAuthenticated) return;

            try {
                const response = await axios.get('http://localhost:5000/api/dashboard/user', {
                    headers: { 'x-auth-token': token }
                });
                setUserData(response.data);
            } catch (error) {
                console.error('Error fetching user data:', error);
                // If token is invalid (session expired)
                if (error.response && error.response.status === 401) {
                    // Mark session as expired
                    sessionStorage.setItem('sessionExpired', 'true');
                    setShowSessionExpiredToast(true);
                    // Don't clear localStorage yet - wait for refresh
                }
            }
        };

        if (isAuthenticated) {
            fetchUserData();
        }
    }, [isAuthenticated, navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('firmName');
        sessionStorage.removeItem('sessionExpired');
        setUserData(null);
        navigate('/');
    };

    const handleToastClose = () => {
        setShowSessionExpiredToast(false);
    };

    return (
        <nav className="navbar" style={{
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)',
            padding: '1rem 0',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <div className="flex justify-between items-center w-full px-100">
                <Link to="/" className="logo" style={{
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                    Legal<span>Bot</span>
                </Link>

                <div className="flex gap-4 items-center">

                    {!isAuthenticated ? (
                        <>
                            <Link to="/" className="text-sm font-medium text-muted hover:text-main">Home</Link>
                            <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
                                Login
                            </Link>
                        </>
                    ) : (
                        <>
                            {userRole === 'firm' && (
                                <Link to="/dashboard" className="text-sm font-medium text-muted hover:text-main">Firm Dashboard</Link>
                            )}

                            {/* User Info Display */}
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.5rem 1rem',
                                background: 'var(--bg-muted)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border)'
                            }}>
                                <div style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    background: 'var(--primary)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.875rem',
                                    fontWeight: 'bold'
                                }}>
                                    {userData?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="text-sm font-medium" style={{ color: 'var(--text-main)', lineHeight: '1.2' }}>
                                        {userData?.name || 'User'}
                                    </span>
                                    {userRole === 'firm' && userData?.firmName && (
                                        <span className="text-xs text-muted" style={{ lineHeight: '1.2' }}>
                                            {userData.firmName}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Session Expired Toast */}
            {showSessionExpiredToast && (
                <Toast
                    message="Your session has expired. Please refresh the page to login again."
                    type="warning"
                    onClose={handleToastClose}
                    duration={0}
                />
            )}
        </nav>
    );
};

export default Navbar;
