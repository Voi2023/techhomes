// Chạy các file server/db/migrations/*.sql chưa chạy, theo thứ tự tên. Mỗi file một transaction.
import { readdir, readFile } from 'node:fs/promises'
import postgres from 'postgres'

const url = process.env.DATABASE_URL || process.env.NUXT_DATABASE_URL
if (!url) throw new Error('Thiếu DATABASE_URL')
const sql = postgres(url, { onnotice: () => {} })
const dir = new URL('./migrations/', import.meta.url)

await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())`
const done = new Set((await sql`SELECT name FROM schema_migrations`).map(r => r.name))
for (const name of (await readdir(dir)).filter(f => f.endsWith('.sql')).sort()) {
  if (done.has(name)) continue
  const body = await readFile(new URL(name, dir), 'utf8')
  await sql.begin(async tx => { await tx.unsafe(body); await tx`INSERT INTO schema_migrations (name) VALUES (${name})` })
  process.stdout.write(`migrated ${name}\n`)
}
await sql.end()
