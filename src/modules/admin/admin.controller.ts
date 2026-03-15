import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import { adminService } from './admin.service.js';
import type { Role, PaginationQuery } from '../../types/index.js';

export const adminController = {
  listUsers: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { role, search, ...rest } = req.query as unknown as PaginationQuery & {
      role?: Role;
      search?: string;
    };

    const result = await adminService.listUsers({
      ...(rest as PaginationQuery),
      role,
      search,
    });

    res.json({ success: true, ...result });
  }),

  createUser: asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await adminService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  }),

  updateUser: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const user = await adminService.updateUser(id, req.body);
    res.json({ success: true, data: user });
  }),

  deleteUser: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const user = await adminService.deactivateUser(id);
    res.json({ success: true, data: user });
  }),
};

