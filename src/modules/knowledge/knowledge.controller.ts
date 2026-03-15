import type { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { AuthRequest } from '../../middlewares/auth.js';
import type { Role } from '../../types/index.js';
import { knowledgeService } from './knowledge.service.js';

export const knowledgeController = {
  create: asyncHandler(async (req: AuthRequest, res: Response) => {
    const data = await knowledgeService.create(
      req.userRole as Role,
      req.body
    );
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await knowledgeService.getById(id, req.userRole as Role);
    res.json({ success: true, data });
  }),

  getBySlug: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { slug } = req.params;
    const data = await knowledgeService.getBySlug(slug, req.userRole as Role);
    res.json({ success: true, data });
  }),

  list: asyncHandler(async (req: AuthRequest, res: Response) => {
    const publishedOnly = req.userRole !== 'ADMIN' && req.userRole !== 'CONSULTANT';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const result = await knowledgeService.list(
      req.query as import('../../types/index.js').PaginationQuery,
      publishedOnly,
      category
    );
    res.json({ success: true, ...result });
  }),

  update: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    const data = await knowledgeService.update(
      id,
      req.userRole as Role,
      req.body
    );
    res.json({ success: true, data });
  }),

  delete: asyncHandler(async (req: AuthRequest, res: Response) => {
    const { id } = req.params;
    await knowledgeService.delete(id, req.userRole as Role);
    res.json({ success: true, message: 'Article deleted' });
  }),
};
