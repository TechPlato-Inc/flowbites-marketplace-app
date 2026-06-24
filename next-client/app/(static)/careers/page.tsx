"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  MapPin,
  Clock,
  ArrowRight,
  Heart,
  Laptop,
  Coffee,
  GraduationCap,
  Globe,
  Sparkles,
  X,
  Send,
  CheckCircle,
} from "lucide-react";
import { Button, Input, Modal } from "@/design-system";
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
}

const perks = [
  { icon: Laptop, title: "Remote First", description: "Work from anywhere in the world. We're fully distributed." },
  { icon: Heart, title: "Health & Wellness", description: "Comprehensive health insurance and wellness stipend." },
  { icon: Coffee, title: "Home Office Budget", description: "$1,500 annual budget for your home workspace setup." },
  { icon: GraduationCap, title: "Learning Budget", description: "$1,000/year for courses, conferences, and books." },
  { icon: Globe, title: "Team Retreats", description: "Annual company retreat to connect with the team in person." },
  { icon: Sparkles, title: "Template Perk", description: "Free access to all templates on Flowbites marketplace." },
];

export default function CareersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingTo, setApplyingTo] = useState<Job | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", coverLetter: "", portfolioUrl: "" });
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await api.get("/careers/jobs");
      setJobs(data.data?.jobs || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!form.name || !form.email) {
      showToast("Name and email are required", "error");
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      if (form.phone) formData.append("phone", form.phone);
      if (form.coverLetter) formData.append("coverLetter", form.coverLetter);
      if (form.portfolioUrl) formData.append("portfolioUrl", form.portfolioUrl);
      if (resumeFile) formData.append("resume", resumeFile);

      await api.post(`/careers/jobs/${applyingTo!._id}/apply`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", coverLetter: "", portfolioUrl: "" });
      setResumeFile(null);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to submit application";
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setApplyingTo(null);
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 text-white py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Join Flowbites</h1>
          <p className="text-lg text-primary-100 max-w-xl mx-auto">
            Help us build the future of the template marketplace. We&apos;re a remote-first team
            passionate about empowering creators and builders.
          </p>
        </div>
      </div>

      {/* Perks */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-neutral-900 mb-8 text-center">Why work at Flowbites?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-start gap-4 p-4">
              <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center shrink-0">
                <perk.icon className="w-5 h-5 text-primary-500" />
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900 mb-1">{perk.title}</h3>
                <p className="text-sm text-neutral-500">{perk.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Open Positions */}
      <div className="bg-neutral-50 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Open Positions</h2>
          <p className="text-neutral-500 mb-8">
            {loading ? "Loading..." : `${jobs.length} open role${jobs.length !== 1 ? "s" : ""} across the company`}
          </p>

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-28 bg-white border border-neutral-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-neutral-200">
              <Briefcase className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
              <p className="text-neutral-500 font-medium">No open positions right now</p>
              <p className="text-sm text-neutral-400 mt-1">Check back soon — we&apos;re always growing!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((pos) => (
                <div key={pos._id} className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-neutral-900 text-lg">{pos.title}</h3>
                      <p className="text-sm text-neutral-500 mt-1">{pos.description}</p>
                      {pos.requirements?.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-semibold text-neutral-600 mb-1">Requirements:</p>
                          <ul className="list-disc list-inside text-xs text-neutral-500 space-y-0.5">
                            {pos.requirements.slice(0, 4).map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-3 mt-3">
                        <span className="inline-flex items-center gap-1 text-xs text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                          <Briefcase className="w-3 h-3" /> {pos.department}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                          <MapPin className="w-3 h-3" /> {pos.location}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                          <Clock className="w-3 h-3" /> {pos.type}
                        </span>
                        {pos.salaryRange && (
                          <span className="inline-flex items-center gap-1 text-xs text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                            {pos.salaryRange}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button
                      onClick={() => { setApplyingTo(pos); setSubmitted(false); }}
                      className="shrink-0"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-neutral-900 mb-3">Don&apos;t see a role that fits?</h2>
        <p className="text-neutral-500 mb-6 max-w-lg mx-auto">
          We&apos;re always looking for talented people. Send us your resume and tell us how you&apos;d like
          to contribute to Flowbites.
        </p>
        <a
          href="mailto:careers@flowbites.com"
          className="inline-flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors font-medium"
        >
          Send General Application
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      {/* Apply Modal */}
      <Modal isOpen={!!applyingTo} onClose={closeModal} title={submitted ? "Application Submitted!" : `Apply — ${applyingTo?.title || ""}`}>
        {submitted ? (
          <div className="text-center py-6">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-neutral-900 mb-2">Thank you for applying!</h3>
            <p className="text-neutral-500 text-sm mb-6">
              We&apos;ve received your application for <strong>{applyingTo?.title}</strong>. Our team will review it and get back to you.
            </p>
            <Button onClick={closeModal}>Close</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Input
              label="Full Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
            <Input
              label="Email *"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="your@email.com"
            />
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 234 567 8900"
            />
            <Input
              label="Portfolio URL"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              placeholder="https://yourportfolio.com"
            />
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Resume / CV</label>
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  className="w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-neutral-200 file:text-sm file:font-medium file:bg-neutral-50 file:text-neutral-700 hover:file:bg-neutral-100 file:cursor-pointer cursor-pointer"
                />
                {resumeFile && (
                  <p className="text-xs text-green-600 mt-1">
                    {resumeFile.name} ({(resumeFile.size / 1024).toFixed(0)} KB)
                  </p>
                )}
                <p className="text-xs text-neutral-400 mt-1">PDF, DOC, or DOCX — Max 10MB</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">Cover Letter</label>
              <textarea
                value={form.coverLetter}
                onChange={(e) => setForm({ ...form, coverLetter: e.target.value })}
                rows={4}
                className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Tell us why you're a great fit for this role..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={closeModal}>Cancel</Button>
              <Button onClick={handleApply} disabled={submitting} leftIcon={<Send className="w-4 h-4" />}>
                {submitting ? "Submitting..." : "Submit Application"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
