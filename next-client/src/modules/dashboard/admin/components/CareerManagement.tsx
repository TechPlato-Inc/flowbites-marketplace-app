"use client";

import { useEffect, useState } from "react";
import { Button, Badge, Modal, Input } from "@/design-system";
import {
  Plus,
  Edit2,
  Trash2,
  Briefcase,
  MapPin,
  Clock,
  Users,
  ChevronDown,
  Eye,
  X,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { showToast } from "@/design-system/Toast";

interface Job {
  _id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  salaryRange?: string;
  status: string;
  applicationCount: number;
  createdAt: string;
}

interface Application {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  coverLetter?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  status: string;
  createdAt: string;
  jobId?: { title: string; department: string };
}

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const JOB_STATUSES = ["open", "closed", "draft"];
const APP_STATUSES = ["pending", "reviewing", "shortlisted", "rejected", "hired"];

const STATUS_COLORS: Record<string, string> = {
  open: "success",
  closed: "error",
  draft: "warning",
  pending: "warning",
  reviewing: "info",
  shortlisted: "success",
  rejected: "error",
  hired: "success",
};

export function CareerManagement() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [viewingApplications, setViewingApplications] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    department: "",
    location: "Remote",
    type: "Full-time",
    description: "",
    requirements: "",
    responsibilities: "",
    salaryRange: "",
    status: "open",
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/careers/admin/jobs");
      setJobs(data.data?.jobs || []);
    } catch {
      showToast("Failed to load jobs", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (jobId: string) => {
    setAppsLoading(true);
    setViewingApplications(jobId);
    try {
      const { data } = await api.get(`/careers/admin/applications/job/${jobId}`);
      setApplications(data.data?.applications || []);
    } catch {
      showToast("Failed to load applications", "error");
    } finally {
      setAppsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingJob(null);
    setFormData({ title: "", department: "", location: "Remote", type: "Full-time", description: "", requirements: "", responsibilities: "", salaryRange: "", status: "open" });
    setIsModalOpen(true);
  };

  const openEditModal = (job: Job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      department: job.department,
      location: job.location,
      type: job.type,
      description: job.description,
      requirements: job.requirements?.join("\n") || "",
      responsibilities: job.responsibilities?.join("\n") || "",
      salaryRange: job.salaryRange || "",
      status: job.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.department || !formData.description) {
      showToast("Title, department, and description are required", "error");
      return;
    }

    const payload = {
      ...formData,
      requirements: formData.requirements.split("\n").map((s) => s.trim()).filter(Boolean),
      responsibilities: formData.responsibilities.split("\n").map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (editingJob) {
        await api.put(`/careers/admin/jobs/${editingJob._id}`, payload);
        showToast("Job updated", "success");
      } else {
        await api.post("/careers/admin/jobs", payload);
        showToast("Job created", "success");
      }
      setIsModalOpen(false);
      fetchJobs();
    } catch {
      showToast("Failed to save job", "error");
    }
  };

  const handleDelete = async (jobId: string) => {
    if (!confirm("Delete this job and all its applications?")) return;
    try {
      await api.delete(`/careers/admin/jobs/${jobId}`);
      showToast("Job deleted", "success");
      fetchJobs();
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const updateAppStatus = async (appId: string, status: string) => {
    try {
      await api.patch(`/careers/admin/applications/${appId}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === appId ? { ...a, status } : a)));
      showToast("Status updated", "success");
    } catch {
      showToast("Failed to update status", "error");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 bg-neutral-100 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">Career Postings</h2>
          <p className="text-sm text-neutral-500">{jobs.length} job{jobs.length !== 1 ? "s" : ""} posted</p>
        </div>
        <Button onClick={openCreateModal} leftIcon={<Plus size={16} />}>
          Post New Job
        </Button>
      </div>

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <div className="text-center py-12 bg-neutral-50 rounded-xl">
          <Briefcase className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500">No job postings yet</p>
          <Button onClick={openCreateModal} variant="outline" size="sm" className="mt-3">
            Create First Job
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className="bg-white border border-neutral-200 rounded-xl p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-neutral-900">{job.title}</h3>
                    <Badge variant={STATUS_COLORS[job.status] as "success" | "error" | "warning" | "info"} size="sm">
                      {job.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-neutral-500">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase size={12} /> {job.department}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {job.type}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users size={12} /> {job.applicationCount} application{job.applicationCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => fetchApplications(job._id)} leftIcon={<Eye size={14} />}>
                    Applications
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openEditModal(job)} leftIcon={<Edit2 size={14} />}>
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(job._id)} className="!text-red-500 hover:!bg-red-50">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>

              {/* Applications panel */}
              {viewingApplications === job._id && (
                <div className="mt-4 pt-4 border-t border-neutral-100">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-neutral-700">Applications</h4>
                    <button onClick={() => setViewingApplications(null)} className="text-neutral-400 hover:text-neutral-600">
                      <X size={16} />
                    </button>
                  </div>
                  {appsLoading ? (
                    <div className="h-16 bg-neutral-50 rounded animate-pulse" />
                  ) : applications.length === 0 ? (
                    <p className="text-sm text-neutral-400 py-4 text-center">No applications yet</p>
                  ) : (
                    <div className="space-y-2">
                      {applications.map((app) => (
                        <div key={app._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-neutral-50 rounded-lg">
                          <div>
                            <p className="font-medium text-sm text-neutral-900">{app.name}</p>
                            <p className="text-xs text-neutral-500">{app.email}{app.phone ? ` · ${app.phone}` : ""}</p>
                            {app.coverLetter && (
                              <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{app.coverLetter}</p>
                            )}
                            <div className="flex items-center gap-3 mt-1">
                              {app.resumeUrl && (
                                <a href={`${process.env.NEXT_PUBLIC_UPLOADS_URL || "http://localhost:5001/uploads"}/${app.resumeUrl}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-500 hover:underline">
                                  📄 Resume
                                </a>
                              )}
                              {app.portfolioUrl && (
                                <a href={app.portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-500 hover:underline">
                                  🔗 Portfolio
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={app.status}
                              onChange={(e) => updateAppStatus(app._id, e.target.value)}
                              className="text-xs border border-neutral-200 rounded-lg px-2 py-1.5 bg-white"
                            >
                              {APP_STATUSES.map((s) => (
                                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingJob ? "Edit Job" : "Post New Job"}>
        <div className="space-y-4">
          <Input
            label="Job Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Senior Frontend Engineer"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              placeholder="e.g. Engineering"
            />
            <Input
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Remote"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Job Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm"
              >
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm"
              >
                {JOB_STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <Input
            label="Salary Range (optional)"
            value={formData.salaryRange}
            onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
            placeholder="e.g. $80,000 - $120,000"
          />
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Job description..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Requirements (one per line)</label>
            <textarea
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              rows={3}
              className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder={"3+ years React experience\nTypeScript proficiency\n..."}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Responsibilities (one per line)</label>
            <textarea
              value={formData.responsibilities}
              onChange={(e) => setFormData({ ...formData, responsibilities: e.target.value })}
              rows={3}
              className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder={"Build UI components\nCode review\n..."}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>{editingJob ? "Update Job" : "Post Job"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
