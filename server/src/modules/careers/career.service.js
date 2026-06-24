import { Job } from './job.model.js';
import { Application } from './application.model.js';

// ── Jobs (Admin) ──

export async function createJob(data, userId) {
  return Job.create({ ...data, postedBy: userId });
}

export async function updateJob(jobId, data) {
  return Job.findByIdAndUpdate(jobId, data, { new: true, runValidators: true });
}

export async function deleteJob(jobId) {
  await Application.deleteMany({ jobId });
  return Job.findByIdAndDelete(jobId);
}

export async function getJobById(jobId) {
  return Job.findById(jobId).populate('postedBy', 'name email');
}

export async function listJobs({ status, page = 1, limit = 20 } = {}) {
  const filter = {};
  if (status) filter.status = status;

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('postedBy', 'name'),
    Job.countDocuments(filter),
  ]);

  return { jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

// ── Applications ──

export async function submitApplication(data) {
  const app = await Application.create(data);
  await Job.findByIdAndUpdate(data.jobId, { $inc: { applicationCount: 1 } });
  return app;
}

export async function getApplicationsForJob(jobId, { page = 1, limit = 20, status } = {}) {
  const filter = { jobId };
  if (status) filter.status = status;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  return { applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function updateApplicationStatus(applicationId, status) {
  return Application.findByIdAndUpdate(applicationId, { status }, { new: true });
}

export async function getAllApplications({ page = 1, limit = 20, status } = {}) {
  const filter = {};
  if (status) filter.status = status;

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('jobId', 'title department'),
    Application.countDocuments(filter),
  ]);

  return { applications, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}
