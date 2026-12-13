import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import AdminPortal from './admin/AdminPortal'
import CartDrawer from './components/CartDrawer'
import { CartProvider } from './context/CartContext'
import StorePage from './StorePage'
import PaymentPage from './PaymentPage'
import StoryPage from './StoryPage'
import TrackPage from './TrackPage'

// Pages that show the navbar share one cart, so it survives moving between them.
function ShopLayout() {
  return (
    <CartProvider>
      <Outlet />
      <CartDrawer />
    </CartProvider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/" element={<StorePage />} />
          <Route path="/story" element={<StoryPage />} />
        </Route>
        <Route path="/pay" element={<PaymentPage />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/western/admin/*" element={<AdminPortal />} />
      </Routes>
    </BrowserRouter>
  )
}
