import { useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);

    return (
        <div className="dashboard-container">
            <div className="welcome-header">
                <h1>Welcome, {user?.name}</h1>
                <p>Role: {user?.role}</p>
            </div>

            <div className="dashboard-grid">
                <div className="card">
                    <h3>Submit a Complaint</h3>
                    <p>Have a grievance? Submit it here for quick resolution.</p>
                    <Link to="/submit-complaint">
                        <button className="action-btn">Submit Now</button>
                    </Link>
                </div>
                <div className="card">
                    <h3>Track Complaints</h3>
                    <p>View the real-time status of your submitted complaints.</p>
                    <Link to="/my-complaints">
                        <button className="action-btn">View Status</button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
