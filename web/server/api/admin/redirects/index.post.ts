// Thêm chuyển hướng 301. Kiểm tra dùng chung với index.patch.ts.
import { z } from 'zod'
import { resetRedirects } from '../../../middleware/redirects'

/** Dán cả URL (https://techhomes.vn/abc) thì bỏ tên miền; trả null nếu không phải đường dẫn. */
function cleanPath(raw: string): URL | null {
  const s = raw.trim()
  if (!/^(\/|https?:\/\/)/i.test(s)) return null
  try { return new URL(s, 'http://x') } catch { return null }
}
const pathOnly = (u: URL): string => u.pathname.replace(/\/+$/, '') || '/'

export const RedirectBody = z.object({
  fromPath: z.string({ error: 'Nhập link cũ' }).max(500, 'Link cũ quá dài'),
  toPath: z.string({ error: 'Nhập link mới' }).max(1000, 'Link mới quá dài'),
})

const bad = (statusMessage: string, statusCode = 400): never => { throw createError({ statusCode, statusMessage }) }

/** Chuẩn hoá và kiểm tra một dòng. `self` = link cũ đang sửa (bỏ qua chính nó khi xét chuỗi). */
export async function checkRedirect(b: z.infer<typeof RedirectBody>, self = ''): Promise<{ fromPath: string; toPath: string }> {
  const from = cleanPath(b.fromPath) ?? bad('Link cũ phải bắt đầu bằng /')
  const to = cleanPath(b.toPath) ?? bad('Link mới phải bắt đầu bằng /')
  const fromPath = pathOnly(from)
  const toPath = to.pathname + to.search + to.hash
  // server/middleware/redirects.ts bỏ qua các đường dẫn này nên chuyển hướng sẽ không chạy.
  if (fromPath === '/') bad('Không chuyển hướng trang chủ.')
  if (/^\/(api|_nuxt|img|admin)(\/|$)/.test(fromPath) || !isRedirectablePath(fromPath)) bad('Link cũ này không chuyển hướng được: là file tĩnh (ảnh, css…) hoặc đường dẫn nội bộ.')
  if (pathOnly(to) === fromPath) bad('Link cũ và link mới trùng nhau.')
  const sql = useDb()
  const [[chainTo], [chainFrom]] = await Promise.all([
    sql`SELECT 1 FROM redirects WHERE from_path = ${pathOnly(to)} AND from_path <> ${self}`,
    sql<{ fromPath: string }[]>`SELECT from_path FROM redirects
      WHERE coalesce(nullif(rtrim(regexp_replace(to_path, '[?#].*$', ''), '/'), ''), '/') = ${fromPath} AND from_path <> ${self} LIMIT 1`,
  ])
  if (chainTo) bad('Link mới đang là link cũ của dòng khác: sẽ thành chuỗi chuyển hướng.')
  if (chainFrom) bad(`Link cũ này đang là đích của ${chainFrom.fromPath}: sẽ thành chuỗi chuyển hướng.`)
  return { fromPath, toPath }
}

export function dupError(e: unknown): never {
  if ((e as { code?: string })?.code === '23505') bad('Link cũ này đã có chuyển hướng.', 409)
  throw e
}

export default defineEventHandler(async event => {
  requirePerm(event, 'content.write')
  const r = await checkRedirect(await readValid(event, RedirectBody))
  await useDb()`INSERT INTO redirects ${useDb()(r)}`.catch(dupError)
  await audit(event, 'redirect.create', r.fromPath, { toPath: r.toPath })
  resetRedirects()
  return r
})
