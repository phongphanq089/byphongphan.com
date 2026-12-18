import type { PostHog } from "posthog-js"
import { createContext, useContext, useEffect, useState } from "react"

const PostHogContext = createContext<PostHog | undefined>(undefined)

let isPostHogInitialized = false

export function usePostHog(): PostHog | undefined {
  return useContext(PostHogContext)
}

export function PostHogRootProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [client, setClient] = useState<PostHog | undefined>(undefined)

  useEffect(() => {
    if (import.meta.env.DEV) {
      return
    }

    const apiKey = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN
    const apiHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST

    if (!apiKey || !apiHost) {
      return
    }

    let cancelled = false

    void import("posthog-js").then(({ default: posthog }) => {
      if (cancelled) return

      if (!isPostHogInitialized) {
        posthog.init(apiKey, {
          api_host: apiHost,
          autocapture: false,
          capture_pageview: "history_change",
          capture_pageleave: false,
          disable_session_recording: true,
          person_profiles: "identified_only",
          capture_exceptions: true,
          debug: false,
          defaults: "2025-05-24",
          before_send: (event) => {
            if (!event) return null
            const pathname =
              typeof event.properties?.$pathname === "string"
                ? event.properties.$pathname
                : typeof window !== "undefined"
                  ? window.location.pathname
                  : ""
            if (pathname.startsWith("/admin")) {
              return null
            }
            return event
          },
        })
        isPostHogInitialized = true
      }

      setClient(posthog)
    })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <PostHogContext.Provider value={client}>{children}</PostHogContext.Provider>
  )
}
