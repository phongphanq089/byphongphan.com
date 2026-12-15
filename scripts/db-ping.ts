import "dotenv/config"

import { sql } from "drizzle-orm"

import { db } from "../src/db"

async function main() {
  const result = await db.execute(
    sql.raw("select current_database() as db, version() as ver")
  )
  console.log("Connected:", result.rows[0])
}

main().catch((error: unknown) => {
  console.error("Failed to connect to Neon:", error)
  process.exit(1)
})
