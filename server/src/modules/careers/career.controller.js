import * as careerService from './career.service.js';

// ── Public ──

export async function getOpenJobs(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const data = await careerService.listJobs({ status: 'open', page, limit });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getJobDetail(req, res, next) {
  try {
    const job = await careerService.getJobById(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) { next(err); }
}

export async function applyToJob(req, res, next) {
  try {
    const { name, email, phone, coverLetter, portfolioUrl } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required' });
    }
    const resumeUrl = req.file ? `resumes/${req.file.filename}` : undefined;
    const application = await careerService.submitApplication({
      jobId: req.params.id,
      name,
      email,
      phone,
      coverLetter,
      portfolioUrl,
      resumeUrl,
      userId: req.user?._id,
    });
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, error: 'You have already applied to this position' });
    }
    next(err);
  }
}

// ── Admin ──

export async function adminListJobs(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status || undefined;
    const data = await careerService.listJobs({ status, page, limit });
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function adminCreateJob(req, res, next) {
  try {
    const { title, department, location, type, description, requirements, responsibilities, salaryRange, status } = req.body;
    if (!title || !department || !description) {
      return res.status(400).json({ success: false, error: 'Title, department, and description are required' });
    }
    const job = await careerService.createJob(
      { title, department, location, type, description, requirements, responsibilities, salaryRange, status },
      req.user._id
    );
    res.status(201).json({ success: true, data: job });
  } catch (err) { next(err); }
}

export async function adminUpdateJob(req, res, next) {
  try {
    const job = await careerService.updateJob(req.params.id, req.body);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) { next(err); }
}

export async function adminDeleteJob(req, res, next) {
  try {
    const job = await careerService.deleteJob(req.params.id);
    if (!job) return res.status(404).json({ success: false, error: 'Job not found' });
    res.json({ success: true, message: 'Job and related applications deleted' });
  } catch (err) { next(err); }
}

export async function adminGetApplications(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const status = req.query.status || undefined;

    const data = req.params.jobId
      ? await careerService.getApplicationsForJob(req.params.jobId, { page, limit, status })
      : await careerService.getAllApplications({ page, limit, status });

    res.json({ success: true, data });
  } catch (err) { next(err); }
}

export async function adminUpdateApplicationStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const app = await careerService.updateApplicationStatus(req.params.id, status);
    if (!app) return res.status(404).json({ success: false, error: 'Application not found' });
    res.json({ success: true, data: app });
  } catch (err) { next(err); }
}
