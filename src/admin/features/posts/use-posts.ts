import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  bulkSetPostsStatusFn,
  changePostStatusFn,
  createPostFn,
  deletePostsFn,
  duplicatePostFn,
  getPostEditorDataFn,
  getPostsCatalogFn,
  getPostsPageFn,
  type PostsPageStats,
  togglePostFeaturedFn,
  updatePostFn,
} from "@/server/posts"
import type { PaginationMeta } from "@/shared/lib/pagination"

import {
  bulkSetPostsStatusSchema,
  changePostStatusSchema,
  deletePostsSchema,
  duplicatePostSchema,
  type ListPostsSchemaInput,
  postFormSchema,
  type PostFormSchemaInput,
  togglePostFeaturedSchema,
  updatePostSchema,
  type UpdatePostSchemaInput,
} from "./posts.validate"
import type {
  AdminCategory,
  AdminPost,
  AdminPostGroup,
  AdminTag,
  PostStatus,
} from "./types"

export interface ClientPostsCatalogData {
  posts: AdminPost[]
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
}

export interface ClientPostsPageData {
  posts: AdminPost[]
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
  stats: PostsPageStats
  pagination: PaginationMeta
}

export interface ClientPostEditorData {
  post: AdminPost | null
  categories: AdminCategory[]
  tags: AdminTag[]
  groups: AdminPostGroup[]
}

export const postsQueryKeys = {
  all: ["admin", "posts"] as const,
  catalog: () => [...postsQueryKeys.all, "catalog"] as const,
  page: (params: ListPostsSchemaInput) =>
    [...postsQueryKeys.all, "page", params] as const,
  editor: (postId?: string) =>
    [...postsQueryKeys.all, "editor", postId ?? "new"] as const,
}

export function postsCatalogQueryOptions() {
  return queryOptions({
    queryKey: postsQueryKeys.catalog(),
    queryFn: async () =>
      (await getPostsCatalogFn()) as unknown as ClientPostsCatalogData,
  })
}

export function postsPageQueryOptions(params: ListPostsSchemaInput) {
  return queryOptions({
    queryKey: postsQueryKeys.page(params),
    queryFn: async () =>
      (await getPostsPageFn({
        data: params,
      })) as unknown as ClientPostsPageData,
    placeholderData: keepPreviousData,
  })
}

export function postEditorQueryOptions(postId?: string) {
  return queryOptions({
    queryKey: postsQueryKeys.editor(postId),
    queryFn: async () =>
      (await getPostEditorDataFn({
        data: { postId },
      })) as unknown as ClientPostEditorData,
  })
}

export function usePostsCatalogQuery() {
  return useQuery(postsCatalogQueryOptions())
}

export function usePostsPageQuery(params: ListPostsSchemaInput) {
  return useQuery(postsPageQueryOptions(params))
}

export function usePostEditorQuery(postId?: string) {
  return useQuery(postEditorQueryOptions(postId))
}

function invalidateRelatedQueries(
  queryClient: ReturnType<typeof useQueryClient>
) {
  void queryClient.invalidateQueries({ queryKey: postsQueryKeys.all })
  void queryClient.invalidateQueries({ queryKey: ["admin", "categories"] })
  void queryClient.invalidateQueries({ queryKey: ["admin", "groups"] })
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: PostFormSchemaInput) => {
      const validated = postFormSchema.parse(input)
      return (await createPostFn({ data: validated })) as unknown as AdminPost
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) => (prev ? { ...prev, posts: [created, ...prev.posts] } : prev)
      )
      queryClient.setQueryData<ClientPostEditorData>(
        postsQueryKeys.editor(created.id),
        (prev) => (prev ? { ...prev, post: created } : prev)
      )
      invalidateRelatedQueries(queryClient)
    },
  })
}

export function useUpdatePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdatePostSchemaInput) => {
      const validated = updatePostSchema.parse(input)
      return (await updatePostFn({ data: validated })) as unknown as AdminPost
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.map((item) =>
                  item.id === updated.id ? updated : item
                ),
              }
            : prev
      )
      queryClient.setQueryData<ClientPostEditorData>(
        postsQueryKeys.editor(updated.id),
        (prev) => (prev ? { ...prev, post: updated } : prev)
      )
      invalidateRelatedQueries(queryClient)
    },
  })
}

export function useChangePostStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { id: string; status: PostStatus }) => {
      const validated = changePostStatusSchema.parse(input)
      return (await changePostStatusFn({
        data: validated,
      })) as unknown as AdminPost
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.map((item) =>
                  item.id === updated.id ? updated : item
                ),
              }
            : prev
      )
      void queryClient.invalidateQueries({ queryKey: postsQueryKeys.all })
    },
  })
}

export function useBulkSetPostsStatusMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: { ids: string[]; status: PostStatus }) => {
      const validated = bulkSetPostsStatusSchema.parse(input)
      await bulkSetPostsStatusFn({ data: validated })
      return validated
    },
    onSuccess: ({ ids, status }) => {
      const idSet = new Set(ids)
      const now = new Date().toISOString()
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.map((item) =>
                  idSet.has(item.id)
                    ? {
                        ...item,
                        status,
                        publishedAt:
                          status === "published" ? now : item.publishedAt,
                        updatedAt: now,
                      }
                    : item
                ),
              }
            : prev
      )
      void queryClient.invalidateQueries({ queryKey: postsQueryKeys.all })
    },
  })
}

export function useTogglePostFeaturedMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const validated = togglePostFeaturedSchema.parse({ id })
      return (await togglePostFeaturedFn({
        data: validated,
      })) as unknown as AdminPost
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.map((item) =>
                  item.id === updated.id ? updated : item
                ),
              }
            : prev
      )
      void queryClient.invalidateQueries({ queryKey: postsQueryKeys.all })
    },
  })
}

export function useDuplicatePostMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const validated = duplicatePostSchema.parse({ id })
      return (await duplicatePostFn({
        data: validated,
      })) as unknown as AdminPost
    },
    onSuccess: (created) => {
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) => (prev ? { ...prev, posts: [created, ...prev.posts] } : prev)
      )
      invalidateRelatedQueries(queryClient)
    },
  })
}

export function useDeletePostsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const validated = deletePostsSchema.parse({ ids })
      await deletePostsFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<ClientPostsCatalogData>(
        postsQueryKeys.catalog(),
        (prev) =>
          prev
            ? {
                ...prev,
                posts: prev.posts.filter((item) => !idSet.has(item.id)),
              }
            : prev
      )
      invalidateRelatedQueries(queryClient)
    },
  })
}
