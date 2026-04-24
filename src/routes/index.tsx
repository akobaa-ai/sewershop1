import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  MessageCircle,
  ChevronRight,
  Package,
} from 'lucide-react'

export const Route = createFileRoute('/')({
  component: StorePage,
})

type Product = {
  id: string
  name: string
  price: number
  image: string
  description: string
}

type CartItem = Product & { quantity: number }

type Settings = {
  bannerImage: string
  storeName: string
  whatsappNumber: string
}

const WHATSAPP_NUMBER = '+34643640757'

function StorePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [settings, setSettings] = useState<Settings>({
    bannerImage: '',
    storeName: 'Mi Tienda',
    whatsappNumber: WHATSAPP_NUMBER,
  })
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [orderOpen, setOrderOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [orderForm, setOrderForm] = useState({
    name: '',
    phone: '',
    address: '',
  })
  const [notification, setNotification] = useState('')

  // Load cart from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('cart')
    if (saved) setCart(JSON.parse(saved))
  }, [])

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  // Load products and settings
  useEffect(() => {
    Promise.all([
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/settings').then((r) => r.json()),
    ])
      .then(([prods, setts]) => {
        setProducts(prods || [])
        setSettings(setts)
      })
      .finally(() => setLoading(false))
  }, [])

  const addToCart = useCallback(
    (product: Product) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === product.id)
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          )
        }
        return [...prev, { ...product, quantity: 1 }]
      })
      setNotification(`${product.name} añadido al carrito`)
      setTimeout(() => setNotification(''), 2500)
    },
    []
  )

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    })
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0)

  const handleOrder = () => {
    if (!orderForm.name || !orderForm.phone || !orderForm.address) return

    const itemsText = cart
      .map((i) => `• ${i.name} x${i.quantity} — ${(i.price * i.quantity).toFixed(2)}€`)
      .join('\n')

    const message =
      `🛒 *NUEVO PEDIDO*\n\n` +
      `👤 *Cliente:* ${orderForm.name}\n` +
      `📞 *Teléfono:* ${orderForm.phone}\n` +
      `📍 *Dirección:* ${orderForm.address}\n\n` +
      `📦 *Productos:*\n${itemsText}\n\n` +
      `💰 *TOTAL: ${cartTotal.toFixed(2)}€*\n\n` +
      `💵 *Pago: Contra reembolso (efectivo al recibir)*`

    const whatsapp = settings.whatsappNumber || WHATSAPP_NUMBER
    const number = whatsapp.replace(/[^0-9]/g, '')
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
    setCart([])
    setOrderOpen(false)
    setCartOpen(false)
    setOrderForm({ name: '', phone: '', address: '' })
  }

  const whatsappContact = () => {
    const number = (settings.whatsappNumber || WHATSAPP_NUMBER).replace(/[^0-9]/g, '')
    window.open(`https://wa.me/${number}`, '_blank')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="text-emerald-600" size={24} />
            <span className="text-xl font-bold text-gray-800">
              {settings.storeName}
            </span>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full transition-colors font-medium"
          >
            <ShoppingCart size={18} />
            <span className="hidden sm:inline">Carrito</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Toast notification */}
      {notification && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-6 py-3 rounded-full shadow-lg text-sm font-medium transition-all">
          {notification}
        </div>
      )}

      {/* Banner */}
      {settings.bannerImage && (
        <div className="w-full h-64 md:h-96 overflow-hidden">
          <img
            src={settings.bannerImage}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Hero (when no banner) */}
      {!settings.bannerImage && (
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white py-16 px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            {settings.storeName}
          </h1>
          <p className="text-emerald-100 text-lg">
            Pago contra reembolso · Envío a domicilio
          </p>
        </div>
      )}

      {/* Products */}
      <main className="max-w-6xl mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">
          Nuestros Productos
        </h2>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <Package size={48} className="mx-auto mb-4 opacity-40" />
            <p className="text-lg">No hay productos disponibles</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <Package size={64} />
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h3 className="font-bold text-gray-800 text-lg mb-1">
                  {product.name}
                </h3>
                <p className="text-gray-500 text-sm mb-4 flex-1 line-clamp-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-2xl font-bold text-emerald-600">
                    {Number(product.price).toFixed(2)}€
                  </span>
                  <button
                    onClick={() => addToCart(product)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  >
                    <Plus size={16} />
                    Añadir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Cash on delivery badge */}
      <div className="max-w-6xl mx-auto px-4 pb-10">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">💵</span>
          <div>
            <p className="font-semibold text-emerald-800">Pago Contra Reembolso</p>
            <p className="text-emerald-600 text-sm">
              Paga en efectivo cuando recibas tu pedido. Sin tarjetas, sin preocupaciones.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 text-center py-6 text-sm">
        <p>{settings.storeName} · Pago contra reembolso</p>
      </footer>

      {/* WhatsApp FAB */}
      <button
        onClick={whatsappContact}
        className="fixed bottom-6 right-6 z-40 bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-colors"
        title="Contactar por WhatsApp"
      >
        <MessageCircle size={28} />
      </button>

      {/* Cart Overlay */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-black/40"
            onClick={() => setCartOpen(false)}
          />
          <div className="w-full max-w-md bg-white flex flex-col shadow-2xl">
            {/* Cart header */}
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <ShoppingCart size={22} className="text-emerald-600" />
                Tu Carrito
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={24} />
              </button>
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <ShoppingCart size={48} className="mx-auto mb-3 opacity-30" />
                  <p>Tu carrito está vacío</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 items-center bg-gray-50 rounded-xl p-3"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate text-sm">
                        {item.name}
                      </p>
                      <p className="text-emerald-600 font-bold">
                        {(item.price * item.quantity).toFixed(2)}€
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center font-bold text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-7 h-7 rounded-full text-red-400 hover:bg-red-50 flex items-center justify-center ml-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart footer */}
            {cart.length > 0 && (
              <div className="p-5 border-t space-y-3">
                <div className="flex justify-between text-lg font-bold text-gray-800">
                  <span>Total</span>
                  <span className="text-emerald-600">{cartTotal.toFixed(2)}€</span>
                </div>
                <div className="bg-emerald-50 rounded-lg px-3 py-2 text-xs text-emerald-700 font-medium">
                  💵 Pago contra reembolso — paga cuando recibas tu pedido
                </div>
                <button
                  onClick={() => {
                    setCartOpen(false)
                    setOrderOpen(true)
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  Hacer Pedido
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Modal */}
      {orderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">
                  Confirmar Pedido
                </h2>
                <button
                  onClick={() => setOrderOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Order summary */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2">
                <p className="font-semibold text-gray-700 text-sm mb-3">
                  Resumen del pedido:
                </p>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-sm text-gray-600"
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium">
                      {(item.price * item.quantity).toFixed(2)}€
                    </span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-gray-800">
                  <span>Total</span>
                  <span className="text-emerald-600">{cartTotal.toFixed(2)}€</span>
                </div>
              </div>

              {/* Cash on delivery notice */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6 text-sm text-yellow-800 font-medium">
                💵 Este pedido se paga en efectivo al recibir la entrega (contra reembolso)
              </div>

              {/* Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={orderForm.name}
                    onChange={(e) =>
                      setOrderForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="Tu nombre y apellidos"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    value={orderForm.phone}
                    onChange={(e) =>
                      setOrderForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="Tu número de teléfono"
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Dirección de entrega *
                  </label>
                  <textarea
                    value={orderForm.address}
                    onChange={(e) =>
                      setOrderForm((f) => ({ ...f, address: e.target.value }))
                    }
                    placeholder="Calle, número, piso, ciudad, código postal"
                    rows={3}
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>

              <button
                onClick={handleOrder}
                disabled={!orderForm.name || !orderForm.phone || !orderForm.address}
                className="mt-6 w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors text-lg"
              >
                <MessageCircle size={22} />
                Enviar Pedido por WhatsApp
              </button>
              <p className="text-center text-xs text-gray-400 mt-3">
                Se abrirá WhatsApp con tu pedido listo para enviar
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
