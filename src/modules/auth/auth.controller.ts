import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { authService } from './auth.service.js';

export const authController = {
  signup: asyncHandler(async (req, res: Response) => {
    const result = await authService.signup(req.body);
    res.status(201).json({ success: true, data: result });
  }),

  registerStudent: asyncHandler(async (req, res: Response) => {
    const result = await authService.registerStudent(req.body);
    res.status(201).json({ success: true, data: result });
  }),

  registerConsultant: asyncHandler(async (req, res: Response) => {
    const result = await authService.registerConsultant(req.body);
    res.status(201).json({ success: true, data: result });
  }),

  login: asyncHandler(async (req, res: Response) => {
    const result = await authService.login(req.body);
    res.json({ success: true, data: result });
  }),

  refreshToken: asyncHandler(async (req, res: Response) => {
    const token = req.body.refreshToken ?? req.headers['x-refresh-token'];
    const result = await authService.refreshToken(token);
    res.json({ success: true, data: result });
  }),

  getMe: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await authService.getMe(req.userId!);
    res.json({ success: true, data });
  }),

  logout: asyncHandler(async (req: AuthRequest, res: Response) => {
    const token = req.body.refreshToken ?? req.headers['x-refresh-token'];
    await authService.logout(req.userId!, typeof token === 'string' ? token : undefined);
    res.json({ success: true, message: 'Logged out successfully' });
  }),
};
