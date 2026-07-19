const User = require('../models/User.model');
const { sendGuardCredentialsEmail } = require('../utils/email');

exports.getGuards = async (req, res) => {
  try {
    const adminId = req.user.role === 'admin' ? req.user.id : req.user.adminId;
    const guards = await User.find({ role: 'guard', adminId }).select('-password').sort({ createdAt: 1 }).lean();
    const normalized = guards.map((g) => ({ id: String(g._id), ...g }));
    res.json(normalized);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch guards' });
  }
};

exports.addGuard = async (req, res) => {
  try {
    const name  = String(req.body.name  || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const gate  = String(req.body.gate  || '').trim();
    const shift = String(req.body.shift || 'Morning Shift').trim();

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    // Generate unique 6-digit numeric Guard ID
    let guardId;
    let isUnique = false;
    while (!isUnique) {
      guardId = Math.floor(100000 + Math.random() * 900000).toString();
      const dupeId = await User.findOne({ guardId }).lean();
      if (!dupeId) isUnique = true;
    }

    // Generate secure, random password (8 characters)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let rawPassword = '';
    for (let i = 0; i < 8; i++) {
      rawPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const guard = await User.create({
      name,
      email,
      password: rawPassword,
      role: 'guard',
      title: 'Security Guard',
      guardId,
      gate,
      shift,
      status: 'active',
      adminId: req.user.id
    });

    // Send credentials to the guard's email automatically
    try {
      await sendGuardCredentialsEmail(email, name, guardId, rawPassword);
    } catch (mailErr) {
      console.error('Failed to send welcome email to guard:', mailErr);
    }

    res.status(201).json({
      id: String(guard._id),
      name: guard.name,
      email: guard.email,
      role: guard.role,
      title: guard.title,
      gate: guard.gate,
      shift: guard.shift,
      status: guard.status,
      guardId: guard.guardId,
      credentials: {
        guardId,
        password: rawPassword
      }
    });
  } catch (err) {
    console.error('Failed to add guard:', err);
    res.status(500).json({ error: 'Failed to add guard' });
  }
};

exports.removeGuard = async (req, res) => {
  try {
    const deleted = await User.findOneAndDelete({ _id: req.params.id, role: 'guard' }).lean();
    if (!deleted) return res.status(404).json({ error: 'Guard not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove guard' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const newPassword = String(req.body.newPassword || '').trim();
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'newPassword must be at least 6 characters' });

    const guard = await User.findOne({ _id: req.params.id, role: 'guard' });
    if (!guard) return res.status(404).json({ error: 'Guard not found' });

    guard.password = newPassword;
    await guard.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password' });
  }
};
