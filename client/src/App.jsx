import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";
import { ThemeProvider } from "./context/ThemeContext";
import AdminLayout from "./layouts/AdminLayout";
import GuardLayout from "./layouts/GuardLayout";
import AdminAlerts from "./pages/AdminAlerts";
import AdminFleet from "./pages/AdminFleet";
import AdminGuards from "./pages/AdminGuards";
import AdminOverview from "./pages/AdminOverview";
import AdminReports from "./pages/AdminReports";
import AdminMessages from "./pages/AdminMessages";
import GuardHistory from "./pages/GuardHistory";
import GuardLogEntry from "./pages/GuardLogEntry";
import GuardOverview from "./pages/GuardOverview";
import GuardMessages from "./pages/GuardMessages";
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <DataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/login/:role" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route element={<ProtectedRoute role="guard" />}>
              <Route path="/guard" element={<GuardLayout />}>
                <Route index element={<GuardOverview />} />
                <Route path="log-entry" element={<GuardLogEntry />} />
                <Route path="history" element={<GuardHistory />} />
                <Route path="messages" element={<GuardMessages />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="fleet" element={<AdminFleet />} />
                <Route path="guards" element={<AdminGuards />} />
                <Route path="alerts" element={<AdminAlerts />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="messages" element={<AdminMessages />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </DataProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}
