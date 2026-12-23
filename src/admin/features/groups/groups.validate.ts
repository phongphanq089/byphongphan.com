import { z } from "zod"

import { paginationInputSchema } from "@/shared/lib/pagination"

export const listGroupsPageSchema = paginationInputSchema.extend({
  search: z.string().trim().optional().default(""),
  completion: z.enum(["all", "ongoing", "completed"]).optional().default("all"),
  sortBy: z
    .enum(["title", "updatedAt", "createdAt", "isCompleted"])
    .optional()
    .default("updatedAt"),
  sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
})

export type ListGroupsPageSchemaInput = z.infer<typeof listGroupsPageSchema>

export const groupFormSchema = z.object({
  title: z.string().trim().min(1, "Series title is required"),
  slug: z.string().trim().min(1, "Series slug is required"),
  description: z.string().trim(),
  coverImage: z.string().trim(),
  isCompleted: z.boolean(),
})

export const updateGroupSchema = groupFormSchema.extend({
  id: z.string().trim().min(1, "Series ID is required"),
})

export const toggleGroupCompletedSchema = z.object({
  id: z.string().trim().min(1, "Series ID is required"),
})

export const bulkSetGroupsCompletedSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one series"),
  isCompleted: z.boolean(),
})

export const deleteGroupsSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1, "Select at least one series"),
})

export type GroupFormSchemaInput = z.infer<typeof groupFormSchema>
export type UpdateGroupSchemaInput = z.infer<typeof updateGroupSchema>
