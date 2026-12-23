export type EmbedProvider = "youtube" | "figma" | "tweet"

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
