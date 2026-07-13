const mongoose = require('mongoose');
const postSchema = new mongoose.Schema({
  content: { type: String, required: true, maxlength: 2000 },
  company: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  creatorName: { type: String, required: true },
  branch: { type: String, default: 'N/A' },
  year: { type: String, default: '2025' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });
module.exports = mongoose.model('Post', postSchema);
