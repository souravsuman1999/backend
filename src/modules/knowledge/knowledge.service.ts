import { prisma } from '../../lib/prisma.js';
import { NotFoundError, ForbiddenError } from '../../errors/AppError.js';
import type { Role } from '../../types/index.js';
import { getPaginationParams, buildPaginationMeta } from '../../utils/pagination.js';
import type { PaginationQuery } from '../../types/index.js';

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const knowledgeService = {
  async create(
    requestRole: Role,
    data: {
      title: string;
      summary?: string;
      content: string;
      category?: string;
      tags?: string[];
      isPublished?: boolean;
    }
  ) {
    if (requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Only admin or consultant can create articles');
    }
    const slug = slugify(data.title);
    const existing = await prisma.knowledgeLibrary.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;
    return prisma.knowledgeLibrary.create({
      data: {
        title: data.title,
        slug: finalSlug,
        summary: data.summary,
        content: data.content,
        category: data.category,
        tags: data.tags ?? [],
        isPublished: data.isPublished ?? false,
        ...(data.isPublished && { publishedAt: new Date() }),
      },
    });
  },

  async getById(articleId: string, requestRole: Role) {
    const article = await prisma.knowledgeLibrary.findUnique({
      where: { id: articleId },
    });
    if (!article) throw new NotFoundError('Article not found');
    if (!article.isPublished && requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Article is not published');
    }
    await prisma.knowledgeLibrary.update({
      where: { id: articleId },
      data: { viewCount: { increment: 1 } },
    });
    return { ...article, viewCount: article.viewCount + 1 };
  },

  async getBySlug(slug: string, requestRole: Role) {
    const article = await prisma.knowledgeLibrary.findUnique({
      where: { slug },
    });
    if (!article) throw new NotFoundError('Article not found');
    if (!article.isPublished && requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Article is not published');
    }
    await prisma.knowledgeLibrary.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });
    return { ...article, viewCount: article.viewCount + 1 };
  },

  async list(query: PaginationQuery, publishedOnly: boolean, category?: string) {
    const { page, limit, skip, sortBy, sortOrder } = getPaginationParams(query);
    const where: { isPublished?: boolean; category?: string } = {};
    if (publishedOnly) where.isPublished = true;
    if (category) where.category = category;
    const [items, total] = await Promise.all([
      prisma.knowledgeLibrary.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: {
          id: true,
          title: true,
          slug: true,
          summary: true,
          category: true,
          tags: true,
          isPublished: true,
          publishedAt: true,
          viewCount: true,
          createdAt: true,
        },
      }),
      prisma.knowledgeLibrary.count({ where }),
    ]);
    const meta = buildPaginationMeta(total, page, limit);
    return { data: items, pagination: { page, limit, ...meta } };
  },

  async update(
    articleId: string,
    requestRole: Role,
    data: Partial<{ title: string; summary: string; content: string; category: string; tags: string[]; isPublished: boolean }>
  ) {
    if (requestRole !== 'ADMIN' && requestRole !== 'CONSULTANT') {
      throw new ForbiddenError('Only admin or consultant can update articles');
    }
    const article = await prisma.knowledgeLibrary.findUnique({ where: { id: articleId } });
    if (!article) throw new NotFoundError('Article not found');
    const updateData: Record<string, unknown> = { ...data };
    if (data.isPublished === true && !article.publishedAt) {
      updateData.publishedAt = new Date();
    }
    return prisma.knowledgeLibrary.update({
      where: { id: articleId },
      data: updateData,
    });
  },

  async delete(articleId: string, requestRole: Role) {
    if (requestRole !== 'ADMIN') {
      throw new ForbiddenError('Only admin can delete articles');
    }
    const article = await prisma.knowledgeLibrary.findUnique({ where: { id: articleId } });
    if (!article) throw new NotFoundError('Article not found');
    await prisma.knowledgeLibrary.delete({ where: { id: articleId } });
    return { deleted: true };
  },
};
