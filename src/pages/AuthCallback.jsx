import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check for error param first (?error=xxx)
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get("error");
    if (errorParam) {
      setError(errorParam);
      setTimeout(() => navigate("/login"), 3000);
      return;
    }

    // Read token from URL fragment (#token=xxx)
    const hash = window.location.hash.substring(1); // remove the #
    const hashParams = new URLSearchParams(hash);
    const token = hashParams.get("token");

    if (!token) {
      setError("No token received from Google");
      setTimeout(() => navigate("/login"), 3000);
      return;
    }

    login(token)
      .then((user) => {
        // Redirect based on role
        navigate(user.role === "Requester" ? "/dashboard" : "/reviewer", { replace: true });
      })
      .catch(() => {
        setError("Failed to fetch user profile");
        setTimeout(() => navigate("/login"), 3000);
      });
  }, [login, navigate]);

  if (error) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#c62828",
        }}
      >
        <h2>Login failed</h2>
        <p>{error}</p>
        <p style={{ color: "#666" }}>Redirecting to login...</p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#666",
      }}
    >
      <div>
        <h2>Completing sign-in...</h2>
        <p>Please wait while we set up your session.</p>
      </div>
    </div>
  );
}