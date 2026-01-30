const express = require('express');
const router = express.Router();
const {
    applyForEvent,
    getMyApplications,
    getAllApplications,
    getEventApplications,
    updateApplicationStatus,
    cancelApplication,
} = require('../controllers/applicationController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(protect, admin, getAllApplications);
router.route('/my').get(protect, getMyApplications);
router.route('/:eventId').post(protect, applyForEvent);
router.route('/event/:eventId').get(protect, admin, getEventApplications);
router.route('/:id').delete(protect, require('../controllers/applicationController').cancelApplication);
router.route('/:id/status').put(protect, admin, updateApplicationStatus);

module.exports = router;
