import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { CartProvider } from './components/CartProvider'
import Footer from './components/Footer'
import Header from './components/Header'
import AdminOrders from './pages/AdminOrders'
import AdminProductForm from './pages/AdminProductForm'
import AdminProducts from './pages/AdminProducts'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import Home from './pages/Home'
import OrderLookup from './pages/OrderLookup'
import Product from './pages/Product'
import './i18n'
import './index.css'

const queryClient = new QueryClient()

// BrowserRouter keeps the old scroll offset on navigation; open new pages at the top, but let Back/Forward keep theirs.
function ScrollToTop() {
  const { pathname } = useLocation()
  const navType = useNavigationType()
  useLayoutEffect(() => {
    if (navType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, navType])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex min-h-dvh flex-col">
            <Header />
            <main id="main" className="mx-auto w-full max-w-6xl flex-1 scroll-mt-24 px-6 py-10">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/products/:id" element={<Product />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/orders/lookup" element={<OrderLookup />} />
                <Route path="/orders/:code" element={<Confirmation />} />
                <Route path="/admin/products" element={<AdminProducts />} />
                <Route path="/admin/products/new" element={<AdminProductForm />} />
                <Route path="/admin/products/:id/edit" element={<AdminProductForm />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </QueryClientProvider>
  </StrictMode>,
)
