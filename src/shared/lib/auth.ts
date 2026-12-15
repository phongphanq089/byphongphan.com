/// <reference types="node" />

import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { tanstackStartCookies } from "better-auth/tanstack-start"

import { db } from "@/db"
import * as schema from "@/db/schema"

import { sendPasswordResetEmail } from "./email"

const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.URL,
  process.env.DEPLOY_PRIME_URL,
  process.env.DEPLOY_URL,
  "https://byphongphan.com",
  "https://www.byphongphan.com",
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",").map((s) =>
    s.trim()
  ) ?? []),
  // Allow Netlify branch/deploy preview subdomains (e.g. preview--*.netlify.app)
  "https://*--*.netlify.app",
].filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl: url,
      })
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        input: false,
      },
    },
  },
  plugins: [tanstackStartCookies()],
})
