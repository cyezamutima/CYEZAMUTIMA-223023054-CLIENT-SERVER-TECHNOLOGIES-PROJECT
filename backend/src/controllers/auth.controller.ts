import type { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.register(req.body as RegisterInput);
    res.status(201).json({ success: true, data });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.login(req.body as LoginInput);
    res.json({ success: true, data });
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.me(req.user!.id);
    res.json({ success: true, data });
  }),
};
