import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Login from "./pages/Login";
import AuthCallback from "./pages/AuthCallback";
import RequesterDashboard from "./pages/RequesterDashboard";
import ReviewerDashboard from "./pages/ReviewerDashboard";
import RequestForm from "./pages/RequestForm";
import RequestDetail from "./pages/RequestDetail";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected routes - Requester */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="Requester">
                <RequesterDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected routes - Reviewer */}
          <Route
            path="/reviewer"
            element={
              <ProtectedRoute role="Reviewer">
                <ReviewerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Shared protected routes (both roles can view request details) */}
          <Route
            path="/requests/new"
            element={
              <ProtectedRoute role="Requester">
                <RequestForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute>
                <RequestDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests/:id/edit"
            element={
              <ProtectedRoute role="Requester">
                <RequestForm />
              </ProtectedRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}