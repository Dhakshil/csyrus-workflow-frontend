import api from "./client";

export const authApi = {
  getGoogleLoginUrl: (role = "Requester") =>
    api.get(`/auth/google/login?role=${role}`).then((res) => res.data),

  getCurrentUser: () => api.get("/auth/me").then((res) => res.data),
};