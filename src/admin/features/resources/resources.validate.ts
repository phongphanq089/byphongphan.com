import { z } from "zod"

import { paginationInputSchema } from "@/shared/lib/pagination"

export const listResourcesPageSchema = paginationInputSchema.extend({
  search: z.string().trim().optional().default(""),
  categoryId: z.string().trim().optional().default("all"),
  pricing: z
    .enum(["all", "Free", "MIT", "Freemium", "Paid"])
    .optional()
    .default("all"),
  featuredOnly: z.boolean().optional().default(false),
  sortBy: z
    .enum(["title", "publishedAt", "pricing", "updatedAt"])
    .optional()
    .default("publishedAt"),
  sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
})

export type ListResourcesPageSchemaInput = z.infer<
  typeof listResourcesPageSchema
>

const isValidHttpUrl = (val: string) => {
  try {
    const parsed = new URL(val)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export const resourceFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().min(1, "Slug is required"),
  url: z
    .string()
    .trim()
    .min(1, "URL is required")
    .refine(isValidHttpUrl, { message: "Must be a valid http(s) URL" }),
  description: z.string().trim(),
  coverImage: z.string().trim(),
  coverImageAlt: z.string().trim(),
  logo: z.string().trim(),
  categoryId: z.string().trim().min(1, "Category is required"),
  pricing: z.enum(["Free", "MIT", "Freemium", "Paid"]),
  isFeatured: z.boolean(),
  publishedAt: z.string().trim(),
})

export const updateResourceSchema = resourceFormSchema.extend({
  id: z.string().trim().min(1, "Resource ID is required"),
})

export const toggleResourceFeaturedSchema = z.object({
  id: z.string().trim().min(1, "Resource ID is required"),
})

export const bulkSetResourcesFeaturedSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one resource"),
  isFeatured: z.boolean(),
})

export const deleteResourcesSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one resource"),
})

export const resourceCategoryFormSchema = z.object({
  title: z.string().trim().min(1, "Category title is required"),
  slug: z.string().trim().min(1, "Category slug is required"),
  icon: z.string().trim(),
  color: z.string().trim(),
  order: z.number().int().min(0),
})

export const updateResourceCategorySchema = resourceCategoryFormSchema.extend({
  id: z.string().trim().min(1, "Category ID is required"),
})

export const deleteResourceCategoriesSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one category"),
})

export type ResourceFormSchemaInput = z.infer<typeof resourceFormSchema>
export type UpdateResourceSchemaInput = z.infer<typeof updateResourceSchema>
export type ResourceCategoryFormSchemaInput = z.infer<
  typeof resourceCategoryFormSchema
>
export type UpdateResourceCategorySchemaInput = z.infer<
  typeof updateResourceCategorySchema
>
