import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { requestsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

const STATUS_COLORS = {
  PENDING: { bg: "#fff3e0", color: "#e65100" },
  APPROVED: { bg: "#e8f5e9", color: "#2e7d32" },
  REJECTED: { bg: "#ffebee", color: "#c62828" },
};

export default function RequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    requestsApi
      .get(id)
      .then(setRequest)
      .catch((err) => setError(err.response?.data?.detail || "Failed to load"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this request?")) return;
    setDeleting(true);
    try {
      await requestsApi.delete(id);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div style={{ background: "#ffebee", color: "#c62828", padding: "1rem", borderRadius: "4px" }}>
          {error}
        </div>
        <Link to="/dashboard" style={{ color: "#4285f4", marginTop: "1rem", display: "inline-block" }}>
          ← Back to dashboard
        </Link>
      </Layout>
    );
  }

  const isCreator = user?.id === request.created_by;
  const isReviewer = user?.id === request.reviewer_id;
  const canEditOrDelete = isCreator && request.status === "PENDING";

  return (
    <Layout>
      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Link to="/dashboard" style={{ color: "#666", textDecoration: "none", marginBottom: "1rem", display: "inline-block" }}>
          ← Back to dashboard
        </Link>

        <div
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
            <h1 style={{ color: "#222", margin: 0 }}>{request.title}</h1>
            <span
              style={{
                background: STATUS_COLORS[request.status].bg,
                color: STATUS_COLORS[request.status].color,
                padding: "0.3rem 0.9rem",
                borderRadius: "12px",
                fontSize: "0.85rem",
                fontWeight: 600,
              }}
            >
              {request.status}
            </span>
          </div>

          <div style={{ color: "#666", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
            <span>Priority: <strong>{request.priority}</strong></span>
            <span style={{ margin: "0 0.75rem" }}>·</span>
            <span>Created: {new Date(request.created_at).toLocaleString()}</span>
          </div>

          <div style={{ marginBottom: "2rem" }}>
            <h3 style={{ color: "#333", marginBottom: "0.5rem" }}>Description</h3>
            <p style={{ color: "#555", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {request.description}
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "2rem" }}>
            <div>
              <h4 style={{ color: "#999", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                Created By
              </h4>
              <p style={{ color: "#333" }}>{request.creator?.name}</p>
              <p style={{ color: "#999", fontSize: "0.85rem" }}>{request.creator?.email}</p>
            </div>
            <div>
              <h4 style={{ color: "#999", fontSize: "0.8rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                Reviewer
              </h4>
              <p style={{ color: "#333" }}>{request.reviewer?.name}</p>
              <p style={{ color: "#999", fontSize: "0.85rem" }}>{request.reviewer?.email}</p>
            </div>
          </div>

          {/* Review actions history */}
          {request.review_actions?.length > 0 && (
            <div style={{ borderTop: "1px solid #eee", paddingTop: "1rem" }}>
              <h3 style={{ color: "#333", marginBottom: "0.75rem" }}>Review History</h3>
              {request.review_actions.map((action) => (
                <div
                  key={action.id}
                  style={{
                    background: "#f9f9f9",
                    padding: "0.75rem",
                    borderRadius: "4px",
                    marginBottom: "0.5rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
                    <strong style={{ color: action.action === "APPROVED" ? "#2e7d32" : "#c62828" }}>
                      {action.action}
                    </strong>
                    <span style={{ color: "#999", fontSize: "0.85rem" }}>
                      {new Date(action.reviewed_at).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ color: "#555", marginBottom: "0.25rem" }}>{action.comments}</p>
                  <p style={{ color: "#999", fontSize: "0.8rem" }}>— {action.reviewer?.name}</p>
                </div>
              ))}
            </div>
          )}

          {/* Action buttons (only for creator, only if pending) */}
          {canEditOrDelete && (
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button
                onClick={() => navigate(`/requests/${id}/edit`)}
                style={{
                  padding: "0.6rem 1.2rem",
                  background: "white",
                  color: "#4285f4",
                  border: "1px solid #4285f4",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  padding: "0.6rem 1.2rem",
                  background: "white",
                  color: "#c62828",
                  border: "1px solid #c62828",
                  borderRadius: "4px",
                  cursor: deleting ? "not-allowed" : "pointer",
                }}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}