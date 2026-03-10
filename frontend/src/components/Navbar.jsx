import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav>
            <div>
                <h3>Complaint System</h3>
            </div>
            <div>
                {/* Links specific to Users */}
                {user.role === 'user' && (
                    <>
                        <Link to="/dashboard">Home</Link>
                        <Link to="/submit-complaint">New Complaint</Link>
                        <Link to="/my-complaints">My Complaints</Link>
                    </>
                )}
                {user.role === 'admin' && (
                    <Link to="/admin">Admin Dashboard</Link>
                )}
                {user.role === 'officer' && (
                    <Link to="/officer">Officer Dashboard</Link>
                )}
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
        </nav>
    );
};

export default Navbar;
