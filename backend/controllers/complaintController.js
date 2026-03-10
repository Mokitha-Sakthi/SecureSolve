const Complaint = require('../models/Complaint');
const ComplaintUpdate = require('../models/ComplaintUpdate');
const User = require('../models/User');
const { encrypt, decrypt, hashData } = require('../utils/cryptoUtils');

const createComplaint = async (req, res) => {
    const { category, title, description, priority } = req.body;

    try {
        // 3. Encryption
        const encryptedDescription = encrypt(description);
        // 4. Digital Signature
        const dataHash = hashData(title + category + priority + description);

        const complaint = await Complaint.create({
            userId: req.user._id,
            category,
            title,
            description: encryptedDescription,
            priority,
            dataHash
        });

        res.status(201).json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getComplaints = async (req, res) => {
    try {
        let complaints;

        if (req.user.role === 'admin') {
            complaints = await Complaint.find().populate('userId', 'name email').populate('assignedOfficerId', 'name email');
        } else if (req.user.role === 'officer') {
            complaints = await Complaint.find({ assignedOfficerId: req.user._id }).populate('userId', 'name email');
        } else {
            complaints = await Complaint.find({ userId: req.user._id }).populate('assignedOfficerId', 'name email');
        }

        const decryptedComplaints = complaints.map(doc => {
            const complaint = doc.toObject();
            try {
                // Check if description looks like iv:content format
                if (complaint.description && complaint.description.includes(':')) {
                    // 3. Encryption
                    complaint.description = decrypt(complaint.description);

                    // 4. Digital Signature
                    const computedHash = hashData(complaint.title + complaint.category + complaint.priority + complaint.description);
                    complaint.isTampered = computedHash !== complaint.dataHash;
                } else {
                    // 4. Digital Signature
                    const computedHash = hashData(complaint.title + complaint.category + complaint.priority + complaint.description);
                    complaint.isTampered = computedHash !== complaint.dataHash;
                }
            } catch (err) {
                console.error("Decryption error for ID:", complaint._id, err.message);
                complaint.description = "*** Encrypted Data ***";
                complaint.isTampered = true;
            }
            return complaint;
        });

        res.json(decryptedComplaints);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const assignComplaint = async (req, res) => {
    const { officerId } = req.body;

    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        const officer = await User.findById(officerId);
        if (!officer || officer.role !== 'officer') {
            return res.status(400).json({ message: 'Invalid officer ID' });
        }

        complaint.assignedOfficerId = officerId;
        complaint.status = 'In Progress';
        await complaint.save();

        await ComplaintUpdate.create({
            complaintId: complaint._id,
            updatedBy: req.user._id,
            comment: `Assigned to officer ${officer.name}`,
            status: 'In Progress'
        });

        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateComplaintStatus = async (req, res) => {
    const { status, comment } = req.body;

    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        if (complaint.assignedOfficerId.toString() !== req.user._id.toString()) {
            // 2. Authorization - Access Control
            return res.status(403).json({ message: 'Not authorized to update this complaint' });
        }

        complaint.status = status;
        await complaint.save();

        await ComplaintUpdate.create({
            complaintId: complaint._id,
            updatedBy: req.user._id,
            comment: comment,
            status: status
        });

        res.json(complaint);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getComplaintHistory = async (req, res) => {
    try {
        const updates = await ComplaintUpdate.find({ complaintId: req.params.id })
            .populate('updatedBy', 'name role')
            .sort({ timestamp: -1 });
        res.json(updates);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getOfficers = async (req, res) => {
    try {
        const officers = await User.find({ role: 'officer' }).select('name email _id');
        res.json(officers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    createComplaint,
    getComplaints,
    assignComplaint,
    updateComplaintStatus,
    getComplaintHistory,
    getOfficers
};
