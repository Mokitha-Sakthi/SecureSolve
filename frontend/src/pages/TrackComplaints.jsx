import { useEffect, useState } from 'react';

import API from '../services/api';
import { QRCodeCanvas } from 'qrcode.react';

const TrackComplaints = () => {
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const { data } = await API.get('/complaints');
                setComplaints(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchComplaints();
    }, []);

    return (
        <div className="dashboard-container">
            <h2>My Complaints</h2>
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Integrity</th>
                        <th>QR Code</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    {complaints.map((c) => (
                        <tr key={c._id}>
                            <td>{c.title}</td>
                            <td>{c.category}</td>
                            <td>{c.priority}</td>
                            <td><span className={`status-badge status-${c.status.replace(' ', '-')}`}>{c.status}</span></td>
                            <td>
                                {c.isTampered ? (
                                    <span style={{ color: 'red', fontWeight: 'bold' }}>Tampered</span>
                                ) : (
                                    <span style={{ color: 'green', fontWeight: 'bold' }}>Verified</span>
                                )}
                            </td>
                            <td>
                                {/* 5. Encoding Techniques */}
                                <QRCodeCanvas value={JSON.stringify({ id: c._id, status: c.status })} size={64} />
                            </td>
                            <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default TrackComplaints;
