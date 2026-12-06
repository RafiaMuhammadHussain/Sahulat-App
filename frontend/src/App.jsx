import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import TrackPublic from "./pages/TrackPublic.jsx";
import NotFound from "./pages/NotFound.jsx";
import Services from "./pages/customer/Services.jsx";
import BookService from "./pages/customer/BookService.jsx";
import MyBookings from "./pages/customer/MyBookings.jsx";
import BookingDetail from "./pages/customer/BookingDetail.jsx";
import Wallet from "./pages/customer/Wallet.jsx";
import Receipt from "./pages/customer/Receipt.jsx";
import Apply from "./pages/provider/Apply.jsx";
import ProviderDashboard from "./pages/provider/ProviderDashboard.jsx";
import Jobs from "./pages/provider/Jobs.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import Applications from "./pages/admin/Applications.jsx";
import AllBookings from "./pages/admin/AllBookings.jsx";

const CUSTOMER = ["customer"];
const PROVIDER = ["provider"];
const ADMIN = ["admin"];

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/track" element={<TrackPublic />} />
      <Route path="/track/:trackingNumber" element={<TrackPublic />} />

      {/* Customer */}
      <Route path="/services" element={<ProtectedRoute roles={CUSTOMER}><Services /></ProtectedRoute>} />
      <Route path="/book/:providerId" element={<ProtectedRoute roles={CUSTOMER}><BookService /></ProtectedRoute>} />
      <Route path="/bookings" element={<ProtectedRoute roles={CUSTOMER}><MyBookings /></ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute roles={CUSTOMER}><Wallet /></ProtectedRoute>} />

      {/* Shared by every role. The server checks ownership. */}
      <Route path="/bookings/:id" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
      <Route path="/receipt/:bookingId" element={<ProtectedRoute><Receipt /></ProtectedRoute>} />

      {/* Provider */}
      <Route path="/provider" element={<ProtectedRoute roles={PROVIDER}><ProviderDashboard /></ProtectedRoute>} />
      <Route path="/provider/apply" element={<ProtectedRoute roles={PROVIDER}><Apply /></ProtectedRoute>} />
      <Route path="/provider/jobs" element={<ProtectedRoute roles={PROVIDER}><Jobs /></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={ADMIN}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/applications" element={<ProtectedRoute roles={ADMIN}><Applications /></ProtectedRoute>} />
      <Route path="/admin/bookings" element={<ProtectedRoute roles={ADMIN}><AllBookings /></ProtectedRoute>} />

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
