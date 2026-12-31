# Phase 9: Quality, security and deployment

**Goal:** safe and fast enough to release.

## Accessibility

- [ ] WCAG 2.2 AA: keyboard, focus, screen reader, contrast over glass, reduced motion.

## Performance

- [ ] Lazy-load each workspace and the charts.
- [ ] Reduce blur on low-power devices; test scrolling on a mid-range phone.
- [ ] Targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.

## Languages

- [ ] Five locales complete; missing keys fail CI; dates and numbers use `Intl`.
- [ ] Native speakers review medical and legal wording.

## Security and privacy

- [ ] Cookie mode, CSRF, HTTPS, Content Security Policy, no third-party tracking of health pages.
- [ ] Dependency audit; production source maps not public.
- [ ] Clear all cached data on sign-out.

## Testing

- [ ] Playwright journeys for patient, staff, doctor and admin, against a real staging backend.
- [ ] Negative tests for `401`, `403`, `409`, `422`, `429` and offline.

## Deployment

- [ ] Static build behind HTTPS with SPA fallback.
- [ ] Set backend `CORS_ORIGINS`, `ALLOWED_HOSTS` and email base URLs for the real domain.
- [ ] Prefer the same site for app and API so the refresh cookie works with `SameSite=lax`.
- [ ] Rollback steps written and tried once.

## Done when

- [ ] All gaps in `02_BACKEND_GAPS.md` are fixed or accepted in writing.
- [ ] No mock data remains, and you sign off on staging.
