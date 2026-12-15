import { Button, Heading, Link, Section, Text } from "@react-email/components"

import { EmailLayout } from "./email-layout"

interface PasswordResetEmailProps {
  name?: string | null
  resetUrl: string
  bannerUrl?: string
}

export function PasswordResetEmail({
  name,
  resetUrl,
  bannerUrl,
}: PasswordResetEmailProps) {
  const greeting = name ? `Hi ${name},` : "Hi,"

  return (
    <EmailLayout
      preview="Reset your byphongphan.com Admin password"
      badge="byphongphan.com · Admin Auth"
      bannerUrl={bannerUrl}
    >
      <Heading className="m-0 mb-3 text-[22px] leading-[1.3] font-semibold tracking-tight text-[#09090b]">
        Reset your password
      </Heading>

      <Text className="m-0 mb-6 text-sm leading-[1.65] text-[#3f3f46]">
        {greeting} we received a request to reset the password for your
        administrator account. Click the button below to choose a new password.
      </Text>

      <Section className="m-0 mb-6">
        <Button
          href={resetUrl}
          className="inline-block rounded-full bg-[#09090b] px-[22px] py-[11px] text-[13px] font-semibold text-white no-underline"
        >
          Reset Password
        </Button>
      </Section>

      <Text className="m-0 mb-1.5 text-xs leading-normal text-[#71717a]">
        If the button doesn&apos;t work, copy and paste this link into your
        browser:
      </Text>
      <Text className="m-0 mb-5 break-all">
        <Link href={resetUrl} className="text-xs text-[#2563eb] underline">
          {resetUrl}
        </Link>
      </Text>

      <Text className="m-0 text-xs leading-relaxed text-[#71717a]">
        If you didn&apos;t request this, you can safely ignore this email. This
        link will expire automatically.
      </Text>
    </EmailLayout>
  )
}
