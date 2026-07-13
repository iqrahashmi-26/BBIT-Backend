const mongoose = require('mongoose');
const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  companyLogo: { type: String, default: '' },
  jobRole: { type: String, required: true, trim: true },
  packageCTC: { type: String, required: true },
  eligibilityCriteria: { type: String, default: '' },
  eligibleBranches: { type: [String], default: [] },
  minCGPA: { type: String, default: '' },
  location: { type: String, default: '' },
  lastDate: { type: Date, required: true },
  applicationLink: { type: String, default: '' },
  selectionProcess: { type: String, default: '' },
  jobDescription: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('Company', companySchema);
