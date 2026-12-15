import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components"
import type { ReactNode } from "react"

const DEFAULT_BANNER_URL = "https://byphongphan.com/brand-image.png"

interface EmailLayoutProps {
  preview: string
  badge: string
  bannerUrl?: string
  children: ReactNode
}

export function EmailLayout({
  preview,
  badge,
  bannerUrl = DEFAULT_BANNER_URL,
  children,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Tailwind>
        <Head />
        <Preview>{preview}</Preview>
        <Body className="m-0 bg-[#f4f4f5] px-4 py-10 font-sans">
          <Container className="mx-auto max-w-[540px] rounded-2xl border border-solid border-[#e4e4e7] bg-white">
            <Section className="m-0 p-0">
              <Img
                src={bannerUrl}
                alt="byphongphan.com"
                width="540"
                className="block h-auto w-full max-w-full rounded-t-2xl bg-[#09090b]"
              />
            </Section>

            <Section className="px-8 pt-7 pb-8">
              <Text className="m-0 mb-3 text-[11px] font-semibold tracking-[0.08em] text-[#71717a] uppercase">
                {badge}
              </Text>
              {children}
              <Hr className="my-7 border-[#e4e4e7]" />
              <Text className="m-0 text-xs leading-relaxed text-[#71717a]">
                Sent from{" "}
                <Link
                  href="https://byphongphan.com"
                  className="font-medium text-[#18181b] no-underline"
                >
                  byphongphan.com
                </Link>{" "}
                · Developer Portfolio &amp; UI Registry
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
