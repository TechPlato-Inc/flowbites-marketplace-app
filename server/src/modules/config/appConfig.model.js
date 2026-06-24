import mongoose from 'mongoose';

const appConfigSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  value: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    enum: ['stripe', 'cloudinary', 'resend', 'general', 'security', 'social'],
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  isSecret: {
    type: Boolean,
    default: false,
  },
  isEncrypted: {
    type: Boolean,
    default: false,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
}, {
  timestamps: true,
});

export const AppConfig = mongoose.model('AppConfig', appConfigSchema);
