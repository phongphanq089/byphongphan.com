import { Heading, Section, Text } from "@react-email/components"

import { EmailLayout } from "./email-layout"

interface TestNotificationEmailProps {
  fromEmail: string
  recipientEmail: string
  bannerUrl?: string
}

export function TestNotificationEmail({
  fromEmail,
  recipientEmail,
  bannerUrl,
}: TestNotificationEmailProps) {
  return (
    <EmailLayout
      preview="Resend & React Email delivery test succeeded"
      badge="byphongphan.com · Email Notifications"
      bannerUrl={bannerUrl}
    >
      <Heading className="m-0 mb-3 text-[22px] leading-[1.3] font-semibold tracking-tight text-[#09090b]">
        Email delivery is working
      </Heading>

      <Text className="m-0 mb-5 text-sm leading-[1.65] text-[#3f3f46]">
        This is a test notification sent from your Admin Profile workspace using
        Resend and React Email templates.
      </Text>

      <Section className="rounded-[10px] border border-solid border-[#e4e4e7] bg-[#f4f4f5] px-4 py-3.5">
        <Text className="m-0 mb-0.5 text-[11px] font-semibold tracking-wider text-[#71717a] uppercase">
          Sender
        </Text>
        <Text className="m-0 font-mono text-xs text-[#18181b]">
          {fromEmail}
        </Text>
        <Text className="m-0 mt-2.5 mb-0.5 text-[11px] font-semibold tracking-wider text-[#71717a] uppercase">
          Recipient
        </Text>
        <Text className="m-0 font-mono text-xs text-[#18181b]">
          {recipientEmail}
        </Text>
      </Section>
    </EmailLayout>
  )
}
