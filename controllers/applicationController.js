const Application = require('../models/Application');
const Company = require('../models/Company');
const Profile = require('../models/Profile');
exports.apply = async (req, res) => {
  try {
    const { companyId } = req.body;
    const company = await Company.findById(companyId);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    if (!company.isActive) return res.status(400).json({ success: false, message: 'Company post closed' });
    if (await Application.findOne({ student: req.user._id, company: companyId })) return res.status(400).json({ success: false, message: 'Already applied' });
    const app = await Application.create({ student: req.user._id, company: companyId, status: 'Applied' });
    const populated = await Application.findById(app._id).populate('company', 'companyName jobRole packageCTC').populate('student', 'name email');
    res.status(201).json({ success: true, application: populated, message: 'Application submitted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getMyApplications = async (req, res) => { try { res.json({ success: true, count: await Application.countDocuments({ student: req.user._id }), applications: await Application.find({ student: req.user._id }).populate('company', 'companyName jobRole packageCTC location lastDate isActive').sort({ appliedAt: -1 }) }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getCompanyApplications = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = { company: req.params.companyId };
    if (status) query.status = status;
    let apps = await Application.find(query).populate('student', 'name email profilePicture').populate('company', 'companyName jobRole').sort({ appliedAt: -1 });
    const withProfiles = await Promise.all(apps.map(async (app) => { const profile = await Profile.findOne({ user: app.student._id }); return { ...app.toObject(), profile: profile || null }; }));
    let result = withProfiles;
    if (search) { const s = search.toLowerCase(); result = result.filter(a => a.student.name.toLowerCase().includes(s) || a.student.email.toLowerCase().includes(s) || (a.profile?.rollNumber && a.profile.rollNumber.toLowerCase().includes(s)) || (a.profile?.branch && a.profile.branch.toLowerCase().includes(s))); }
    res.json({ success: true, count: result.length, applications: result });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getAllApplications = async (req, res) => { try { res.json({ success: true, count: await Application.countDocuments(), applications: await Application.find().populate('student', 'name email profilePicture').populate('company', 'companyName jobRole').sort({ appliedAt: -1 }) }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const app = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('student', 'name email').populate('company', 'companyName jobRole');
    if (!app) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, application: app, message: `Status: ${status}` });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getStats = async (req, res) => {
  try {
    const total = await Application.countDocuments();
    const shortlisted = await Application.countDocuments({ status: 'Shortlisted' });
    const selected = await Application.countDocuments({ status: 'Selected' });
    const rejected = await Application.countDocuments({ status: 'Rejected' });
    const applied = await Application.countDocuments({ status: 'Applied' });
    const companyStats = await Application.aggregate([{ $group: { _id: '$company', count: { $sum: 1 }, shortlisted: { $sum: { $cond: [{ $eq: ['$status', 'Shortlisted'] }, 1, 0] } }, selected: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } } } }, { $sort: { count: -1 } }, { $limit: 10 }]);
    const populatedStats = await Promise.all(companyStats.map(async (stat) => { const c = await Company.findById(stat._id).select('companyName'); return { ...stat, companyName: c ? c.companyName : 'Unknown' }; }));
    res.json({ success: true, stats: { total, applied, shortlisted, selected, rejected, companyStats: populatedStats } });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
