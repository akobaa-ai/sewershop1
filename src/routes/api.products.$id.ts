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

export const Route = createFileRoute('/api/products/$id')({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        if (!verifyAdmin(request)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const product = await request.json()
        const store = getStore({ name: 'products', consistency: 'strong' })
        await store.setJSON(params.id, { ...product, id: params.id })
        return Response.json({ ...product, id: params.id })
      },
      DELETE: async ({ request, params }) => {
        if (!verifyAdmin(request)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const store = getStore({ name: 'products', consistency: 'strong' })
        await store.delete(params.id)
        return new Response(null, { status: 204 })
      },
    },
  },
})
