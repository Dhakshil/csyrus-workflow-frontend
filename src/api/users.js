import api from "./client";

export const usersApi = {
  listReviewers: () => api.get("/users/reviewers").then((res) => res.data),
};