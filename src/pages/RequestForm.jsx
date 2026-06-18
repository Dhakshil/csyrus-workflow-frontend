import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { requestsApi, usersApi } from "../api";
import Layout from "../components/Layout";

export default function RequestForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    reviewer_id: "",
  });
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const promises = [usersApi.listReviewers()];
    if (isEdit) {
      promises.push(requestsApi.get(id));
    }

    Promise.all(promises)
      .then(([reviewersData, existingRequest]) => {
        // Defensive: ensure reviewersData is always an array
        const safeReviewers = Array.isArray(reviewersData) ? reviewersData : [];
        setReviewers(safeReviewers);

        // AUTO-SELECT: if there's exactly one reviewer, default to them
        // (unless we're editing an existing request — keep its original reviewer)
        if (!isEdit && safeReviewers.length === 1) {
          setFormData((prev) => ({ ...prev, reviewer_id: safeReviewers[0].id }));
        }

        if (existingRequest) {
          setFormData({
            title: existingRequest.title,
            description: existingRequest.description,
            priority: existingRequest.priority,
            reviewer_id: existingRequest.reviewer_id,
          });
        }
      })
      .catch((err) => {
        console.error("Failed to load form data:", err);
        setError("Failed to load form data. Is the backend running?");
      })
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (isEdit) {
        await requestsApi.update(id, formData);
      } else {
        await requestsApi.create(formData);
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save request");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <h1 style={{ marginBottom: "1.5rem", color: "#222" }}>
          {isEdit ? "Edit Request" : "New Approval Request"}
        </h1>

        {error && (
          <div
            style={{
              background: "#ffebee",
              color: "#c62828",
              padding: "0.75rem",
              borderRadius: "4px",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        {reviewers.length === 0 && (
          <div
            style={{
              background: "#fff3e0",
              color: "#e65100",
              padding: "0.75rem",
              borderRadius: "4px",
              marginBottom: "1rem",
            }}
          >
            ⚠️ No reviewers exist yet. Ask someone to sign up as a Reviewer first,
            or sign up as a Reviewer yourself with a different Gmail.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "#333" }}>
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={255}
              style={{ width: "100%", padding: "0.6rem", border: "1px solid #ddd", borderRadius: "4px", fontSize: "1rem" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "#333" }}>
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5}
              style={{ width: "100%", padding: "0.6rem", border: "1px solid #ddd", borderRadius: "4px", fontSize: "1rem", resize: "vertical" }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "#333" }}>
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              style={{ width: "100%", padding: "0.6rem", border: "1px solid #ddd", borderRadius: "4px", fontSize: "1rem" }}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "#333" }}>
              Assign to Reviewer
            </label>
            <select
              name="reviewer_id"
              value={formData.reviewer_id}
              onChange={handleChange}
              required
              style={{ width: "100%", padding: "0.6rem", border: "1px solid #ddd", borderRadius: "4px", fontSize: "1rem" }}
            >
              <option value="">Select a reviewer...</option>
              {reviewers.map((rev) => (
                <option key={rev.id} value={rev.id}>
                  {rev.name} ({rev.email})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              type="submit"
              disabled={saving || reviewers.length === 0}
              style={{
                padding: "0.75rem 1.5rem",
                background: saving ? "#aaa" : "#4285f4",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: saving ? "not-allowed" : "pointer",
                fontSize: "1rem",
              }}
            >
              {saving ? "Saving..." : isEdit ? "Update Request" : "Create Request"}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              style={{
                padding: "0.75rem 1.5rem",
                background: "transparent",
                color: "#666",
                border: "1px solid #ddd",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "1rem",
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}