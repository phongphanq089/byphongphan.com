import { z } from "zod"

import { paginationInputSchema } from "@/shared/lib/pagination"

export const listPostsSchema = paginationInputSchema.extend({
  search: z.string().trim().optional().default(""),
  status: z
    .enum(["all", "draft", "published", "archived"])
    .optional()
    .default("all"),
  categoryId: z.string().trim().optional().default("all"),
  groupId: z.string().trim().optional().default("all"),
  featuredOnly: z.boolean().optional().default(false),
  sortBy: z
    .enum(["publishedAt", "updatedAt", "title", "readTime"])
    .optional()
    .default("publishedAt"),
  sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
})

export type ListPostsSchemaInput = z.infer<typeof listPostsSchema>

export const postFormSchema = z.object({
  title: z.string().trim().min(1, "Article title is required"),
  slug: z.string().trim().min(1, "Article slug is required"),
  excerpt: z.string().trim(),
  coverImage: z.string().trim(),
  coverImageAlt: z.string().trim(),
  groupId: z.string().trim().nullable(),
  groupOrder: z.number().int().min(1).nullable(),
  status: z.enum(["draft", "published", "archived"]),
  publishedAt: z.string().trim(),
  readTime: z.number().int().min(1),
  isFeatured: z.boolean(),
  categoryIds: z.array(z.string().trim().min(1)),
  tagIds: z.array(z.string().trim().min(1)),
  content: z.record(z.string(), z.unknown()),
})

export const updatePostSchema = postFormSchema.extend({
  id: z.string().trim().min(1, "Post ID is required"),
})

export const getPostEditorSchema = z.object({
  postId: z.string().trim().optional(),
})

export const changePostStatusSchema = z.object({
  id: z.string().trim().min(1, "Post ID is required"),
  status: z.enum(["draft", "published", "archived"]),
})

export const bulkSetPostsStatusSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one post"),
  status: z.enum(["draft", "published", "archived"]),
})

export const togglePostFeaturedSchema = z.object({
  id: z.string().trim().min(1, "Post ID is required"),
})

export const duplicatePostSchema = z.object({
  id: z.string().trim().min(1, "Post ID is required"),
})

export const deletePostsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one post"),
})

export type PostFormSchemaInput = z.infer<typeof postFormSchema>
export type UpdatePostSchemaInput = z.infer<typeof updatePostSchema>
