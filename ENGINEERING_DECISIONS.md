# Frontend Engineering Decisions

---

## 1. Vite (not Create React App)

**Decision:** Vite as the build tool.

**Rationale:** CRA is deprecated. Vite is 10× faster on dev startup, has better HMR, and is the modern standard. The assessment spec explicitly mentions Vite.

---

## 2. Axios with Interceptors (not fetch)

**Decision:** Axios with a global request interceptor that attaches the JWT.

**Rationale:**
- Interceptors = set the JWT once, applies to every call. No `headers: { Authorization: ... }` in components.
- Response interceptor catches 401 globally and redirects to login.
- Axios has better error objects than `fetch`.

**Trade-offs:** Axios is a 3rd-party dependency. `fetch` is built-in. Worth it for the interceptor pattern.

---

## 3. API Service Layer (components never call axios)

**Decision:** All API calls live in `src/api/` (authApi, requestsApi, reviewerApi, usersApi). Components import these, never axios.

**Rationale:**
- If we swap to GraphQL or gRPC, only `src/api/` changes
- Easier to test components (mock the service, not axios)
- Centralized URL/endpoint definitions

---

## 4. AuthContext (not prop drilling or Redux)

**Decision:** React Context API for auth state.

**Rationale:** Lightweight, built-in, sufficient for this app's needs. Any component can `useAuth()` to get the current user without prop drilling.

**Trade-offs:** Context re-renders all consumers when state changes. For high-frequency updates, Redux or Zustand would be better. Auth state changes rarely, so this is fine.

---

## 5. ProtectedRoute at Routing Level

**Decision:** Auth + role checks live in `<ProtectedRoute>`, not in each component.

**Rationale:**
- Centralized enforcement
- Components don't need to know about auth
- Easy to add new protected routes — just wrap them

---

## 6. URL Fragment for Token (not query param)

**Decision:** Read JWT from `#token=` in the OAuth callback URL.

**Rationale:** Matches backend behavior. URL fragments aren't sent to servers in subsequent requests → token doesn't leak to backend logs. Fragments aren't in the `Referer` header → no third-party leakage.

---

## 7. Inline Styles (not CSS Modules / Tailwind)

**Decision:** Inline styles + a global CSS file with design tokens.

**Rationale:** Zero setup, self-contained, easy to read. Trade-off accepted for the assessment timeline.

**What I'd improve:** CSS Modules for component-scoped styles, or Tailwind for utility-first styling at scale.

---

## 8. No State Management Library

**Decision:** Just useState/useEffect/useContext. No Redux, Zustand, or Recoil.

**Rationale:** The app has minimal shared state — just the current user. Local component state for forms is fine. Adding Redux would be over-engineering.

---

## 9. Form State with useState (not react-hook-form)

**Decision:** Plain `useState` for form fields.

**Rationale:** Forms have 4 fields. `useState` is enough. react-hook-form shines for complex forms with validation rules — overkill here.

**What I'd improve:** For forms with validation (email format, password strength), react-hook-form + Zod would be better.

---

## 10. Manual Token Refresh (not automatic)

**Decision:** JWT expires after 24h, user re-logs in.

**Rationale:** Simpler. Refresh token flow adds complexity (silent refresh, token rotation). For an internal tool used during work hours, 24h is fine.

**What I'd improve:** Refresh token flow with `setTimeout`-based silent refresh before expiry.
