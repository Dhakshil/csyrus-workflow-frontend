import api from "./client";

export const requestsApi = {
  list: (skip = 0, limit = 50) =>
    api.get("/requests", { params: { skip, limit } }).then((res) => res.data),

  get: (id) => api.get(`/requests/${id}`).then((res) => res.data),

  create: (data) => api.post("/requests", data).then((res) => res.data),

  update: (id, data) => api.put(`/requests/${id}`, data).then((res) => res.data),

  delete: (id) => api.delete(`/requests/${id}`),
};