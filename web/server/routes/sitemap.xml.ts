// Sitemap cho Google: trang tĩnh, chính sách, danh mục, sản phẩm đang hiện.
import CONTENT from '#shared/content.json'

const STATIC = ['/', '/san-pham', '/du-an', '/khieu-nai', '/tai-khoan']
const xmlEsc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export default defineEventHandler(async event => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/+$/, '')
  const sql = useDb()
  const [cats, prods] = await Promise.all([
    sql<{ slug: string }[]>`SELECT slug FROM categories ORDER BY slug`,
    sql<{ slug: string }[]>`SELECT slug FROM products WHERE visible ORDER BY slug`,
  ])
  const paths = [
    ...STATIC,
    ...Object.keys(CONTENT.pols).map(k => `/chinh-sach/${k}`),
    ...Object.keys(CONTENT.pages).map(k => `/trang/${k}`),
    ...cats.map(c => `/danh-muc/${c.slug}`),
    ...prods.map(p => `/san-pham/${p.slug}`),
  ]
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(p => `<url><loc>${xmlEsc(base + encodeURI(p))}</loc></url>`).join('\n')}\n</urlset>\n`
})
