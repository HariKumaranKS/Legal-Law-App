import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Signup = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'user', firmName: '' });
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/register', formData);
            setMsg(res.data.msg);
            setError('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Registration failed');
            setMsg('');
        }
    };

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh' }}>
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Create Account</h2>
                {msg && <div style={{ color: 'green', marginBottom: '1rem', padding: '0.5rem', background: '#dcfce7', borderRadius: '4px' }}>{msg}</div>}
                {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

                {!msg && (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label style={{ fontSize: '0.9rem', fontWeight: '500' }}>Full Name <span style={{ color: 'red' }}>*</span></label>
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label style={{ fontSize: '0.9rem', fontWeight: '500' }}>Email Address <span style={{ color: 'red' }}>*</span></label>
                            <input
                                type="email"
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label style={{ fontSize: '0.9rem', fontWeight: '500' }}>Password <span style={{ color: 'red' }}>*</span></label>
                            <input
                                type="password"
                                placeholder="Password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-accent">Register</button>
                    </form>
                )}
                <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                    Already have an account? <Link to="/login" style={{ color: 'var(--accent)' }}>Sign In</Link>
                </div>
            </div>
        </div>
    );
};

export default Signup;
