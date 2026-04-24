import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/admin-login')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { username, password } = await request.json()
        const adminUser = process.env.ADMIN_USERNAME || 'admin'
        const adminPass = process.env.ADMIN_PASSWORD || 'admin123'

        if (username === adminUser && password === adminPass) {
          const token = btoa(`${username}:${password}`)
          return Response.json({ success: true, token })
        }
        return Response.json(
          { success: false, error: 'Credenciales incorrectas' },
          { status: 401 }
        )
      },
    },
  },
})
