import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import mdx from "@mdx-js/rollup"
import netlify from "@netlify/vite-plugin-tanstack-start"
import tailwindcss from "@tailwindcss/vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import remarkFrontmatter from "remark-frontmatter"
import remarkGfm from "remark-gfm"
import remarkMdxFrontmatter from "remark-mdx-frontmatter"
import { defineConfig, type Plugin } from "vite"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const isDev = process.env.NODE_ENV !== "production"

function getRegistryStaticPaths(): string[] {
  const manifestPath = path.resolve(__dirname, "./src/registry/manifest.json")
  if (!fs.existsSync(manifestPath)) return []
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as {
    blockCategories?: string[]
    blocks?: { category: string; slug: string }[]
    componentCategories?: string[]
    components?: { category: string; slug: string }[]
    hookCategories?: string[]
    hooks?: { category: string; slug: string }[]
  }

  const paths = new Set<string>()
  for (const cat of manifest.blockCategories ?? []) {
    paths.add(`/ui/${cat}`)
  }
  for (const block of manifest.blocks ?? []) {
    paths.add(`/ui/${block.category}/${block.slug}`)
  }
  for (const cat of manifest.componentCategories ?? []) {
    paths.add(`/ui/${cat}`)
  }
  for (const comp of manifest.components ?? []) {
    paths.add(`/ui/${comp.category}/${comp.slug}`)
  }
  for (const cat of manifest.hookCategories ?? []) {
    paths.add(`/ui/${cat}`)
  }
  for (const hook of manifest.hooks ?? []) {
    paths.add(`/ui/${hook.category}/${hook.slug}`)
  }
  return [...paths]
}

const registryStaticPaths = getRegistryStaticPaths()

function rawMdxPlugin(): Plugin {
  return {
    name: "vite-raw-mdx",
    enforce: "pre",
    async resolveId(source, importer) {
      if (source.includes(".mdx?raw")) {
        const cleanSource = source.replace(/\?raw.*$/, "")
        const resolved = await this.resolve(cleanSource, importer, {
          skipSelf: true,
        })
        if (resolved) {
          return `\0raw-mdx:${resolved.id}`
        }
      }
    },
    load(id) {
      if (id.startsWith("\0raw-mdx:")) {
        const realPath = id.slice("\0raw-mdx:".length)
        this.addWatchFile(realPath)
        const content = fs.readFileSync(realPath, "utf-8")
        return `export default ${JSON.stringify(content)};`
      }
    },
    handleHotUpdate({ file, server, modules }) {
      if (file.endsWith(".mdx")) {
        const normalizedFile = file.replace(/\\/g, "/").toLowerCase()
        const affectedModules = [...modules]

        for (const [modId, mod] of server.moduleGraph.idToModuleMap.entries()) {
          if (
            modId.startsWith("\0raw-mdx:") &&
            modId
              .slice("\0raw-mdx:".length)
              .replace(/\\/g, "/")
              .toLowerCase() === normalizedFile
          ) {
            server.moduleGraph.invalidateModule(mod)
            affectedModules.push(mod)
          }
        }
        return affectedModules
      }
    },
  }
}

const config = defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "styled-components",
    ],
  },
  server: {
    hmr: {
      overlay: false,
    },
  },
  ssr: {
    noExternal: ["gsap", "@gsap/react", "use-sound", "posthog-js"],
  },
  optimizeDeps: {
    include: [
      "matter-js",
      "poly-decomp",
      "svg-path-commander",
      "maplibre-gl",
      "@tanstack/react-table",
      "three",
      "three/webgpu",
      "three/tsl",
    ],
  },
  plugins: [
    // tsconfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      srcDirectory: "src",
      prerender: {
        enabled: true,
        crawlLinks: false,
        autoStaticPathsDiscovery: false,
        concurrency: 1,
      },
      pages: [
        { path: "/" },
        { path: "/ui" },
        { path: "/ui/base" },
        { path: "/ui/blocks" },
        { path: "/ui/hooks" },
        ...registryStaticPaths.map((path) => ({
          path,
        })),
      ],
      sitemap: {
        enabled: true,
        host: "https://byphongphan.com",
      },
    }),
    viteReact(),
    netlify(),
    rawMdxPlugin(),
    mdx({
      remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
    }),
    tailwindcss(),

    isDev && devtools(),
  ],
})

export default config
