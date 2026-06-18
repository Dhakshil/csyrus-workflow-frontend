# Frontend Collaboration Notes

---

## Assumptions Made

1. **Backend runs on http://localhost:8000.** Configurable via `VITE_API_URL`.
2. **One frontend deployment.** No multi-tenant white-labeling.
3. **Desktop-first design.** Mobile is functional but not optimized.

---

## Known Limitations

1. **No pagination UI.** Backend supports `skip`/`limit`, but the frontend always fetches the first 50.
2. **No loading skeletons.** Just "Loading..." text.
3. **No error boundaries.** A component error crashes the whole page.
4. **No internationalization.** English only.
5. **Inline styles.** Harder to maintain than CSS Modules or Tailwind.

---

## What Would Change in Production

- **Tailwind or CSS Modules** for styling
- **Error boundaries** to isolate component failures
- **Loading skeletons** for better perceived performance
- **Pagination or infinite scroll** for large lists
- **WebSocket-based real-time updates** (no manual refresh)
- **Mobile-first responsive design**
- **i18n** for multi-language support
- **Refresh token flow** with silent refresh
- **Error tracking** (Sentry) for production debugging
- **Analytics** (PostHog, Mixpanel) for user behavior

---

## Scalability Considerations

The frontend is a static SPA — scales infinitely via CDN. The real bottleneck is the backend. See backend's `COLLABORATION.md` for backend scalability notes.
