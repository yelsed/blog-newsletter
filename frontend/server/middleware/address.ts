// The site has one address. Passkeys and sessions belong to it, so www is sent on.
export default defineEventHandler((event) => {
  const host = getRequestHost(event, { xForwardedHost: true })
  if (host.startsWith('www.')) return sendRedirect(event, `https://${host.slice(4)}${event.path}`, 301)
})
