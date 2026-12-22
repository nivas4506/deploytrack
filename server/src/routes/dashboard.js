import { Router } from 'express';
import { Project, Deployment } from '../models/index.js';
import { auth } from '../middleware/http.js';
import { summarize } from '../services/lifecycle.js';
export const dashboardRouter = Router();
dashboardRouter.get('/stats', auth, async (req, res) => {
  const filter = { owner: req.userId };
  const [projects, deployments, recent] = await Promise.all([
    Project.countDocuments(filter),
    Deployment.find(filter).select('status createdAt').lean(),
    Deployment.find(filter).select('-logs').sort({ createdAt: -1 }).limit(5).populate('project', 'name').lean(),
  ]);
  res.json({ ...summarize(projects, deployments), recent });
});
