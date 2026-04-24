import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  LogOut,
  Package,
  Save,
  Image,
  ChevronLeft,
} from 'lucide-react'

export const Route = createFileRoute('/admin/')({
  component: AdminPage,
})

type Product = {
  id: string
  name: string
  price: number
  image: string
  description: string
}

type Settings = {
  bannerImage: string
  storeName: string
  whatsappNumber: string
}

const emptyProduct = { name: '', price: '', image: '', description: '' }

function AdminPage() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [settings, setSettings] = useState<Settings>({
    bannerImage: '',
    storeName: 'Mi Tienda',
    whatsappNumber: '+34643640757',
  })
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState(emptyProduct)
  const [saving, setSaving] = useState(false)
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [notification, setNotification] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const getToken = () => localStorage.getItem('adminToken') || ''

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Basic ${getToken()}`,
  })

  // Check auth
  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) {
      navigate({ to: '/admin/login' })
      return
    }
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [prods, setts] = await Promise.all([
        fetch('/api/products').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
      ])
      setProducts(prods || [])
      setSettings(setts)
    } finally {
      setLoading(false)
    }
  }

  const showNotification = (msg: string) => {
    setNotification(msg)
    setTimeout(() => setNotification(''), 3000)
  }

  const openAddModal = () => {
    setEditProduct(null)
    setForm(emptyProduct)
    setModalOpen(true)
  }

  const openEditModal = (product: Product) => {
    setEditProduct(product)
    setForm({
      name: product.name,
      price: String(product.price),
      image: product.image,
      description: product.description,
    })
    setModalOpen(true)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        price: parseFloat(form.price),
        image: form.image,
        description: form.description,
      }

      if (editProduct) {
        const res = await fetch(`/api/products/${editProduct.id}`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        })
        if (res.status === 401) {
          navigate({ to: '/admin/login' })
          return
        }
        const updated = await res.json()
        setProducts((prev) =>
          prev.map((p) => (p.id === editProduct.id ? updated : p))
        )
        showNotification('Producto actualizado')
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify(payload),
        })
        if (res.status === 401) {
          navigate({ to: '/admin/login' })
          return
        }
        const created = await res.json()
        setProducts((prev) => [...prev, created])
        showNotification('Producto añadido')
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Basic ${getToken()}` },
    })
    if (res.status === 401) {
      navigate({ to: '/admin/login' })
      return
    }
    setProducts((prev) => prev.filter((p) => p.id !== id))
    setDeleteConfirm(null)
    showNotification('Producto eliminado')
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSettingsSaving(true)
    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(settings),
      })
      showNotification('Configuración guardada')
    } finally {
      setSettingsSaving(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    navigate({ to: '/admin/login' })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="text-emerald-600" size={24} />
            <span className="font-bold text-gray-800 text-lg">Panel Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
            >
              <ChevronLeft size={16} />
              Ver tienda
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} />
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3 rounded-full shadow-lg text-sm font-medium">
          {notification}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Settings section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2">
            <Image size={20} className="text-emerald-600" />
            Configuración de la tienda
          </h2>
          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Nombre de la tienda
                </label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, storeName: e.target.value }))
                  }
                  placeholder="Mi Tienda"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Número de WhatsApp
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, whatsappNumber: e.target.value }))
                  }
                  placeholder="+34643640757"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                URL de la imagen del banner principal
              </label>
              <input
                type="url"
                value={settings.bannerImage}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, bannerImage: e.target.value }))
                }
                placeholder="https://ejemplo.com/imagen-banner.jpg"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            {settings.bannerImage && (
              <div className="rounded-xl overflow-hidden h-32 border border-gray-200">
                <img
                  src={settings.bannerImage}
                  alt="Preview banner"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={settingsSaving}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors"
            >
              <Save size={16} />
              {settingsSaving ? 'Guardando...' : 'Guardar configuración'}
            </button>
          </form>
        </section>

        {/* Products section */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Package size={20} className="text-emerald-600" />
              Productos ({products.length})
            </h2>
            <button
              onClick={openAddModal}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-colors"
            >
              <Plus size={18} />
              Añadir producto
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package size={40} className="mx-auto mb-3 opacity-30" />
              <p>No hay productos. Añade el primero.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-gray-500 text-xs uppercase tracking-wider">
                    <th className="pb-3 pr-4">Imagen</th>
                    <th className="pb-3 pr-4">Nombre</th>
                    <th className="pb-3 pr-4">Precio</th>
                    <th className="pb-3 pr-4 hidden md:table-cell">Descripción</th>
                    <th className="pb-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="py-3 pr-4">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-300">
                            <Package size={20} />
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-gray-800">
                        {product.name}
                      </td>
                      <td className="py-3 pr-4 text-emerald-600 font-bold">
                        {Number(product.price).toFixed(2)}€
                      </td>
                      <td className="py-3 pr-4 text-gray-500 hidden md:table-cell max-w-xs truncate">
                        {product.description}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(product)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(product.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Add/Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-gray-800">
                  {editProduct ? 'Editar producto' : 'Nuevo producto'}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={22} />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    required
                    placeholder="Nombre del producto"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Precio (€) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, price: e.target.value }))
                    }
                    required
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    URL de imagen
                  </label>
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, image: e.target.value }))
                    }
                    placeholder="https://ejemplo.com/imagen.jpg"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                  {form.image && (
                    <div className="mt-2 rounded-xl overflow-hidden h-32 border border-gray-200">
                      <img
                        src={form.image}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Descripción *
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    required
                    rows={3}
                    placeholder="Descripción del producto"
                    className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                  >
                    <Save size={16} />
                    {saving ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
            <h3 className="font-bold text-gray-800 text-lg mb-2">
              ¿Eliminar producto?
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-bold text-sm transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
