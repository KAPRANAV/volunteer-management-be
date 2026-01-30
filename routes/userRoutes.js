const express = require('express');
const router = express.Router();
const { getVolunteers, updateUserProfile, deleteUser, toggleUserActivation } = require('../controllers/userController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.get('/volunteers', protect, admin, getVolunteers);
router.put('/profile', protect, updateUserProfile);
router.delete('/:id', protect, admin, deleteUser);
router.put('/:id/deactivate', protect, admin, toggleUserActivation);

module.exports = router;
