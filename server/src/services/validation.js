import { z } from 'zod';
import { environments, statuses } from '../models/index.js';
const text = max => z.string().trim().max(max);
const email = z.string().trim().email().max(254).transform(v => v.toLowerCase());
const password = z.string().min(8).refine(v => Buffer.byteLength(v) <= 72, 'Password exceeds 72 bytes.');
export const registerSchema = z.object({ name: text(80).min(2), email, password }).strict();
export const loginSchema = z.object({ email, password }).strict();
const repositoryUrl = z.string().trim().max(500).refine(v => {
  if (!v) return true;
  try { const u = new URL(v); return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password; } catch { return false; }
}, 'Use an HTTP or HTTPS URL.');
export const projectSchema = z.object({ name: text(100).min(1), description: text(500).default(''), repositoryUrl: repositoryUrl.default('') }).strict();
export const deploymentSchema = z.object({ project: z.string().regex(/^[a-f0-9]{24}$/i), version: text(80).min(1), environment: z.enum(environments), commitHash: text(64).regex(/^(?:[a-f0-9]{7,64})?$/i).default(''), releaseNotes: text(4000).default('') }).strict();
export const statusSchema = z.object({ status: z.enum(statuses), message: text(1000).optional() }).strict();
export const logSchema = z.object({ message: text(1000).min(1) }).strict();
