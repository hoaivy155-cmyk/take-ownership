
import { Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './CartContext'
import { AuthProvider } from './contexts/AuthContext'

import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import OrderLookup from './pages/OrderLookup'

import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminOverview from './pages/AdminOverview'
import AdminLogin from './pages/AdminLogin'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Header />

        <main>
          <Routes>

            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/orders" element={<OrderLookup />} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Admin Login */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Admin Overview */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminOverview />
                </ProtectedRoute>
              }
            />

            {/* Admin Products */}
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute role="admin">
                  <AdminProducts />
                </ProtectedRoute>
              }
            />

            {/* Admin Orders */}
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute role="admin">
                  <AdminOrders />
                </ProtectedRoute>
              }
            />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" />} />

          </Routes>
        </main>

      </CartProvider>
    </AuthProvider>
  )
}
