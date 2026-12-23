import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import {
  createMediaAssetsFn,
  createMediaFolderFn,
  deleteMediaAssetsFn,
  deleteMediaFolderFn,
  getMediaLibraryFn,
  getMediaPageFn,
  type MediaLibraryData,
  moveMediaAssetsFn,
  renameMediaFolderFn,
  syncMediaFromImageKitFn,
  updateMediaAssetFn,
} from "@/server/media"

import {
  type CreateMediaAssetInput,
  createMediaAssetsSchema,
  type CreateMediaFolderInput,
  createMediaFolderSchema,
  type DeleteMediaAssetsInput,
  deleteMediaAssetsSchema,
  type DeleteMediaFolderInput,
  deleteMediaFolderSchema,
  type ListMediaPageSchemaInput,
  type MoveMediaAssetsInput,
  moveMediaAssetsSchema,
  type RenameMediaFolderInput,
  renameMediaFolderSchema,
  type UpdateMediaAssetInput,
  updateMediaAssetSchema,
} from "./media.validate"

export const mediaLibraryQueryKeys = {
  all: ["admin", "media"] as const,
  list: () => [...mediaLibraryQueryKeys.all, "list"] as const,
  page: (params: ListMediaPageSchemaInput) =>
    [...mediaLibraryQueryKeys.all, "page", params] as const,
}

export function mediaLibraryQueryOptions() {
  return queryOptions({
    queryKey: mediaLibraryQueryKeys.list(),
    queryFn: () => getMediaLibraryFn(),
  })
}

export function useMediaLibraryQuery() {
  return useQuery(mediaLibraryQueryOptions())
}

export function useMediaPageQuery(params: ListMediaPageSchemaInput) {
  return useQuery({
    queryKey: mediaLibraryQueryKeys.page(params),
    queryFn: () => getMediaPageFn({ data: params }),
    placeholderData: keepPreviousData,
  })
}

export function useCreateMediaAssetsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (assets: CreateMediaAssetInput[]) => {
      const validated = createMediaAssetsSchema.parse(assets)
      return createMediaAssetsFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          const existingIds = new Set(prev.assets.map((item) => item.id))
          const newItems = created.filter((item) => !existingIds.has(item.id))
          return {
            ...prev,
            assets: [...newItems, ...prev.assets],
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useUpdateMediaAssetMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateMediaAssetInput) => {
      const validated = updateMediaAssetSchema.parse(input)
      return updateMediaAssetFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            assets: prev.assets.map((item) =>
              item.id === updated.id ? updated : item
            ),
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useMoveMediaAssetsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: MoveMediaAssetsInput) => {
      const validated = moveMediaAssetsSchema.parse(input)
      await moveMediaAssetsFn({ data: validated })
      return validated
    },
    onSuccess: ({ ids, targetFolderId }) => {
      const idSet = new Set(ids)
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            assets: prev.assets.map((item) =>
              idSet.has(item.id) ? { ...item, folder: targetFolderId } : item
            ),
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useDeleteMediaAssetsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: DeleteMediaAssetsInput) => {
      const validated = deleteMediaAssetsSchema.parse(input)
      await deleteMediaAssetsFn({ data: validated })
      return validated.ids
    },
    onSuccess: (deletedIds) => {
      const idSet = new Set(deletedIds)
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            assets: prev.assets.filter((item) => !idSet.has(item.id)),
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useCreateMediaFolderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateMediaFolderInput) => {
      const validated = createMediaFolderSchema.parse(input)
      return createMediaFolderFn({ data: validated })
    },
    onSuccess: (created) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          if (prev.folders.some((f) => f.id === created.id)) return prev
          return {
            ...prev,
            folders: [...prev.folders, created],
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useRenameMediaFolderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: RenameMediaFolderInput) => {
      const validated = renameMediaFolderSchema.parse(input)
      return renameMediaFolderFn({ data: validated })
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            ...prev,
            folders: prev.folders.map((folder) =>
              folder.id === updated.id ? updated : folder
            ),
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useDeleteMediaFolderMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: DeleteMediaFolderInput) => {
      const validated = deleteMediaFolderSchema.parse(input)
      await deleteMediaFolderFn({ data: validated })
      return validated
    },
    onSuccess: ({ id, reassignToId }) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        (prev) => {
          if (!prev) return prev
          return {
            folders: prev.folders.filter((folder) => folder.id !== id),
            assets: prev.assets.map((asset) =>
              asset.folder === id
                ? { ...asset, folder: reassignToId ?? "" }
                : asset
            ),
          }
        }
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}

export function useSyncMediaFromImageKitMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => syncMediaFromImageKitFn(),
    onSuccess: (result) => {
      queryClient.setQueryData<MediaLibraryData>(
        mediaLibraryQueryKeys.list(),
        result.library
      )
      void queryClient.invalidateQueries({
        queryKey: mediaLibraryQueryKeys.all,
      })
    },
  })
}
