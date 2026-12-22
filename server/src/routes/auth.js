import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { User } from '../models/index.js';
import { auth, HttpError, validate } from '../middleware/http.js';
import { registerSchema, loginSchema } from '../services/validation.js';
export const authRouter = Router();
const limit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many attempts. Try again later.' } });
function session(req, user) {
  return { token: jwt.sign({}, req.app.locals.jwtSecret, { subject: String(user._id), expiresIn: '8h', algorithm: 'HS256', issuer: 'deploytrack' }), user: { id: user._id, name: user.name, email: user.email } };
}
authRouter.post('/register', limit, validate(registerSchema), async (req, res) => {
  const { name, email, password } = req.validated;
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) });
  res.status(201).json(session(req, user));
});
authRouter.post('/login', limit, validate(loginSchema), async (req, res) => {
  const { email, password } = req.validated;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !await bcrypt.compare(password, user.passwordHash)) throw new HttpError(401, 'Invalid email or password.');
  res.json(session(req, user));
});
authRouter.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Account no longer exists.');
  res.json({ id: user._id, name: user.name, email: user.email });
});
