export default defineEventHandler(async event => {
  const s = await readSession(event, true)
  await dropSession(event)
  if (s) await audit(event, 'logout', null, undefined, { id: s.id, email: s.email })
  return { ok: true }
})
