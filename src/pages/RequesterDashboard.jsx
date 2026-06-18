import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requestsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

const STATUS_COLORS = {
  PENDING: { bg: "#fff3e0", color: "#e65100" },
  APPROVED: { bg: "#e8f5e9", color: "#2e7d32" },
  REJECTED: { bg: "#ffebee", color: "#c62828" },
};

const PRIORITY_COLORS = {
  LOW: { bg: "#e3f2fd", color: "#1565c0" },
  MEDIUM: { bg: "#fff8e1", color: "#f57f17" },
  HIGH: { bg: "#ffebee", color: "#c62828" },
};

export default function RequesterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    requestsApi
      .list()
      .then((data) => {
        setRequests(data.items);
        setStats({
          total: data.total,
          pending: data.items.filter((r) => r.status === "PENDING").length,
          approved: data.items.filter((r) => r.status === "APPROVED").length,
          rejected: data.items.filter((r) => r.status === "REJECTED").length,
        });
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load requests"))
      .finally(() => setLoading(false));
  }, []);
  

  return (
    <Layout>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ marginBottom: "0.25rem", color: "#222" }}>Welcome, {user?.name?.split(" ")[0]}</h1>
        <p style={{ color: "#666" }}>Here's an overview of your approval requests</p>
      </div>

      {/* Stats cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <StatCard label="Total" value={stats.total} color="#333" />
        <StatCard label="Pending" value={stats.pending} color="#e65100" />
        <StatCard label="Approved" value={stats.approved} color="#2e7d32" />
        <StatCard label="Rejected" value={stats.rejected} color="#c62828" />
      </div>

      {/* Recent activity */}
      <div
        style={{
          background: "white",
          borderRadius: "8px",
          padding: "1.5rem",
          boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h2 style={{ color: "#333" }}>My Requests</h2>
          <Link
            to="/requests/new"
            style={{
              background: "#4285f4",
              color: "white",
              padding: "0.5rem 1rem",
              borderRadius: "4px",
              textDecoration: "none",
              fontSize: "0.9rem",
            }}
          >
            + New Request
          </Link>
        </div>

        {loading && <p style={{ color: "#666" }}>Loading...</p>}
        {error && <p style={{ color: "#c62828" }}>{error}</p>}
        {!loading && !error && requests.length === 0 && (
          <p style={{ color: "#999", textAlign: "center", padding: "2rem" }}>
            No requests yet. Click "New Request" to create one.
          </p>
        )}
        {!loading && !error && requests.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr style={{ borderBottom: "2px solid #eee", textAlign: "left" }}>
                <th style={{ padding: "0.5rem" }}>Title</th>
                <th style={{ padding: "0.5rem" }}>Priority</th>
                <th style={{ padding: "0.5rem" }}>Status</th>
                <th style={{ padding: "0.5rem" }}>Reviewer</th>
                <th style={{ padding: "0.5rem" }}>Reviewer Comments</th>
                <th style={{ padding: "0.5rem" }}>Created</th>
                <th style={{ padding: "0.5rem", textAlign: "right" }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const latestAction = req.review_actions && req.review_actions.length > 0
                  ? req.review_actions[0]
                  : null;

                return (
                  <tr
                    key={req.id}
                    onClick={() => navigate(`/requests/${req.id}`)}
                    style={{
                      borderBottom: "1px solid #f0f0f0",
                      cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#f8f9fa"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "0.75rem 0.5rem" }}>
                      <div style={{ fontWeight: 500, color: "#222" }}>{req.title}</div>
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem" }}>
                      <Badge colors={PRIORITY_COLORS[req.priority]}>{req.priority}</Badge>
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem" }}>
                      <Badge colors={STATUS_COLORS[req.status]}>{req.status}</Badge>
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem", color: "#666", fontSize: "0.9rem" }}>
                      {req.reviewer?.name}
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem", color: "#555", fontSize: "0.85rem", maxWidth: "300px" }}>
                      {latestAction ? (
                        <div>
                          <div style={{ fontStyle: "italic", color: "#888", fontSize: "0.75rem", marginBottom: "0.15rem" }}>
                            {latestAction.action} — {new Date(latestAction.reviewed_at).toLocaleDateString()}
                          </div>
                          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {latestAction.comments}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: "#ccc" }}>Awaiting review</span>
                      )}
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem", color: "#999", fontSize: "0.85rem" }}>
                      {new Date(req.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "0.75rem 0.5rem", textAlign: "right" }}>
                      <span
                        style={{
                          color: "#4285f4",
                          fontSize: "0.85rem",
                          fontWeight: 500,
                        }}
                      >
                        View →
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div
      className="card"
      style={{
        padding: "1.25rem",
        borderLeft: `4px solid ${color}`,
      }}
    >
      <div style={{ color: "var(--color-text-subtle)", fontSize: "0.8rem", marginBottom: "0.25rem" }}>
        {label}
      </div>
      <div style={{ fontSize: "1.75rem", fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function Badge({ colors, children }) {
  // Map old color objects to new badge classes
  const classMap = {
    PENDING: "badge-pending",
    APPROVED: "badge-approved",
    REJECTED: "badge-rejected",
    LOW: "badge-low",
    MEDIUM: "badge-medium",
    HIGH: "badge-high",
  };
  const cls = classMap[children] || "";
  return <span className={`badge ${cls}`}>{children}</span>;
}