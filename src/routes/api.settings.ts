import { createFileRoute } from '@tanstack/react-router'
import { getStore } from '@netlify/blobs'

function verifyAdmin(request: Request): boolean {
  const auth = request.headers.get('Authorization')
  if (!auth?.startsWith('Basic ')) return false
  try {
    const decoded = atob(auth.replace('Basic ', ''))
    const colonIdx = decoded.indexOf(':')
    const u = decoded.substring(0, colonIdx)
    const p = decoded.substring(colonIdx + 1)
    return (
      u === (process.env.ADMIN_USERNAME || 'admin') &&
      p === (process.env.ADMIN_PASSWORD || 'admin123')
    )
  } catch {
    return false
  }
}

export const Route = createFileRoute('/api/settings')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const store = getStore({ name: 'settings', consistency: 'strong' })
          const settings = await store.get('main', { type: 'json' })
          return Response.json(
            settings || {
              bannerImage: '',
              storeName: 'Mi Tienda',
              whatsappNumber: '+34643640757',
            }
          )
        } catch {
          return Response.json({
            bannerImage: '',
            storeName: 'Mi Tienda',
            whatsappNumber: '+34643640757',
          })
        }
      },
      POST: async ({ request }) => {
        if (!verifyAdmin(request)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const settings = await request.json()
        const store = getStore({ name: 'settings', consistency: 'strong' })
        await store.setJSON('main', settings)
        return Response.json(settings)
      },
    },
  },
})
