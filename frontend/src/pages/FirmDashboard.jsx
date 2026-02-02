import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import MockTrial from '../components/MockTrial';
import FirmChatbot from '../components/FirmChatbot';

const FirmDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard'); // dashboard, documents, mock-trial, chatbot

    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            const role = localStorage.getItem('role');
            if (role !== 'firm') {
                navigate('/');
                return;
            }

            try {
                // Fetch both stats and user data
                const [statsRes, userRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/dashboard/stats', {
                        headers: { 'x-auth-token': token }
                    }),
                    axios.get('http://localhost:5000/api/dashboard/user', {
                        headers: { 'x-auth-token': token }
                    })
                ]);

                setStats(statsRes.data);
                setUserData(userRes.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                if (err.response && err.response.status === 401) {
                    // Session expired - mark it but don't clear yet
                    sessionStorage.setItem('sessionExpired', 'true');
                    // The Navbar will show the toast
                    // User needs to refresh to complete logout
                }
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    if (loading) return <div className="p-8">Loading Dashboard...</div>;

    const renderContent = () => {
        const firmName = userData?.firmName || localStorage.getItem('firmName') || 'Unknown Firm';
        switch (activeTab) {
            case 'mock-trial':
                return <MockTrial tenantId={firmName} />;
            case 'chatbot':
                return (
                    <div style={{ height: 'calc(100vh - 140px)' }}>
                        <h2 className="text-2xl font-bold mb-4">Firm Legal Assistant</h2>
                        <FirmChatbot />
                    </div>
                );
            case 'dashboard':
            default:
                return (
                    <>
                        <div className="top-bar flex justify-between items-center mb-8">
                            <div>
                                <h1 style={{ fontSize: '1.75rem' }}>Firm Overview</h1>
                                <p className="text-muted">Welcome back, {userData?.name || 'User'}</p>
                            </div>
                            <button className="btn btn-primary">+ New Case</button>
                        </div>

                        {/* Stats Grid */}
                        <div className="stats-grid grid grid-cols-4 gap-6 mb-8">
                            <div className="stat-card card">
                                <span className="text-muted text-sm">Total Documents</span>
                                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)' }}>{stats?.documents || 0}</span>
                            </div>
                            <div className="stat-card card">
                                <span className="text-muted text-sm">Active Research</span>
                                <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)' }}>{stats?.activeResearch || 0}</span>
                            </div>
                        </div>

                        {/* Upload Area */}
                        <div className="card">
                            <h3 style={{ marginBottom: '1rem' }}>Quick Upload</h3>
                            <div style={{
                                border: '2px dashed var(--border)',
                                borderRadius: 'var(--radius-md)',
                                padding: '2rem',
                                textAlign: 'center',
                                background: '#f8fafc',
                                cursor: 'pointer'
                            }}>
                                <p className="text-muted">Drag & drop legal PDFs here to embed into the vector database.</p>
                            </div>
                        </div>
                    </>
                );
        }
    };

    return (
        <div className="dashboard-container" style={{ display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - 70px)' }}>

            {/* Sidebar */}
            <aside className="sidebar" style={{
                background: 'var(--primary)',
                color: '#cbd5e1',
                display: 'flex',
                flexDirection: 'column',
                borderRight: '1px solid var(--primary-light)'
            }}>
                <div className="sidebar-header" style={{
                    padding: '1.5rem',
                    color: 'white',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}>
                    FIRM PORTAL
                </div>
                <nav className="nav-links" style={{ padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                            background: activeTab === 'dashboard' ? 'rgba(255,255,255,0.1)' : 'transparent',
                            color: activeTab === 'dashboard' ? 'white' : '#94a3b8',
                            borderRadius: '8px', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left'
                        }}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab('chatbot')}
                        className={`nav-item ${activeTab === 'chatbot' ? 'active' : ''}`}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                            background: activeTab === 'chatbot' ? 'rgba(255,255,255,0.1)' : 'transparent',
                            color: activeTab === 'chatbot' ? 'white' : '#94a3b8',
                            borderRadius: '8px', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left'
                        }}
                    >
                        AI Assistant
                    </button>
                    <button
                        onClick={() => setActiveTab('mock-trial')}
                        className={`nav-item ${activeTab === 'mock-trial' ? 'active' : ''}`}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                            background: activeTab === 'mock-trial' ? 'rgba(255,255,255,0.1)' : 'transparent',
                            color: activeTab === 'mock-trial' ? 'white' : '#94a3b8',
                            borderRadius: '8px', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left'
                        }}
                    >
                        Mock Trial
                    </button>
                    <button
                        onClick={() => setActiveTab('documents')}
                        className={`nav-item ${activeTab === 'documents' ? 'active' : ''}`}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                            background: activeTab === 'documents' ? 'rgba(255,255,255,0.1)' : 'transparent',
                            color: activeTab === 'documents' ? 'white' : '#94a3b8',
                            borderRadius: '8px', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left'
                        }}
                    >
                        Documents
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="main-content" style={{ padding: '2rem', background: '#f8fafc', overflowY: 'auto' }}>
                {renderContent()}
            </main>
        </div>
    );
};

export default FirmDashboard;
