import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-bg)" }}>
      <header
        style={{
          background: "var(--color-surface)",
          borderBottom: "1px solid var(--color-border)",
          padding: "0 var(--space-8)",
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <Link
          to={user?.role === "Reviewer" ? "/reviewer" : "/dashboard"}
          style={{
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <div
            style={{
              width: "28px",
              height: "28px",
              background: "var(--color-primary)",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontWeight: 700,
              fontSize: "0.9rem",
            }}
          >
            C
          </div>
          <span style={{ fontWeight: 600, color: "var(--color-text)", fontSize: "0.95rem" }}>
            Csyrus Workflow
          </span>
        </Link>

        {user && (
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.3rem 0.75rem",
                background: "var(--color-surface-hover)",
                borderRadius: "999px",
              }}
            >
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  background: "var(--color-primary)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: "0.85rem", color: "var(--color-text)" }}>
                {user.name?.split(" ")[0]}
              </span>
              <span
                className={`badge ${user.role === "Reviewer" ? "badge-approved" : "badge-low"}`}
                style={{ fontSize: "0.65rem" }}
              >
                {user.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="btn-secondary"
              style={{ padding: "0.35rem 0.85rem", fontSize: "0.85rem" }}
            >
              Logout
            </button>
          </div>
        )}
      </header>

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "var(--space-8)" }}>
        {children}
      </main>
    </div>
  );
}