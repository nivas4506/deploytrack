import { Router } from 'express';
import { Project, Deployment } from '../models/index.js';
import { auth, HttpError, requireId, validate } from '../middleware/http.js';
import { projectSchema } from '../services/validation.js';
export const projectsRouter = Router();
projectsRouter.use(auth);
projectsRouter.get('/', async (req, res) => {
  res.json(await Project.find({ owner: req.userId }).sort({ createdAt: -1 }).lean());
});
projectsRouter.post('/', validate(projectSchema), async (req, res) => {
  res.status(201).json(await Project.create({ ...req.validated, owner: req.userId }));
});
projectsRouter.put('/:id', validate(projectSchema), async (req, res) => {
  const project = await Project.findOneAndUpdate({ _id: requireId(req.params.id), owner: req.userId }, req.validated, { new: true, runValidators: true });
  if (!project) throw new HttpError(404, 'Project not found.');
  res.json(project);
});
projectsRouter.delete('/:id', async (req, res) => {
  const filter = { _id: requireId(req.params.id), owner: req.userId };
  if (!await Project.exists(filter)) throw new HttpError(404, 'Project not found.');
  if (await Deployment.exists({ project: filter._id, owner: req.userId })) throw new HttpError(409, 'Delete this project’s deployment records first.');
  await Project.deleteOne(filter);
  res.sendStatus(204);
});
