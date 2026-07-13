const Profile = require('../models/Profile');
const path = require('path');
const fs = require('fs');
const cloudinary = require("../config/cloudinary");

exports.getProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name email role profilePicture');
    if (!profile) { profile = await Profile.create({ user: req.user._id, skills: [], projects: [], resumeFile: '', linkedinLink: '', githubLink: '', portfolioLink: '', cgpa: '', branch: '', passYear: '', rollNumber: '' }); profile = await profile.populate('user', 'name email role profilePicture'); }
    res.json({ success: true, profile });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};

exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image uploaded",
      });
    }

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      {
        profilePicture: req.file.path,
      },
      { new: true }
    );

    res.json({
      success: true,
      profilePicture: profile.profilePicture,
      message: "Profile picture uploaded successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = { ...req.body }; delete updates.user;
    let profile = await Profile.findOneAndUpdate({ user: req.user._id }, updates, { new: true, upsert: true });
    profile = await Profile.findOne({ user: req.user._id }).populate('user', 'name email role profilePicture');
    res.json({ success: true, profile, message: 'Profile updated' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "bbit-placement/resumes",
      resource_type: "raw"
    });

const profile = await Profile.findOneAndUpdate(
  { user: req.user._id },
  { resumeFile: result.secure_url },
  { new: true, upsert: true }
);

res.json({
  success: true,
  resumeFile: profile.resumeFile,
  message: "Resume uploaded"
  });
  } catch (error) { res.status(500).json({ success: false, message: 'Upload failed' }); }
};
exports.deleteResume = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (profile && profile.resumeFile) { const fp = path.join(__dirname, '..', profile.resumeFile); if (fs.existsSync(fp)) fs.unlinkSync(fp); profile.resumeFile = ''; await profile.save(); }
    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Delete failed' }); }
};
exports.getAllStudents = async (req, res) => {
  try {
    const { search, branch, minCGPA } = req.query;
    let query = {};
    if (branch) query.branch = branch;
    let profiles = await Profile.find(query).populate('user', 'name email role profilePicture createdAt').sort({ createdAt: -1 });
    if (minCGPA) profiles = profiles.filter(p => parseFloat(p.cgpa) >= parseFloat(minCGPA));
    if (search) { const s = search.toLowerCase(); profiles = profiles.filter(p => p.user?.name?.toLowerCase().includes(s) || p.user?.email?.toLowerCase().includes(s) || p.branch?.toLowerCase().includes(s) || p.rollNumber?.toLowerCase().includes(s)); }
    res.json({ success: true, count: profiles.length, students: profiles });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getStudentById = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.id }).populate('user', 'name email role profilePicture createdAt');
    if (!profile) { const User = require('../models/User'); const user = await User.findById(req.params.id).select('-password'); if (!user) return res.status(404).json({ success: false, message: 'Not found' }); return res.json({ success: true, profile: { user, skills: [], projects: [], cgpa: '', branch: '', passYear: '' } }); }
    res.json({ success: true, profile });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
