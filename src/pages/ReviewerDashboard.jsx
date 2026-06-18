import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { reviewerApi } from "../api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

const STATUS_COLORS = {
  PENDING: { bg: "#fff3e0", color: "#e65100" },
  APPROVED: { bg: "#e8f5e9", color: "#2e7d32" },
  REJECTED: { bg: "#ffebee", color: "#c62828" },
};

export default function ReviewerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("");

  // For approve/reject modal
  const [actionRequest, setActionRequest] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = () => {
    setLoading(true);
    reviewerApi
      .listAssigned(filter || undefined)
      .then((data) => {
        setRequests(data.items);
        setStats({
          total: data.total,
          pending: data.items.filter((r) => r.status === "PENDING").length,
          approved: data.items.filter((r) => r.status === "APPROVED").length,
          rejected: data.items.filter((r) => r.status === "REJECTED").length,
        });
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const openActionModal = (request, type) => {
    setActionRequest(request);
    setActionType(type);
    setComments("");
  };

  const closeModal = () => {
    setActionRequest(null);
    setActionType(null);
    setComments("");
  };

  const submitAction = async () => {
    if (!comments.trim()) {
      alert("Comments are required");
      return;
    }
    setSubmitting(true);
    try {
      if (actionType === "approve") {
        await reviewerApi.approve(actionRequest.id, comments);
      } else {
        await reviewerApi.reject(actionRequest.id, comments);
      }
      closeModal();
      loadRequests();
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to submit decision");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ marginBottom: "0.25rem", color: "#222" }}>Reviewer Dashboard</h1>
        <p style={{ color: "#666" }}>Requests assigned to you for review</p>
      </div>

      {/* Stats cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
        <StatCard label="Total Assigned" value={stats.total} color="#333" />
        <StatCard label="Pending" value={stats.pending} color="#e65100" />
        <StatCard label="Approved" value={stats.approved} color="#2e7d32" />
        <StatCard label="Rejected" value={stats.rejected} color="#c62828" />
      </div>

      {/* Filter buttons */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        {["", "PENDING", "APPROVED", "REJECTED"].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setFilter(s)}
            style={{
              padding: "0.4rem 1rem",
              background: filter === s ? "#4285f4" : "white",
              color: filter === s ? "white" : "#666",
              border: `1px solid ${filter === s ? "#4285f4" : "#ddd"}`,
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.9rem",
            }}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      {/* Requests list */}
      <div style={{ background: "white", borderRadius: "8px", padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
        {loading && <p style={{ color: "#666" }}>Loading...</p>}
        {error && <p style={{ color: "#c62828" }}>{error}</p>}
        {!loading && !error && requests.length === 0 && (
          <p style={{ color: "#999", textAlign: "center", padding: "2rem" }}>No requests match this filter.</p>
        )}
        {!loading && !error && requests.length > 0 && (
          <div>
            {requests.map((req) => (
              <div
                key={req.id}
                style={{
                  borderBottom: "1px solid #f0f0f0",
                  padding: "1rem 0",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                  gap: "1rem",
                }}
              >
                <div style={{ flex: 1 }}>
                  <Link to={`/requests/${req.id}`} style={{ color: "#4285f4", textDecoration: "none", fontWeight: 500 }}>
                    {req.title}
                  </Link>
                  <p style={{ color: "#666", fontSize: "0.85rem", margin: "0.25rem 0" }}>
                    {req.description.substring(0, 100)}
                    {req.description.length > 100 ? "..." : ""}
                  </p>
                  <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", fontSize: "0.8rem", color: "#999" }}>
                    <span>From: {req.creator?.name}</span>
                    <span>·</span>
                    <span>Priority: {req.priority}</span>
                    <span>·</span>
                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", alignItems: "end", gap: "0.5rem" }}>
                  <span
                    style={{
                      background: STATUS_COLORS[req.status].bg,
                      color: STATUS_COLORS[req.status].color,
                      padding: "0.2rem 0.6rem",
                      borderRadius: "12px",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {req.status}
                  </span>
                  {req.status === "PENDING" && (
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        onClick={() => openActionModal(req, "approve")}
                        style={{
                          padding: "0.3rem 0.75rem",
                          background: "#2e7d32",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => openActionModal(req, "reject")}
                        style={{
                          padding: "0.3rem 0.75rem",
                          background: "#c62828",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                        }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action modal */}
      {actionRequest && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              padding: "2rem",
              borderRadius: "8px",
              maxWidth: "500px",
              width: "90%",
            }}
          >
            <h2 style={{ marginBottom: "0.5rem", color: "#222" }}>
              {actionType === "approve" ? "Approve Request" : "Reject Request"}
            </h2>
            <p style={{ color: "#666", marginBottom: "1rem" }}>{actionRequest.title}</p>

            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "#333" }}>
              Comments <span style={{ color: "#c62828" }}>*</span>
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              autoFocus
              placeholder={actionType === "approve" ? "Explain why this is approved..." : "Explain why this is rejected..."}
              style={{
                width: "100%",
                padding: "0.6rem",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "1rem",
                resize: "vertical",
              }}
            />

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", justifyContent: "flex-end" }}>
              <button
                onClick={closeModal}
                style={{
                  padding: "0.6rem 1.2rem",
                  background: "transparent",
                  color: "#666",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={submitAction}
                disabled={submitting}
                style={{
                  padding: "0.6rem 1.2rem",
                  background: submitting ? "#aaa" : actionType === "approve" ? "#2e7d32" : "#c62828",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: submitting ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Submitting..." : actionType === "approve" ? "Confirm Approve" : "Confirm Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div
      style={{
        background: "white",
        padding: "1.25rem",
        borderRadius: "8px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        borderLeft: `4px solid ${color}`,
      }}
    >
      <div style={{ color: "#999", fontSize: "0.85rem", marginBottom: "0.25rem" }}>{label}</div>
      <div style={{ fontSize: "1.75rem", fontWeight: "bold", color }}>{value}</div>
    </div>
  );
}