import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { getSiteSettingsFn, updateSiteSettingsFn } from "@/server/settings"

import { type SiteSettingsInput, siteSettingsSchema } from "./settings.validate"

export const siteSettingsQueryKeys = {
  all: ["admin", "settings"] as const,
  detail: () => [...siteSettingsQueryKeys.all, "detail"] as const,
}

export function siteSettingsQueryOptions() {
  return queryOptions({
    queryKey: siteSettingsQueryKeys.detail(),
    queryFn: () => getSiteSettingsFn(),
  })
}

export function useSiteSettingsQuery() {
  return useQuery(siteSettingsQueryOptions())
}

export function useUpdateSiteSettingsMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: SiteSettingsInput) => {
      const validated = siteSettingsSchema.parse(values)
      return updateSiteSettingsFn({ data: validated })
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(siteSettingsQueryKeys.detail(), saved)
    },
  })
}
