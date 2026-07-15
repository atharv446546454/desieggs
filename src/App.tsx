import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { SplashScreen } from "./components/SplashScreen";
import { VendorLayout } from "./layouts/VendorLayout";
import { OwnerLayout } from "./layouts/OwnerLayout";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { VendorDashboard } from "./pages/vendor/VendorDashboard";
import { PlaceOrderPage } from "./pages/vendor/PlaceOrderPage";
import { OrderHistoryPage } from "./pages/vendor/OrderHistoryPage";
import { VendorProfilePage } from "./pages/vendor/VendorProfilePage";
import { OwnerDashboard } from "./pages/owner/OwnerDashboard";
import { CalendarPage } from "./pages/owner/CalendarPage";
import { VendorManagementPage } from "./pages/owner/VendorManagementPage";
import { OrderManagementPage } from "./pages/owner/OrderManagementPage";
import { AnalyticsPage } from "./pages/owner/AnalyticsPage";

export default function App() {
  return (
    <SplashScreen>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Vendor routes */}
            <Route
              path="/vendor"
              element={
                <ProtectedRoute role="vendor">
                  <VendorLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<VendorDashboard />} />
              <Route path="place-order" element={<PlaceOrderPage />} />
              <Route path="history" element={<OrderHistoryPage />} />
              <Route path="profile" element={<VendorProfilePage />} />
            </Route>

            {/* Owner routes */}
            <Route
              path="/owner"
              element={
                <ProtectedRoute role="owner">
                  <OwnerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<OwnerDashboard />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="vendors" element={<VendorManagementPage />} />
              <Route path="orders" element={<OrderManagementPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </SplashScreen>
  );
}
