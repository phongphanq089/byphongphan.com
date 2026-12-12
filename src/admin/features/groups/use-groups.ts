import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  bulkSetGroupsCompletedFn,
  createGroupFn,
  deleteGroupsFn,
  getGroupsFn,
  toggleGroupCompletedFn,
  updateGroupFn,
} from "@/server/groups"

import {
  bulkSetGroupsCompletedSchema,
  deleteGroupsSchema,
  groupFormSchema,
  type GroupFormSchemaInput,
  toggleGroupCompletedSchema,
  updateGroupSchema,
  type UpdateGroupSchemaInput,
} from "./groups.validate"
import type { AdminGroupWithPosts } from "./types"

export const groupsQueryKeys = {
  all: ["admin", "groups"] as const,
  list: () => [...groupsQueryKeys.all, "list"] as const,
}

export function groupsQueryOptions() {
  return queryOptions({
    queryKey: groupsQueryKeys.list(),
    queryFn: async () => (await getGroupsFn()) as AdminGroupWithPosts[],
  })
}

export function useGroupsQuery() {
  return useQuery(groupsQueryOptions())
}

export function useCreateGroupMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: GroupFormSchemaInput) => {
      const validated = groupFormSchema.parse(input)
      return (await createGroupFn({ data: validated })) as AdminGroupWithPosts
    },
    onSuccess: (created) => {
      queryClient.setQueryData<AdminGroupWithPosts[]>(
        groupsQueryKeys.list(),
        (prev) => (prev ? [created, ...prev] : [created])
      )
    },
  })
}

export function useUpdateGroupMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateGroupSchemaInput) => {
      const validated = updateGroupSchema.parse(input)
      return (await updateGroupFn({ data: validated })) as AdminGroupWithPosts
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<AdminGroupWithPosts[]>(
        groupsQueryKeys.list(),
        (prev) =>
          prev
            ? prev.map((group) => (group.id === updated.id ? updated : group))
            : prev
      )
    },
  })
}

export function useToggleGroupCompletedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const validated = toggleGroupCompletedSchema.parse({ id })
      return (await toggleGroupCompletedFn({
        data: validated,
      })) as AdminGroupWithPosts
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<AdminGroupWithPosts[]>(
        groupsQueryKeys.list(),
        (prev) =>
          prev
            ? prev.map((group) => (group.id === updated.id ? updated : group))
            : prev
      )
    },
  })
}

export function useBulkSetGroupsCompletedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { ids: string[]; isCompleted: boolean }) => {
      const validated = bulkSetGroupsCompletedSchema.parse(input)
      await bulkSetGroupsCompletedFn({ data: validated })
      return validated
    },
    onSuccess: ({ ids, isCompleted }) => {
      const idSet = new Set(ids)
      const now = new Date().toISOString()
      queryClient.setQueryData<AdminGroupWithPosts[]>(
        groupsQueryKeys.list(),
        (prev) =>
          prev
            ? prev.map((group) =>
                idSet.has(group.id)
                  ? { ...group, isCompleted, updatedAt: now }
                  : group
              )
            : prev
      )
    },
  })
}

export function useDeleteGroupsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deleteGroupsSchema.parse({ ids })
      await deleteGroupsFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<AdminGroupWithPosts[]>(
        groupsQueryKeys.list(),
        (prev) => (prev ? prev.filter((group) => !idSet.has(group.id)) : prev)
      )
    },
  })
}
