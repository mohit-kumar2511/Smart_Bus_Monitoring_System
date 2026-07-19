const express = require('express');
const router = express.Router();
const { login, getProfile, loginGuard, registerAdmin, verifyAndSetPassword, verifyOtpAndSetPassword, forgotPassword, resetPasswordOtp } = require('../controllers/auth.controller');
const auth = require('../middleware/auth');

router.post('/login', login);
router.get('/profile', auth, getProfile);
router.post('/login-guard', loginGuard);
router.post('/register-admin', registerAdmin);
router.post('/verify-set-password', verifyAndSetPassword);
router.post('/verify-otp-set-password', verifyOtpAndSetPassword);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password-otp', resetPasswordOtp);

module.exports = router;
