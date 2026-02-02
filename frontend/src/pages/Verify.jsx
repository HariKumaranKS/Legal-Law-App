import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const Verify = () => {
    const { token } = useParams();
    const [status, setStatus] = useState('Verifying...');

    useEffect(() => {
        const verifyEmail = async () => {
            try {
                await axios.post('http://localhost:5000/api/auth/verify', { token });
                setStatus('Email Verified Successfully! You can now login.');
            } catch (err) {
                setStatus(err.response?.data?.msg || 'Verification failed. Invalid or expired token.');
            }
        };

        if (token) verifyEmail();
    }, [token]);

    return (
        <div className="flex justify-center items-center" style={{ minHeight: '80vh' }}>
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>Account Verification</h2>
                <p style={{ marginTop: '1rem', color: status.includes('Success') ? 'green' : 'red' }}>
                    {status}
                </p>
                {status.includes('Success') && (
                    <Link to="/login" className="btn btn-primary" style={{ marginTop: '1.5rem', textDecoration: 'none' }}>
                        Go to Login
                    </Link>
                )}
            </div>
        </div>
    );
};

export default Verify;
