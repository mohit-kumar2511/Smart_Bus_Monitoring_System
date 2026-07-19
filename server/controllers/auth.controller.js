const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const crypto = require('crypto');
const { sendVerificationEmail, sendVerificationOTP, sendPasswordResetOTP } = require('../utils/email');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES = '7d';

exports.login = async (req, res) => {
  try {
    const email    = String(req.body.email    || '').trim().toLowerCase();
    const password = String(req.body.password || '').trim();
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: String(user._id), role: user.role, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        title: user.title,
        gate: user.gate,
        shift: user.shift,
        status: user.status,
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      gate: user.gate,
      shift: user.shift,
      status: user.status,
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.loginGuard = async (req, res) => {
  try {
    const guardId  = String(req.body.guardId  || '').trim();
    const password = String(req.body.password || '').trim();

    if (!guardId || !password) {
      return res.status(400).json({ error: 'Guard ID and password required' });
    }

    const guard = await User.findOne({ guardId, role: 'guard' });
    if (!guard) return res.status(401).json({ error: 'Invalid credentials' });

    const isValid = await guard.comparePassword(password);
    if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: String(guard._id), role: guard.role, name: guard.name, guardId: guard.guardId, adminId: guard.adminId ? String(guard.adminId) : null },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      token,
      user: {
        id: String(guard._id),
        name: guard.name,
        email: guard.email,
        role: guard.role,
        guardId: guard.guardId,
        gate: guard.gate,
        shift: guard.shift,
        status: guard.status,
      }
    });
  } catch (err) {
    console.error('Guard login error:', err);
    res.status(500).json({ error: 'Server error during guard login' });
  }
};

exports.registerAdmin = async (req, res) => {
  try {
    const name  = String(req.body.name  || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    // Generate 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    await User.create({
      name,
      email,
      password: crypto.randomBytes(16).toString('hex'), // temp password
      role: 'admin',
      title: 'Transport Admin',
      isVerified: false,
      verificationOtp: otp,
      verificationOtpExpires: Date.now() + 10 * 60 * 1000 // 10 minutes
    });

    await sendVerificationOTP(email, otp);
    res.status(201).json({ success: true, message: 'Verification OTP sent successfully' });
  } catch (err) {
    console.error('Register admin error:', err);
    res.status(500).json({ error: 'Failed to process admin registration' });
  }
};

exports.verifyOtpAndSetPassword = async (req, res) => {
  try {
    const email    = String(req.body.email    || '').trim().toLowerCase();
    const otp      = String(req.body.otp      || '').trim();
    const password = String(req.body.password || '').trim();

    if (!email || !otp || !password) {
      return res.status(400).json({ error: 'Email, OTP, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      email,
      verificationOtp: otp,
      verificationOtpExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    user.password = password; // Trigger pre-save hashing
    user.isVerified = true;
    user.verificationOtp = null;
    user.verificationOtpExpires = null;
    
    // Explicit initial state constraints
    user.guardsCount = 0;
    user.busesCount = 0;

    await user.save();
    res.json({ success: true, message: 'Account verified and password created successfully!' });
  } catch (err) {
    console.error('Verify OTP set password error:', err);
    res.status(500).json({ error: 'Failed to set password' });
  }
};

exports.verifyAndSetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Verification link is invalid or expired' });
    }

    user.password = password; // Trigger pre-save hashing
    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpires = null;
    
    // Explicit initial state constraints
    user.guardsCount = 0;
    user.busesCount = 0;

    await user.save();
    res.json({ success: true, message: 'Account verified and password created successfully!' });
  } catch (err) {
    console.error('Verify set password error:', err);
    res.status(500).json({ error: 'Failed to set password' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found with this email' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    await sendPasswordResetOTP(email, otp);
    res.json({ success: true, message: 'Password reset OTP sent successfully!' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Failed to request password reset' });
  }
};

exports.resetPasswordOtp = async (req, res) => {
  try {
    const email    = String(req.body.email || '').trim().toLowerCase();
    const otp      = String(req.body.otp || '').trim();
    const password = String(req.body.password || '').trim();

    if (!email || !otp || !password) {
      return res.status(400).json({ error: 'Email, OTP, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({
      email,
      resetPasswordOtp: otp,
      resetPasswordOtpExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    user.password = password; // Trigger pre-save hashing
    user.resetPasswordOtp = null;
    user.resetPasswordOtpExpires = null;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully!' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password' });
  }
};
