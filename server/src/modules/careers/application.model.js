import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    resumeUrl: { type: String, trim: true },
    coverLetter: { type: String },
    portfolioUrl: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'reviewing', 'shortlisted', 'rejected', 'hired'], default: 'pending' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, email: 1 }, { unique: true });
applicationSchema.index({ status: 1 });

export const Application = mongoose.model('Application', applicationSchema);
