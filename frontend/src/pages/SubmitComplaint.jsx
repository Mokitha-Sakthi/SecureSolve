import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

const SubmitComplaint = () => {
    const [formData, setFormData] = useState({
        category: '',
        title: '',
        description: '',
        priority: 'Low',
    });
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await API.post('/complaints', formData);
            navigate('/my-complaints');
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting complaint');
        }
    };

    return (
        <div className="dashboard-container">
            <h2>Submit Complaint</h2>
            {error && <p className="error">{error}</p>}
            <form onSubmit={handleSubmit}>
                <select name="category" value={formData.category} onChange={handleChange} required>
                    <option value="">Select Category</option>
                    <option value="Network">Network</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Software">Software</option>
                    <option value="Other">Other</option>
                </select>
                <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
                <textarea
                    name="description"
                    placeholder="Deep Description of the Issue..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                ></textarea>
                <select name="priority" value={formData.priority} onChange={handleChange}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>
                <button type="submit">Submit</button>
            </form>
        </div>
    );
};

export default SubmitComplaint;
