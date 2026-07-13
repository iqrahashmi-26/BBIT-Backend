const Company = require('../models/Company');
const path = require('path');
const fs = require('fs');
exports.createCompany = async (req, res) => {
  try {
    const data = { ...req.body, eligibleBranches: req.body.eligibleBranches ? JSON.parse(req.body.eligibleBranches) : [], lastDate: new Date(req.body.lastDate), createdBy: req.user._id };
    if (req.file) data.companyLogo = '/uploads/company-logos/' + req.file.filename;
    const company = await Company.create(data);
    res.status(201).json({ success: true, company, message: 'Company post created' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
};
exports.getCompanies = async (req, res) => {
  try {
    const { search, branch, minCGPA } = req.query;
    let query = { isActive: true };
    if (branch) query.$or = [{ eligibleBranches: { $in: [branch] } }, { eligibleBranches: { $size: 0 } }];
    let companies = await Company.find(query).sort({ createdAt: -1 }).populate('createdBy', 'name');
    if (search) { const s = search.toLowerCase(); companies = companies.filter(c => c.companyName.toLowerCase().includes(s) || c.jobRole.toLowerCase().includes(s) || c.location.toLowerCase().includes(s)); }
    if (minCGPA) companies = companies.filter(c => !c.minCGPA || parseFloat(c.minCGPA) <= parseFloat(minCGPA));
    res.json({ success: true, count: companies.length, companies });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.getAllCompanies = async (req, res) => { try { res.json({ success: true, count: await Company.countDocuments(), companies: await Company.find().sort({ createdAt: -1 }).populate('createdBy', 'name') }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.getCompanyById = async (req, res) => { try { const company = await Company.findById(req.params.id).populate('createdBy', 'name'); if (!company) return res.status(404).json({ success: false, message: 'Not found' }); res.json({ success: true, company }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.updateCompany = async (req, res) => {
  try {
    const updates = { ...req.body, eligibleBranches: req.body.eligibleBranches ? JSON.parse(req.body.eligibleBranches) : [] };
    if (req.body.lastDate) updates.lastDate = new Date(req.body.lastDate);
    if (req.file) {
      const company = await Company.findById(req.params.id);
      if (company && company.companyLogo) { const old = path.join(__dirname, '..', company.companyLogo); if (fs.existsSync(old)) fs.unlinkSync(old); }
      updates.companyLogo = '/uploads/company-logos/' + req.file.filename;
    }
    const updated = await Company.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ success: true, company: updated, message: 'Updated' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (company && company.companyLogo) { const fp = path.join(__dirname, '..', company.companyLogo); if (fs.existsSync(fp)) fs.unlinkSync(fp); }
    await Company.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); }
};
exports.closeCompany = async (req, res) => { try { res.json({ success: true, company: await Company.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true }), message: 'Closed' }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
exports.reopenCompany = async (req, res) => { try { res.json({ success: true, company: await Company.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true }), message: 'Reopened' }); } catch (error) { res.status(500).json({ success: false, message: 'Server error' }); } };
