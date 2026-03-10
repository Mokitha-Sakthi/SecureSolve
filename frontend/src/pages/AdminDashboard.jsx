import { useEffect, useState } from 'react';
import API from '../services/api';

const AdminDashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [officers, setOfficers] = useState([]);

    const fetchData = async () => {
        try {
            const complaintsRes = await API.get('/complaints');
            setComplaints(complaintsRes.data);
            const officersRes = await API.get('/complaints/officers');
            setOfficers(officersRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // 2. Authorization - Access Control (Admin assignment)
    const handleAssign = async (complaintId, officerId) => {
        if (!officerId) return;
        try {
            await API.put(`/complaints/${complaintId}/assign`, { officerId });
            fetchData();
        } catch (err) {
            alert('Failed to assign officer');
        }
    };

    return (
        <div className="dashboard-container">
            <div className="welcome-header">
                <h2>Admin Dashboard</h2>
                <p>Manage complaints and assign officers</p>
            </div>
            <h3>All Complaints</h3>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Status</th>
                        <th>Assigned To</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {complaints.map((c) => (
                        <tr key={c._id}>
                            <td>{c.title}</td>
                            <td>{c.category}</td>
                            <td><span className={`status-badge status-${c.status.replace(' ', '-')}`}>{c.status}</span></td>
                            <td>{c.assignedOfficerId ? c.assignedOfficerId.name : 'Unassigned'}</td>
                            <td>
                                {c.status !== 'Resolved' && c.status !== 'Rejected' && (
                                    <select
                                        value={c.assignedOfficerId ? c.assignedOfficerId._id : ''}
                                        onChange={(e) => handleAssign(c._id, e.target.value)}
                                    >
                                        <option value="">Assign Officer</option>
                                        {officers.map((off) => (
                                            <option key={off._id} value={off._id}>{off.name}</option>
                                        ))}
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

export default AdminDashboard;
