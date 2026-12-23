import {
  keepPreviousData,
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
  getGroupsPageFn,
  type GroupsPageStats,
  toggleGroupCompletedFn,
  updateGroupFn,
} from "@/server/groups"
import type { PaginationMeta } from "@/shared/lib/pagination"

import {
  bulkSetGroupsCompletedSchema,
  deleteGroupsSchema,
  groupFormSchema,
  type GroupFormSchemaInput,
  type ListGroupsPageSchemaInput,
  toggleGroupCompletedSchema,
  updateGroupSchema,
  type UpdateGroupSchemaInput,
} from "./groups.validate"
import type { AdminGroupWithPosts } from "./types"

export interface ClientGroupsPageData {
  items: AdminGroupWithPosts[]
  pagination: PaginationMeta
  stats: GroupsPageStats
}

export const groupsQueryKeys = {
  all: ["admin", "groups"] as const,
  list: () => [...groupsQueryKeys.all, "list"] as const,
  page: (params: ListGroupsPageSchemaInput) =>
    [...groupsQueryKeys.all, "page", params] as const,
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

export function useGroupsPageQuery(params: ListGroupsPageSchemaInput) {
  return useQuery({
    queryKey: groupsQueryKeys.page(params),
    queryFn: async () =>
      (await getGroupsPageFn({
        data: params,
      })) as unknown as ClientGroupsPageData,
    placeholderData: keepPreviousData,
  })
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
      void queryClient.invalidateQueries({ queryKey: groupsQueryKeys.all })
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
      void queryClient.invalidateQueries({ queryKey: groupsQueryKeys.all })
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
      void queryClient.invalidateQueries({ queryKey: groupsQueryKeys.all })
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
      void queryClient.invalidateQueries({ queryKey: groupsQueryKeys.all })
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
      void queryClient.invalidateQueries({ queryKey: groupsQueryKeys.all })
    },
  })
}
