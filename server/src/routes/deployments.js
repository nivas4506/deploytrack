import { Router } from 'express';
import { Deployment, Project, environments, statuses } from '../models/index.js';
import { auth, HttpError, requireId, validate } from '../middleware/http.js';
import { deploymentSchema, statusSchema, logSchema } from '../services/validation.js';
import { canTransition } from '../services/lifecycle.js';
export const deploymentsRouter = Router();
deploymentsRouter.use(auth);
const ownedFilter = req => ({ _id: requireId(req.params.id), owner: req.userId });
const populated = query => query.populate('project', 'name repositoryUrl');
deploymentsRouter.get('/', async (req, res) => {
  const filter = { owner: req.userId };
  if (req.query.project) filter.project = requireId(req.query.project);
  if (req.query.environment) {
    if (!environments.includes(req.query.environment)) throw new HttpError(400, 'Invalid environment.');
    filter.environment = req.query.environment;
  }
  if (req.query.status) {
    if (!statuses.includes(req.query.status)) throw new HttpError(400, 'Invalid status.');
    filter.status = req.query.status;
  }
  res.json(await populated(Deployment.find(filter).select('-logs').sort({ createdAt: -1 })).lean());
});
deploymentsRouter.post('/', validate(deploymentSchema), async (req, res) => {
  if (!await Project.exists({ _id: req.validated.project, owner: req.userId })) throw new HttpError(404, 'Project not found.');
  const result = await Deployment.create({ ...req.validated, owner: req.userId, logs: [{ message: 'Deployment record created.' }] });
  res.status(201).json(await result.populate('project', 'name repositoryUrl'));
});
deploymentsRouter.get('/:id', async (req, res) => {
  const d = await populated(Deployment.findOne(ownedFilter(req))).lean();
  if (!d) throw new HttpError(404, 'Deployment not found.');
  res.json(d);
});
deploymentsRouter.patch('/:id/status', validate(statusSchema), async (req, res) => {
  const filter = ownedFilter(req);
  const current = await Deployment.findOne(filter);
  if (!current) throw new HttpError(404, 'Deployment not found.');
  const { status, message } = req.validated;
  if (!canTransition(current.status, status)) throw new HttpError(409, 'Invalid deployment status transition.');
  const d = await populated(Deployment.findOneAndUpdate({ ...filter, status: current.status, 'logs.499': { $exists: false } }, { $set: { status }, $push: { logs: { message: 'Status changed to ' + status.replaceAll('_', ' ') + (message ? ': ' + message : '.') } } }, { new: true, runValidators: true }));
  if (!d) throw new HttpError(409, 'Record changed or log limit reached. Refresh and try again.');
  res.json(d);
});
deploymentsRouter.post('/:id/logs', validate(logSchema), async (req, res) => {
  const filter = ownedFilter(req);
  const d = await populated(Deployment.findOneAndUpdate({ ...filter, 'logs.499': { $exists: false } }, { $push: { logs: { message: req.validated.message } } }, { new: true, runValidators: true }));
  if (!d) {
    if (!await Deployment.exists(filter)) throw new HttpError(404, 'Deployment not found.');
    throw new HttpError(409, 'Deployment log limit reached.');
  }
  res.status(201).json(d);
});
deploymentsRouter.delete('/:id', async (req, res) => {
  if (!await Deployment.findOneAndDelete(ownedFilter(req))) throw new HttpError(404, 'Deployment not found.');
  res.sendStatus(204);
});
