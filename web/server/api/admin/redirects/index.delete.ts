// Xoá chuyển hướng: ?from=/link-cu
import { resetRedirects } from '../../../middleware/redirects'

export default defineEventHandler(async event => {
  requirePerm(event, 'content.write')
  const from = getQuery(event).from
  if (typeof from !== 'string' || !from) throw createError({ statusCode: 400, statusMessage: 'Thiếu link cũ cần xoá' })
  const [row] = await useDb()<{ toPath: string; hits: number }[]>`DELETE FROM redirects WHERE from_path = ${from} RETURNING to_path, hits`
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy chuyển hướng này' })
  await audit(event, 'redirect.delete', from, { toPath: row.toPath, hits: row.hits })
  resetRedirects()
  return { ok: true }
})
