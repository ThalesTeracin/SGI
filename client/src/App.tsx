import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { LoginPage } from "./pages/Login/LoginPage";
import { DashboardPage } from "./pages/Dashboard/DashboardPage";
import { ClientsList } from "./pages/Clients/ClientsList";
import { ClientForm } from "./pages/Clients/ClientForm";
import { ClientDetails } from "./pages/Clients/ClientDetails";
import { UnitsList } from "./pages/Units/UnitsList";
import { UnitForm } from "./pages/Units/UnitForm";
import { UnitDetails } from "./pages/Units/UnitDetails";
import { EquipmentsList } from "./pages/Equipments/EquipmentsList";
import { EquipmentForm } from "./pages/Equipments/EquipmentForm";
import { EquipmentDetails } from "./pages/Equipments/EquipmentDetails";
import { PublicQRPage } from "./pages/Equipments/PublicQRPage";
import { ForgotPasswordPage } from "./pages/Auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/Auth/ResetPasswordPage";
import { ChangePasswordPage } from "./pages/Auth/ChangePasswordPage";
import { InspectionsList } from "./pages/Inspections/InspectionsList";
import { InspectionForm } from "./pages/Inspections/InspectionForm";
import { InspectionDetails } from "./pages/Inspections/InspectionDetails";
import { CalendarPage } from "./pages/Inspections/CalendarPage";
import { UsersList } from "./pages/Users/UsersList";
import { UserForm } from "./pages/Users/UserForm";
import { BillingPage } from "./pages/Billing/BillingPage";
import { BillingSuccessPage } from "./pages/Billing/BillingSuccessPage";
import { PortalDashboard } from "./pages/Portal/PortalDashboard";
import { PortalInspections } from "./pages/Portal/PortalInspections";
import { PortalInspectionDetails } from "./pages/Portal/PortalInspectionDetails";
import { PortalEquipments } from "./pages/Portal/PortalEquipments";
import { useAnalytics } from "./hooks/useAnalytics";
import "./index.css";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function ClientRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "client") return <>{children}</>;
  return <Navigate to="/dashboard" replace />;
}

function HomeRoute() {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === "client") return <Navigate to="/portal" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  useAnalytics();
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/qr/:qrCode" element={<PublicQRPage />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/clients" element={<ProtectedRoute><ClientsList /></ProtectedRoute>} />
      <Route path="/clients/new" element={<ProtectedRoute><ClientForm /></ProtectedRoute>} />
      <Route path="/clients/edit/:id" element={<ProtectedRoute><ClientForm /></ProtectedRoute>} />
      <Route path="/clients/:id" element={<ProtectedRoute><ClientDetails /></ProtectedRoute>} />
      <Route path="/units" element={<ProtectedRoute><UnitsList /></ProtectedRoute>} />
      <Route path="/units/new" element={<ProtectedRoute><UnitForm /></ProtectedRoute>} />
      <Route path="/units/edit/:id" element={<ProtectedRoute><UnitForm /></ProtectedRoute>} />
      <Route path="/units/:id" element={<ProtectedRoute><UnitDetails /></ProtectedRoute>} />
      <Route path="/equipments" element={<ProtectedRoute><EquipmentsList /></ProtectedRoute>} />
      <Route path="/equipments/new" element={<ProtectedRoute><EquipmentForm /></ProtectedRoute>} />
      <Route path="/equipments/edit/:id" element={<ProtectedRoute><EquipmentForm /></ProtectedRoute>} />
      <Route path="/equipments/:id" element={<ProtectedRoute><EquipmentDetails /></ProtectedRoute>} />
      <Route path="/inspections" element={<ProtectedRoute><InspectionsList /></ProtectedRoute>} />
      <Route path="/inspections/calendar" element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
      <Route path="/inspections/new" element={<ProtectedRoute><InspectionForm /></ProtectedRoute>} />
      <Route path="/inspections/:id" element={<ProtectedRoute><InspectionDetails /></ProtectedRoute>} />
      <Route path="/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><UsersList /></ProtectedRoute>} />
      <Route path="/users/new" element={<ProtectedRoute><UserForm /></ProtectedRoute>} />
      <Route path="/users/edit/:id" element={<ProtectedRoute><UserForm /></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute><BillingPage /></ProtectedRoute>} />
      <Route path="/billing/success" element={<ProtectedRoute><BillingSuccessPage /></ProtectedRoute>} />
      <Route path="/portal" element={<ClientRoute><PortalDashboard /></ClientRoute>} />
      <Route path="/portal/inspections" element={<ClientRoute><PortalInspections /></ClientRoute>} />
      <Route path="/portal/inspections/:id" element={<ClientRoute><PortalInspectionDetails /></ClientRoute>} />
      <Route path="/portal/equipments" element={<ClientRoute><PortalEquipments /></ClientRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
