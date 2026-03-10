const express = require('express');
const router = express.Router();
const {
    createComplaint,
    getComplaints,
    assignComplaint,
    updateComplaintStatus,
    getComplaintHistory,
    getOfficers
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createComplaint)
    .get(protect, getComplaints);

router.get('/officers', protect, authorize('admin'), getOfficers);

router.put('/:id/assign', protect, authorize('admin'), assignComplaint);
router.put('/:id/status', protect, authorize('officer'), updateComplaintStatus);
router.get('/:id/history', protect, getComplaintHistory);

module.exports = router;
