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

export const Route = createFileRoute('/api/products')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const store = getStore({ name: 'products', consistency: 'strong' })
          const { blobs } = await store.list()
          const products = await Promise.all(
            blobs.map((b) => store.get(b.key, { type: 'json' }))
          )
          return Response.json(products.filter(Boolean))
        } catch {
          return Response.json([])
        }
      },
      POST: async ({ request }) => {
        if (!verifyAdmin(request)) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const product = await request.json()
        const id = crypto.randomUUID()
        const store = getStore({ name: 'products', consistency: 'strong' })
        await store.setJSON(id, { ...product, id })
        return Response.json({ ...product, id }, { status: 201 })
      },
    },
  },
})
