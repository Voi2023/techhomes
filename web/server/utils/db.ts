import postgres from 'postgres'

let client: postgres.Sql | undefined

/** Kết nối PostgreSQL dùng chung. Cột snake_case trả về camelCase; bigint (tiền) trả về number. */
export function useDb(): postgres.Sql {
  if (client) return client
  const url = useRuntimeConfig().databaseUrl || process.env.DATABASE_URL
  if (!url) throw createError({ statusCode: 500, statusMessage: 'Thiếu cấu hình DATABASE_URL' })
  client = postgres(url, {
    max: 10,
    onnotice: () => {},
    transform: { ...postgres.camel, undefined: null },
    types: { bigint: { to: 20, from: [20], parse: (x: string) => Number(x), serialize: (x: number) => String(x) } },
  })
  return client
}

/** Escape ký tự đặc biệt của LIKE trong chuỗi người dùng gõ. */
export const likeEscape = (s: string): string => s.replace(/[\\%_]/g, '\\$&')
