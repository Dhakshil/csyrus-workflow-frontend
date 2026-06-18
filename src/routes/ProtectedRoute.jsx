import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div style={{ padding: "2rem", textAlign: "center" }}>Loading...</div>;
  }

  if (!user) {
    // Redirect to login, remembering where they were trying to go
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user.role !== role) {
    // Wrong role → redirect to their own dashboard
    return <Navigate to={user.role === "Requester" ? "/dashboard" : "/reviewer"} replace />;
  }

  return children;
}