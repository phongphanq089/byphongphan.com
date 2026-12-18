import { z } from "zod"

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
