import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { getAdminProfileFn, updateAdminProfileFn } from "@/server/profile"

import { type AdminProfileInput, adminProfileSchema } from "./profile.validate"

export const adminProfileQueryKeys = {
  all: ["admin", "profile"] as const,
  detail: () => [...adminProfileQueryKeys.all, "detail"] as const,
}

export function adminProfileQueryOptions() {
  return queryOptions({
    queryKey: adminProfileQueryKeys.detail(),
    queryFn: () => getAdminProfileFn(),
  })
}

export function useAdminProfileQuery() {
  return useQuery(adminProfileQueryOptions())
}

export function useUpdateAdminProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: AdminProfileInput) => {
      const validated = adminProfileSchema.parse(values)
      return updateAdminProfileFn({ data: validated })
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(adminProfileQueryKeys.detail(), saved)
    },
  })
}
