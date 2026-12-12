import { defineEventHandler, getRequestHeader, sendRedirect } from 'h3'

const LEGACY_HOSTS = new Set([
  'bouazize-travel.com',
  'www.bouazize-travel.com',
])

const NEW_ORIGIN = 'https://www.bouazize-tourisme-et-voyages.dz'

export default defineEventHandler((event) => {
  const rawHost = getRequestHeader(event, 'x-forwarded-host') || getRequestHeader(event, 'host') || ''
  const host = rawHost.split(',')[0].trim().toLowerCase().split(':')[0]

  if (LEGACY_HOSTS.has(host)) {
    const reqUrl = event.node.req.url || '/'
    const targetPath = reqUrl.startsWith('/') ? reqUrl : `/${reqUrl}`
    return sendRedirect(event, `${NEW_ORIGIN}${targetPath}`, 301)
  }
})
