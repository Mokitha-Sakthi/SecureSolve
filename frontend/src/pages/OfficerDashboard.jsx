import { useEffect, useState } from 'react';
import API from '../services/api';

const OfficerDashboard = () => {
    const [complaints, setComplaints] = useState([]);

    const fetchComplaints = async () => {
        try {
            const { data } = await API.get('/complaints');
            setComplaints(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, []);

    // 2. Authorization - Access Control (Officer updates)
    const handleStatusUpdate = async (complaintId, newStatus) => {
        const comment = prompt('Enter a comment for this update:');
        if (!comment) return;

        try {
            await API.put(`/complaints/${complaintId}/status`, { status: newStatus, comment });
            fetchComplaints();
        } catch (err) {
            alert('Failed to update status');
        }
    };

    return (
        <div className="dashboard-container">
            <div className="welcome-header">
                <h2>Officer Dashboard</h2>
                <p>Manage and update assigned grievance status</p>
            </div>
            <h3>Assigned Complaints</h3>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Priority</th>
                        <th>Current Status</th>
                        <th>Update Status</th>
                    </tr>
                </thead>
                <tbody>
                    {complaints.map((c) => (
                        <tr key={c._id}>
                            <td>{c.title}</td>
                            <td>{c.description}</td>
                            <td>{c.priority}</td>
                            <td><span className={`status-badge status-${c.status.replace(' ', '-')}`}>{c.status}</span></td>
                            <td>
                                {c.status !== 'Resolved' && c.status !== 'Rejected' && (
                                    <select
                                        value={c.status}
                                        onChange={(e) => handleStatusUpdate(c._id, e.target.value)}
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default OfficerDashboard;
