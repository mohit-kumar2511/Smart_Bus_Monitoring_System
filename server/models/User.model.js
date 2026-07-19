const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'guard'], required: true },
  title: { type: String, default: '' },
  gate: { type: String, default: '' },
  shift: { type: String, default: '' },
  status: { type: String, enum: ['active', 'scheduled', 'inactive'], default: 'active' },
  // Guard specific field
  guardId: { type: String, unique: true, sparse: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  // Admin verification fields
  isVerified: { type: Boolean, default: false },
  verificationToken: { type: String, default: null },
  verificationTokenExpires: { type: Date, default: null },
  verificationOtp: { type: String, default: null },
  verificationOtpExpires: { type: Date, default: null },
  resetPasswordOtp: { type: String, default: null },
  resetPasswordOtpExpires: { type: Date, default: null },
  // Admin counters
  guardsCount: { type: Number, default: 0 },
  busesCount: { type: Number, default: 0 },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
