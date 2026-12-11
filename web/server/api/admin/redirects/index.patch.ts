// Sửa chuyển hướng: `from` = link cũ hiện tại của dòng (khoá chính).
import { z } from 'zod'
import { resetRedirects } from '../../../middleware/redirects'
import { checkRedirect, dupError, RedirectBody } from './index.post'

export default defineEventHandler(async event => {
  requirePerm(event, 'content.write')
  const b = await readValid(event, RedirectBody.extend({ from: z.string().max(500) }))
  const sql = useDb()
  const [cur] = await sql<{ fromPath: string; toPath: string }[]>`SELECT from_path, to_path FROM redirects WHERE from_path = ${b.from}`
  if (!cur) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy chuyển hướng này' })
  const r = await checkRedirect(b, cur.fromPath)
  const keys = (['fromPath', 'toPath'] as const).filter(k => r[k] !== cur[k])
  if (!keys.length) return r
  await sql`UPDATE redirects SET ${sql(r)} WHERE from_path = ${cur.fromPath}`.catch(dupError)
  await audit(event, 'redirect.update', cur.fromPath, Object.fromEntries(keys.map(k => [k, [cur[k], r[k]]])))
  resetRedirects()
  return r
})
