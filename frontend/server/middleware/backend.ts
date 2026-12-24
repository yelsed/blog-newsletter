// Passes the calls for the backend on, so the site, the API and the media share one public address. Without
// NUXT_BACKEND_URL, as in development, the browser talks to the backend itself.
const backendPaths = /^\/(api|sanctum|storage)\//

export default defineEventHandler((event) => {
  const { backendUrl } = useRuntimeConfig(event)
  if (!backendUrl || !backendPaths.test(event.path)) return

  return proxyRequest(event, `${backendUrl}${event.path}`, {
    // The proxy leaves this header out by itself, and Laravel answers with a page instead of JSON without it.
    headers: { accept: getRequestHeader(event, 'accept') ?? '*/*' },
    fetchOptions: { redirect: 'manual' },
  })
})
