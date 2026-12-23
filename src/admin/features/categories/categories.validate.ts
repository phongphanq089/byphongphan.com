import { z } from "zod"

import { paginationInputSchema } from "@/shared/lib/pagination"

export const listTaxonomyPageSchema = paginationInputSchema.extend({
  search: z.string().trim().optional().default(""),
  sortBy: z
    .enum(["title", "postsCount", "createdAt", "updatedAt"])
    .optional()
    .default("postsCount"),
  sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
})

export type ListTaxonomyPageSchemaInput = z.infer<typeof listTaxonomyPageSchema>

export const categoryFormSchema = z.object({
  title: z.string().trim().min(1, "Category title is required"),
  slug: z.string().trim().min(1, "Category slug is required"),
  description: z.string().trim(),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color (e.g. #3b82f6)"),
})

export const updateCategorySchema = categoryFormSchema.extend({
  id: z.string().trim().min(1, "Category ID is required"),
})

export const deleteCategoriesSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one category"),
})

export const tagFormSchema = z.object({
  title: z.string().trim().min(1, "Tag name is required"),
  slug: z.string().trim().min(1, "Tag slug is required"),
  description: z.string().trim(),
})

export const updateTagSchema = tagFormSchema.extend({
  id: z.string().trim().min(1, "Tag ID is required"),
})

export const deleteTagsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one tag"),
})

export type CategoryFormSchemaInput = z.infer<typeof categoryFormSchema>
export type UpdateCategorySchemaInput = z.infer<typeof updateCategorySchema>
export type TagFormSchemaInput = z.infer<typeof tagFormSchema>
export type UpdateTagSchemaInput = z.infer<typeof updateTagSchema>
