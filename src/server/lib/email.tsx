/// <reference types="node" />

import { randomUUID } from "node:crypto"

import { render } from "@react-email/render"
import type { ReactElement } from "react"

import { PasswordResetEmail } from "@/shared/emails/password-reset-email"
import { TestNotificationEmail } from "@/shared/emails/test-notification-email"

interface SendPasswordResetEmailParams {
  to: string
  name?: string | null
  resetUrl: string
}

async function sendResendEmail({
  to,
  subject,
  react,
}: {
  to: string
  subject: string
  react: ReactElement
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.")
  }

  const from = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"
  const [html, text] = await Promise.all([
    render(react),
    render(react, { plainText: true }),
  ])

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
      text,
      headers: {
        // Prevent Gmail from threading identical transactional emails and collapsing body under "..."
        "X-Entity-Ref-ID": randomUUID(),
      },
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    throw new Error(`Resend API error (${response.status}): ${errorBody}`)
  }
}

function resolveBannerUrl(): string {
  if (process.env.EMAIL_BANNER_URL) {
    return process.env.EMAIL_BANNER_URL
  }
  const authUrl = process.env.BETTER_AUTH_URL
  if (
    authUrl &&
    !authUrl.includes("localhost") &&
    !authUrl.includes("127.0.0.1")
  ) {
    return `${authUrl.replace(/\/+$/, "")}/brand-image.png`
  }
  return "https://byphongphan.com/brand-image.png"
}

/**
 * Sends an admin password reset link via Resend using the React Email template.
 */
export async function sendPasswordResetEmail({
  to,
  name,
  resetUrl,
}: SendPasswordResetEmailParams): Promise<void> {
  await sendResendEmail({
    to,
    subject: "Reset your Admin password — byphongphan.com",
    react: (
      <PasswordResetEmail
        name={name}
        resetUrl={resetUrl}
        bannerUrl={resolveBannerUrl()}
      />
    ),
  })
}

export function getResendConfigStatus(): {
  configured: boolean
  fromEmail: string
} {
  return {
    configured: Boolean(process.env.RESEND_API_KEY),
    fromEmail: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
  }
}

export async function sendTestNotificationEmail(to: string): Promise<void> {
  const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev"
  await sendResendEmail({
    to,
    subject: "Test email notification — byphongphan.com",
    react: (
      <TestNotificationEmail
        fromEmail={fromEmail}
        recipientEmail={to}
        bannerUrl={resolveBannerUrl()}
      />
    ),
  })
}
