import { Suspense } from "react"

import { siteConfig } from "@/shared/config"
import { getCachedContributions } from "@/shared/lib/github/get-cached-contributions"
import { cn } from "@/shared/lib/utils"
import {
  GitHubContributions,
  GitHubContributionsFallback,
} from "@/shared/ui/system/github-contributions"

const AboutGithubcontributions = ({ className }: { className?: string }) => {
  const GITHUB_USERNAME = siteConfig.author.githubUsername
  const GITHUB_PROFILE_URL = siteConfig.social.github.href
  const contributions = getCachedContributions(GITHUB_USERNAME)
  return (
    <div className={cn("pt-6", className)}>
      <Suspense fallback={<GitHubContributionsFallback />}>
        <GitHubContributions
          contributions={contributions}
          githubProfileUrl={GITHUB_PROFILE_URL}
        />
      </Suspense>
    </div>
  )
}

export default AboutGithubcontributions
