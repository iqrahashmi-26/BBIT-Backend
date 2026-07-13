const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name required'], trim: true },
  email: { type: String, required: [true, 'Email required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password required'], minlength: [6, 'Min 6 chars'] },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  profilePicture: { type: String, default: '' }
}, { timestamps: true });
userSchema.index({ email: 1 });
module.exports = mongoose.model('User', userSchema);
