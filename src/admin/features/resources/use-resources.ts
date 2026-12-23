import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  bulkSetResourcesFeaturedFn,
  createResourceCategoryFn,
  createResourceFn,
  deleteResourceCategoriesFn,
  deleteResourcesFn,
  getResourcesCatalogFn,
  getResourcesPageFn,
  type ResourcesCatalogData,
  toggleResourceFeaturedFn,
  updateResourceCategoryFn,
  updateResourceFn,
} from "@/server/resources"

import {
  bulkSetResourcesFeaturedSchema,
  deleteResourceCategoriesSchema,
  deleteResourcesSchema,
  type ListResourcesPageSchemaInput,
  resourceCategoryFormSchema,
  type ResourceCategoryFormSchemaInput,
  resourceFormSchema,
  type ResourceFormSchemaInput,
  toggleResourceFeaturedSchema,
  updateResourceCategorySchema,
  type UpdateResourceCategorySchemaInput,
  updateResourceSchema,
  type UpdateResourceSchemaInput,
} from "./resources.validate"

export const resourcesQueryKeys = {
  all: ["admin", "resources"] as const,
  catalog: () => [...resourcesQueryKeys.all, "catalog"] as const,
  page: (params: ListResourcesPageSchemaInput) =>
    [...resourcesQueryKeys.all, "page", params] as const,
}

export function resourcesCatalogQueryOptions() {
  return queryOptions({
    queryKey: resourcesQueryKeys.catalog(),
    queryFn: () => getResourcesCatalogFn(),
  })
}

export function useResourcesCatalogQuery() {
  return useQuery(resourcesCatalogQueryOptions())
}

export function useResourcesPageQuery(params: ListResourcesPageSchemaInput) {
  return useQuery({
    queryKey: resourcesQueryKeys.page(params),
    queryFn: () => getResourcesPageFn({ data: params }),
    placeholderData: keepPreviousData,
  })
}

export function useCreateResourceMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: ResourceFormSchemaInput) => {
      const validated = resourceFormSchema.parse(input)
      return createResourceFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            resources: [created, ...prev.resources],
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useUpdateResourceMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateResourceSchemaInput) => {
      const validated = updateResourceSchema.parse(input)
      return updateResourceFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            resources: prev.resources.map((item) =>
              item.id === updated.id ? updated : item
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useToggleResourceFeaturedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const validated = toggleResourceFeaturedSchema.parse({ id })
      return toggleResourceFeaturedFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            resources: prev.resources.map((item) =>
              item.id === updated.id ? updated : item
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useBulkSetResourcesFeaturedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { ids: string[]; isFeatured: boolean }) => {
      const validated = bulkSetResourcesFeaturedSchema.parse(input)
      await bulkSetResourcesFeaturedFn({ data: validated })
      return validated
    },
    onSuccess: ({ ids, isFeatured }) => {
      const idSet = new Set(ids)
      const now = new Date().toISOString()
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            resources: prev.resources.map((item) =>
              idSet.has(item.id)
                ? { ...item, isFeatured, updatedAt: now }
                : item
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useDeleteResourcesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deleteResourcesSchema.parse({ ids })
      await deleteResourcesFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            resources: prev.resources.filter((item) => !idSet.has(item.id)),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useCreateResourceCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: ResourceCategoryFormSchemaInput) => {
      const validated = resourceCategoryFormSchema.parse(input)
      return createResourceCategoryFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          const nextCategories = [...prev.categories, created].sort(
            (a, b) => a.order - b.order
          )
          return {
            ...prev,
            categories: nextCategories,
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useUpdateResourceCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateResourceCategorySchemaInput) => {
      const validated = updateResourceCategorySchema.parse(input)
      return updateResourceCategoryFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          const nextCategories = prev.categories
            .map((cat) => (cat.id === updated.id ? updated : cat))
            .sort((a, b) => a.order - b.order)
          return {
            categories: nextCategories,
            resources: prev.resources.map((res) =>
              res.categoryId === updated.id
                ? { ...res, category: updated }
                : res
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}

export function useDeleteResourceCategoriesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deleteResourceCategoriesSchema.parse({ ids })
      await deleteResourceCategoriesFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<ResourcesCatalogData>(
        resourcesQueryKeys.catalog(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            categories: prev.categories.filter((cat) => !idSet.has(cat.id)),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: resourcesQueryKeys.all })
    },
  })
}
