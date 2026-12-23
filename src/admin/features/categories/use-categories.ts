import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createCategoryFn,
  createTagFn,
  deleteCategoriesFn,
  deleteTagsFn,
  getCategoriesPageFn,
  getTagsPageFn,
  getTaxonomyFn,
  type TaxonomyData,
  updateCategoryFn,
  updateTagFn,
} from "@/server/categories"

import {
  categoryFormSchema,
  type CategoryFormSchemaInput,
  deleteCategoriesSchema,
  deleteTagsSchema,
  type ListTaxonomyPageSchemaInput,
  tagFormSchema,
  type TagFormSchemaInput,
  updateCategorySchema,
  type UpdateCategorySchemaInput,
  updateTagSchema,
  type UpdateTagSchemaInput,
} from "./categories.validate"

export const taxonomyQueryKeys = {
  all: ["admin", "categories"] as const,
  list: () => [...taxonomyQueryKeys.all, "list"] as const,
  categoriesPage: (params: ListTaxonomyPageSchemaInput) =>
    [...taxonomyQueryKeys.all, "categories-page", params] as const,
  tagsPage: (params: ListTaxonomyPageSchemaInput) =>
    [...taxonomyQueryKeys.all, "tags-page", params] as const,
}

export function taxonomyQueryOptions() {
  return queryOptions({
    queryKey: taxonomyQueryKeys.list(),
    queryFn: () => getTaxonomyFn(),
  })
}

export function useTaxonomyQuery() {
  return useQuery(taxonomyQueryOptions())
}

export function useCategoriesPageQuery(params: ListTaxonomyPageSchemaInput) {
  return useQuery({
    queryKey: taxonomyQueryKeys.categoriesPage(params),
    queryFn: () => getCategoriesPageFn({ data: params }),
    placeholderData: keepPreviousData,
  })
}

export function useTagsPageQuery(params: ListTaxonomyPageSchemaInput) {
  return useQuery({
    queryKey: taxonomyQueryKeys.tagsPage(params),
    queryFn: () => getTagsPageFn({ data: params }),
    placeholderData: keepPreviousData,
  })
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CategoryFormSchemaInput) => {
      const validated = categoryFormSchema.parse(input)
      return createCategoryFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            categories: [created, ...prev.categories],
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateCategorySchemaInput) => {
      const validated = updateCategorySchema.parse(input)
      return updateCategoryFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            categories: prev.categories.map((cat) =>
              cat.id === updated.id ? updated : cat
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}

export function useDeleteCategoriesMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deleteCategoriesSchema.parse({ ids })
      await deleteCategoriesFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            categories: prev.categories.filter((cat) => !idSet.has(cat.id)),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}

export function useCreateTagMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: TagFormSchemaInput) => {
      const validated = tagFormSchema.parse(input)
      return createTagFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            tags: [created, ...prev.tags],
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}

export function useUpdateTagMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateTagSchemaInput) => {
      const validated = updateTagSchema.parse(input)
      return updateTagFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            tags: prev.tags.map((tag) =>
              tag.id === updated.id ? updated : tag
            ),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}

export function useDeleteTagsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deleteTagsSchema.parse({ ids })
      await deleteTagsFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<TaxonomyData>(
        taxonomyQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            tags: prev.tags.filter((tag) => !idSet.has(tag.id)),
          }
        }
      )
      void queryClient.invalidateQueries({ queryKey: taxonomyQueryKeys.all })
    },
  })
}
