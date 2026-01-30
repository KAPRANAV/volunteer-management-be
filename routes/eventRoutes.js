const express = require('express');
const router = express.Router();
const {
    getEvents,
    getEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventAnalytics,
} = require('../controllers/eventController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/').get(getEvents).post(protect, admin, createEvent);
router.route('/analytics').get(protect, admin, getEventAnalytics);
router
    .route('/:id')
    .get(getEventById)
    .put(protect, admin, updateEvent)
    .delete(protect, admin, deleteEvent);

module.exports = router;
