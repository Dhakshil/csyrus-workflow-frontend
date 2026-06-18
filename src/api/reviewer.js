import api from "./client";

export const reviewerApi = {
  listAssigned: (status, skip = 0, limit = 50) =>
    api
      .get("/reviewer/requests", { params: { status, skip, limit } })
      .then((res) => res.data),

  approve: (id, comments) =>
    api.post(`/reviewer/requests/${id}/approve`, { comments }).then((res) => res.data),

  reject: (id, comments) =>
    api.post(`/reviewer/requests/${id}/reject`, { comments }).then((res) => res.data),
};