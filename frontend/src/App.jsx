//import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import HomePage from './pages/HomePage'
import BuyTicketPage from './pages/BuyTicketPage'
import BookingPage from './pages/BookingPage'
import SupportPage from './pages/SupportPage'
import ToursListPage from './pages/ToursListPage'
import ToursByCategoryPage from './pages/ToursByCategoryPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import TourPage from './pages/TourPage'
import PaymentPage from './pages/PaymentPage'             
import PaymentSuccessPage from './pages/PaymentSuccessPage' 
import VerifyCodePage from './pages/VerifyCodePage'
import SupportAdminPage from './pages/SupportAdminPage'
import SupportStatsPage from './pages/SupportStatsPage'
import { CartProvider } from './context/CartContext'
import CartPage from './pages/CartPage'

function App() {
  return (
    <CartProvider>
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/buy-ticket" element={<BuyTicketPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/tours" element={<ToursListPage />} />
        <Route path="/tours/category/:category" element={<ToursByCategoryPage />} />
        <Route path="/tour/:id" element={<TourPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/payment-success" element={<PaymentSuccessPage />} />
        <Route path="/verify-code" element={<VerifyCodePage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/support-admin" element={<SupportAdminPage />} />
        <Route path="/support-stats" element={<SupportStatsPage />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </Router>
    </CartProvider>
  )
}

export default App