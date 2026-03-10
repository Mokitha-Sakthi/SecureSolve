import { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [showOtp, setShowOtp] = useState(false);
    const [userId, setUserId] = useState(null);
    const { login, verifyOtp } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        // 1. Authentication - MFA
        e.preventDefault();
        setError(null);
        try {
            if (!showOtp) {
                const response = await login(email, password);
                if (response.userId) {
                    setUserId(response.userId);
                    setShowOtp(true); // 1. Authentication (OTP Step)
                    setError(response.message); // "OTP sent to console"
                } else {
                    handleRoleNavigation(response.role);
                }
            } else {
                const userData = await verifyOtp(userId, otp);
                handleRoleNavigation(userData.role);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    const handleRoleNavigation = (role) => {
        if (role === 'admin') {
            navigate('/admin');
        } else if (role === 'officer') {
            navigate('/officer');
        } else {
            navigate('/dashboard');
        }
    };

    return (
        <div className="auth-container">
            <h2>Login</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={showOtp}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={showOtp}
                />
                {showOtp && (
                    <input
                        type="text"
                        placeholder="Enter OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                    />
                )}
                <button type="submit">{showOtp ? 'Verify OTP' : 'Login'}</button>
            </form>
            <div className="link-text">
                Don't have an account? <Link to="/register">Register here</Link>
            </div>
        </div>
    );
};

export default Login;
