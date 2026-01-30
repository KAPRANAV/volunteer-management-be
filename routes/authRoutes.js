const express = require('express');
const router = express.Router();
const { googleLogin, loginUser, registerUser } = require('../controllers/authController');

router.post('/google', googleLogin);
router.post('/login', loginUser);
router.post('/register', registerUser);

module.exports = router;
