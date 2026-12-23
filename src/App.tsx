import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home/index';
import Products from './pages/Products/index';
import ProductDetail from './pages/ProductDetail/index';
import Artisans from './pages/Artisans/index';
import ArtisanDetail from './pages/ArtisanDetail/index';
import Trace from './pages/Trace/index';
import MapPage from './pages/Map/index';
import Header from '@/components/layout/Header';
import Login from './pages/Auth/Login';
import RegisterBuyer from './pages/Auth/RegisterBuyer';
import RegisterArtisan from './pages/Auth/RegisterArtisan';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';
import QuoteList from './pages/Quote/index';
import NewQuote from './pages/Quote/New';
import QuoteDetail from './pages/Quote/Detail';
import Batches from './pages/Batches/index';
import NewsList from './pages/News/index';
import NewsDetail from './pages/News/Detail';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import ArtisanOverview from './pages/Dashboard/Artisan/index';
import ArtisanProfileEdit from './pages/Dashboard/Artisan/Profile';
import ArtisanMyProducts from './pages/Dashboard/Artisan/Products';
import NewProduct from './pages/Dashboard/Artisan/NewProduct';
import NewBatch from './pages/Dashboard/Artisan/NewBatch';
import MyBatches from './pages/Dashboard/Artisan/Batches';
import BatchDetail from './pages/Dashboard/Artisan/BatchDetail';
import AdminOverview from './pages/Dashboard/Admin/index';
import AdminArtisans from './pages/Dashboard/Admin/Artisans';
import AdminUsers from './pages/Dashboard/Admin/Users';
import AdminQuotes from './pages/Dashboard/Admin/Quotes';
import AdminNews from './pages/Dashboard/Admin/News';
import CartPage from './pages/Cart/index';
import OrdersPage from './pages/Orders/index';
import { AuthProvider } from '@/context/AuthContext';

const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password'];

function AppShell() {
  const { pathname } = useLocation();
  const isAuthRoute = AUTH_ROUTES.some(
    (r) => pathname === r || pathname.startsWith(r + '/')
  );

  return (
    <>
      {!isAuthRoute && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/artisans" element={<Artisans />} />
        <Route path="/artisans/:id" element={<ArtisanDetail />} />
        <Route path="/trace/:batchId" element={<Trace />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<RegisterBuyer />} />
        <Route path="/register/artisan" element={<RegisterArtisan />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/quote" element={<QuoteList />} />
        <Route path="/quote/new" element={<NewQuote />} />
        <Route path="/quote/:id" element={<QuoteDetail />} />
        <Route path="/batches" element={<Batches />} />
        <Route path="/news" element={<NewsList />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />

        {/* ─── Artisan Dashboard ─── */}
        <Route
          path="/dashboard/artisan"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <ArtisanOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/profile"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <ArtisanProfileEdit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/products"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <ArtisanMyProducts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/products/new"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <NewProduct />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/batches"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <MyBatches />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/batches/new"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <NewBatch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/artisan/batches/:id"
          element={
            <ProtectedRoute roles={['ARTISAN']}>
              <BatchDetail />
            </ProtectedRoute>
          }
        />

        {/* ─── Admin Dashboard ─── */}
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/artisans"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminArtisans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/users"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/quotes"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminQuotes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/admin/news"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminNews />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}