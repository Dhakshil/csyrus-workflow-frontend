import { useState } from "react";
import { authApi } from "../api";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (role) => {
    setLoading(true);
    setError(null);
    try {
      const { authorization_url } = await authApi.getGoogleLoginUrl(role);
      window.location.href = authorization_url;
    } catch (err) {
      setError("Failed to start Google login. Is the backend running?");
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-bg)",
        padding: "1rem",
      }}
    >
      <div
        style={{
          background: "var(--color-surface)",
          padding: "3rem",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-lg)",
          maxWidth: "420px",
          width: "100%",
        }}
      >
        {/* Logo + title */}
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              background: "var(--color-primary)",
              borderRadius: "12px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 700,
              fontSize: "1.5rem",
              marginBottom: "1rem",
            }}
          >
            C
          </div>
          <h1 style={{ marginBottom: "0.5rem", fontSize: "1.5rem" }}>
            Csyrus Workflow
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", margin: 0 }}>
            Sign in to manage approval requests
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "var(--status-rejected-bg)",
              color: "var(--status-rejected-fg)",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-sm)",
              marginBottom: "1.5rem",
              fontSize: "0.85rem",
            }}
          >
            {error}
          </div>
        )}

        <p
          style={{
            color: "var(--color-text-subtle)",
            fontSize: "0.8rem",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            marginBottom: "0.75rem",
            textAlign: "center",
          }}
        >
          Choose your role to continue
        </p>

        <button
          onClick={() => handleLogin("Requester")}
          disabled={loading}
          className="btn-primary"
          style={{
            width: "100%",
            padding: "0.85rem",
            fontSize: "0.95rem",
            marginBottom: "0.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          {loading ? "Redirecting..." : "Continue as Requester"}
        </button>

        <button
          onClick={() => handleLogin("Reviewer")}
          disabled={loading}
          className="btn-secondary"
          style={{ width: "100%", padding: "0.85rem", fontSize: "0.95rem" }}
        >
          Continue as Reviewer
        </button>

        <p
          style={{
            color: "var(--color-text-subtle)",
            fontSize: "0.75rem",
            textAlign: "center",
            marginTop: "1.5rem",
            marginBottom: 0,
          }}
        >
          You'll be redirected to Google to sign in securely.
        </p>
      </div>
    </div>
  );
}