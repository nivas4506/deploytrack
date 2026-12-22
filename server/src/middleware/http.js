import jwt from 'jsonwebtoken';
import { ZodError } from 'zod';
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const validate = schema => (req, res, next) => {
  req.validated = schema.parse(req.body);
  next();
};
export const auth = (req, res, next) => {
  const token = req.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new HttpError(401, 'Sign in to continue.');
  try {
    const payload = jwt.verify(token, req.app.locals.jwtSecret, { algorithms: ['HS256'], issuer: 'deploytrack' });
    if (typeof payload.sub !== 'string' || !/^[a-f0-9]{24}$/i.test(payload.sub)) throw Error();
    req.userId = payload.sub;
  } catch { throw new HttpError(401, 'Invalid or expired session.'); }
  next();
};
export const requireId = id => {
  if (!/^[a-f0-9]{24}$/i.test(id || '')) throw new HttpError(400, 'Invalid resource ID.');
  return id;
};
export function errors(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError) return res.status(400).json({ message: err.issues.map(i => i.path.join('.') + ': ' + i.message).join('; ') });
  if (err.code === 11000) return res.status(409).json({ message: 'Email is already registered.' });
  if (err.name === 'CastError' || err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid resource data.' });
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  return res.status(status).json({ message: status === 500 ? 'An unexpected server error occurred.' : err.message });
}
