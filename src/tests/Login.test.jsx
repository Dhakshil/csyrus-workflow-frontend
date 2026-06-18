import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "../pages/Login";

vi.mock("../api", () => ({
  authApi: {
    getGoogleLoginUrl: vi.fn().mockResolvedValue({
      authorization_url: "https://accounts.google.com/o/oauth2/auth?test",
    }),
  },
}));

describe("Login", () => {
  it("renders role selection buttons", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
    expect(screen.getByText("Continue as Requester")).toBeInTheDocument();
    expect(screen.getByText("Continue as Reviewer")).toBeInTheDocument();
  });

  it("shows the app title", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
    expect(screen.getByText("Csyrus Workflow")).toBeInTheDocument();
  });
});