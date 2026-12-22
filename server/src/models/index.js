import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const options = { timestamps: true, versionKey: false };
const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true, select: false },
}, options);
const projectSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  repositoryUrl: { type: String, default: '' },
}, options);
export const environments = ['development', 'staging', 'production'];
export const statuses = ['pending', 'in_progress', 'successful', 'failed'];
const logSchema = new Schema({
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
}, { _id: false });
const deploymentSchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  version: { type: String, required: true },
  environment: { type: String, enum: environments, required: true },
  status: { type: String, enum: statuses, default: 'pending' },
  commitHash: { type: String, default: '' },
  releaseNotes: { type: String, default: '' },
  logs: { type: [logSchema], default: [] },
}, options);
deploymentSchema.index({ owner: 1, createdAt: -1 });
deploymentSchema.index({ owner: 1, project: 1 });
export const User = model('User', userSchema);
export const Project = model('Project', projectSchema);
export const Deployment = model('Deployment', deploymentSchema);
