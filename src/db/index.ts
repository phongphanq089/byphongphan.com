/// <reference types="node" />

import { drizzle } from "drizzle-orm/neon-http"

import { relations } from "./schema/relations"

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error("DATABASE_URL environment variable is not set")
  }
  return url
}

export const db = drizzle(getDatabaseUrl(), { relations })
