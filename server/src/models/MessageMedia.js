import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    company: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    opportunityType: {
      type: String,
      enum: ['Full-time job', 'Internship', 'Freelance', 'Collaboration', 'Research', 'General inquiry'],
      default: 'General inquiry'
    },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['unread', 'read', 'replied', 'archived'], default: 'unread', index: true },
    emailDelivered: { type: Boolean, default: false },
    emailError: { type: String, default: '' },
    ipAddress: { type: String, default: '' }
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);

const mediaSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true, index: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    data: { type: Buffer, select: false },
    category: { type: String, enum: ['image', 'video', 'pdf', 'other'], default: 'image' },
    altText: { type: String, default: '' },
    storageDriver: { type: String, default: 'mongodb' }
  },
  { timestamps: true }
);

export const Media = mongoose.model('Media', mediaSchema);
