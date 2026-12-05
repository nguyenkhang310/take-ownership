import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { CartProvider } from './cart/CartContext'
import { AdminLayout } from './components/AdminLayout'
import { StoreLayout } from './components/StoreLayout'
import { ToastProvider } from './components/Toast'
import { ButtonLink, EmptyState, Panel } from './components/ui'
import { CartPage } from './pages/CartPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { CreditsPage } from './pages/CreditsPage'
import { HomePage } from './pages/HomePage'
import { OrderLookupPage } from './pages/OrderLookupPage'
import { ProductPage } from './pages/ProductPage'
const AdminChat = lazy(() => import('./chat/AdminChat'))
import { Compass } from './components/icons'

const OverviewPage = lazy(() => import('./pages/admin/OverviewPage').then((module) => ({ default: module.OverviewPage })))

const OrdersPage = lazy(() => import('./pages/admin/OrdersPage').then((module) => ({ default: module.OrdersPage })))

const ProductFormPage = lazy(() => import('./pages/admin/ProductFormPage').then((module) => ({ default: module.ProductFormPage })))

const ProductsPage = lazy(() => import('./pages/admin/ProductsPage').then((module) => ({ default: module.ProductsPage })))

const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: true, staleTime: 5_000 } },
})

function NotFound() {
  return (
    <div className="container-shop py-12">
      <Panel>
        <EmptyState
          icon={<Compass className="size-7" />}
          title="Không tìm thấy trang"
          description="Đường dẫn không tồn tại hoặc đã thay đổi."
          action={<ButtonLink to="/">Về cửa hàng</ButtonLink>}
        />
      </Panel>
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <StoreLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products/:id', element: <ProductPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/orders/:code', element: <ConfirmationPage /> },
      { path: '/tra-cuu-don-hang', element: <OrderLookupPage /> },
      { path: '/ghi-nhan-anh', element: <CreditsPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/new', element: <ProductFormPage /> },
      { path: 'products/:id', element: <ProductFormPage /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'chat', element: <AdminChat /> },
    ],
  },
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <ToastProvider>
          <Suspense fallback={<div role="status" className="container-shop py-16 text-muted">Đang tải trang…</div>}><RouterProvider router={router} /></Suspense>
        </ToastProvider>
      </CartProvider>
    </QueryClientProvider>
  )
}
