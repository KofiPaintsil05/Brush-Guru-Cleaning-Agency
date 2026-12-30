const express = require('express');
const router = express.Router();

const {
    register,
    login,
    getProfile,
    logout
} = require('../controllers/authController');

const verifyOrigin = require('../middleware/verifyOrigin');

const authenticateUser = require('../middleware/authMiddleware');

router.post('/register', verifyOrigin, register);

router.post('/login', verifyOrigin, login);

router.post('/logout', verifyOrigin, logout);

// Protected customer profile
router.get('/me', authenticateUser, getProfile);

module.exports = router;