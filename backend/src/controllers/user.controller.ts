import type { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { asyncHandler } from '../utils/asyncHandler';
import type { UpdateRoleInput } from '../validators/user.validator';

export const userController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const data = await userService.list();
    res.json({ success: true, data, meta: { count: data.length } });
  }),

  updateRole: asyncHandler(async (req: Request, res: Response) => {
    const data = await userService.updateRole(
      req.params.id,
      (req.body as UpdateRoleInput).role,
      req.user!.id,
    );
    res.json({ success: true, data });
  }),
};
