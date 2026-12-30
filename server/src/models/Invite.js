import mongoose from 'mongoose';

const inviteSchema = new mongoose.Schema({
  code: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true },
});

inviteSchema.index({ code: 1 }, { unique: true });
inviteSchema.index({ userId: 1 }, { unique: true });
inviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Invite = mongoose.model('Invite', inviteSchema, 'invites');
