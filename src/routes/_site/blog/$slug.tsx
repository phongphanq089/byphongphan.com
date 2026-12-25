import { createFileRoute, notFound } from "@tanstack/react-router"

import { BlogPostPage, BlogPostSkeleton } from "@/features/blog"
import { getPublicBlogPostBySlugFn } from "@/server/posts"
import {
  createBlogArticleJsonLd,
  createSeoMeta,
  siteConfig,
} from "@/shared/config"

const BLOG_POST_STALE_TIME_MS = 5 * 60 * 1000

export const Route = createFileRoute("/_site/blog/$slug")({
  staleTime: BLOG_POST_STALE_TIME_MS,
  pendingMs: 120,
  pendingMinMs: 200,
  pendingComponent: BlogPostSkeleton,
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData({
      queryKey: ["public-blog-post", params.slug],
      queryFn: () =>
        getPublicBlogPostBySlugFn({
          data: { slug: params.slug },
        }),
      staleTime: BLOG_POST_STALE_TIME_MS,
    })
    if (!data) {
      throw notFound()
    }
    return data
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post
    if (!post) {
      return {
        meta: createSeoMeta("blog"),
      }
    }

    const articleUrl = `${siteConfig.url}/blog/${post.slug}`
    const description =
      post.excerpt?.trim() ||
      `Read "${post.title}" on Phong Phan's engineering blog.`

    return {
      meta: createSeoMeta({
        title: `${post.title} • Blog • Phong Phan`,
        description,
        ogImage: post.coverImage || undefined,
        url: articleUrl,
        keywords: [
          ...post.categories.map((c) => c.title),
          ...post.tags.map((t) => t.title),
          "Phong Phan",
          "Blog",
        ],
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(
            createBlogArticleJsonLd({
              title: post.title,
              description,
              url: articleUrl,
              image: post.coverImage || undefined,
              datePublished: post.publishedAt,
            })
          ),
        },
      ],
    }
  },
  component: BlogPostRoute,
})

function BlogPostRoute() {
  const data = Route.useLoaderData()
  return <BlogPostPage data={data} />
}
