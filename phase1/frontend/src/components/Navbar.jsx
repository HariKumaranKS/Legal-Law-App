import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    // Check if user is logged in
    const isAuthenticated = !!localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/');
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
                            {userRole === 'user' && (
                                <span className="text-sm font-medium text-muted" style={{ marginRight: '0.5rem' }}>Welcome, User</span>
                            )}
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
                                Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
