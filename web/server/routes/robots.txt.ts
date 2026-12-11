export default defineEventHandler(event => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/+$/, '')
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /dat-hang\nDisallow: /don-hang\n\nSitemap: ${base}/sitemap.xml\n`
})
