export type EmbedProvider = "youtube" | "figma" | "tweet"

export interface EmbedMeta {
  label: string
  title: string
  description: string
  placeholder: string
  hint: string
}

export const EMBED_META: Record<EmbedProvider, EmbedMeta> = {
  youtube: {
    label: "YouTube Video",
    title: "Embed YouTube Video",
    description: "Paste a YouTube watch, share, or Shorts URL",
    placeholder: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    hint: "Supports youtube.com/watch?v=..., youtu.be/..., and youtube.com/shorts/...",
  },
  figma: {
    label: "Figma Design",
    title: "Embed Figma Design",
    description: "Paste a public Figma file, design, or prototype URL",
    placeholder: "https://www.figma.com/design/...",
    hint: "Make sure the Figma file link sharing is set to Anyone with the link can view.",
  },
  tweet: {
    label: "X / Tweet",
    title: "Embed X / Tweet",
    description: "Paste an X (x.com) or Twitter (twitter.com) post URL",
    placeholder: "https://x.com/username/status/1234567890",
    hint: "Must be a direct post URL containing /status/<id>.",
  },
}

export interface ParsedEmbed {
  provider: EmbedProvider
  url: string
  embedUrl: string
  embedId: string
}

const YOUTUBE_REGEX =
  /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]{11}).*/
const FIGMA_REGEX =
  /^https:\/\/([\w.-]+\.)?figma\.com\/(file|design|proto|board)\/([0-9a-zA-Z]{10,})(\/.*)?$/
const TWEET_REGEX =
  /^https?:\/\/(www\.)?(twitter\.com|x\.com)\/\w+\/status\/(\d+)/

export function parseEmbedUrl(
  provider: EmbedProvider,
  rawUrl: string
): ParsedEmbed | null {
  const url = rawUrl.trim()
  if (!url) return null

  switch (provider) {
    case "youtube": {
      const match = YOUTUBE_REGEX.exec(url)
      const videoId = match?.[2]
      if (!videoId) return null
      return {
        provider,
        url,
        embedId: videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      }
    }
    case "figma": {
      const match = FIGMA_REGEX.exec(url)
      const fileId = match?.[3]
      if (!fileId) return null
      return {
        provider,
        url,
        embedId: fileId,
        embedUrl: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(url)}`,
      }
    }
    case "tweet": {
      const match = TWEET_REGEX.exec(url)
      const tweetId = match?.[3]
      if (!tweetId) return null
      return {
        provider,
        url,
        embedId: tweetId,
        embedUrl: `https://platform.twitter.com/embed/Tweet.html?id=${tweetId}&theme=dark`,
      }
    }
  }
}
