# rah-th-sight

Next.js frontend for RAH-TH. For the complete local setup, configuration, seed and end-to-end tests, see [the server README](../rah-th-server/README.md).

The web server uses `AUTH_SERVICE_URL` and `IMAGE_SERVICE_URL` for internal service calls, `APP_ORIGIN` for cookie-changing request origin checks, and `COOKIE_SECURE` for the session cookie. Do not put secrets in `NEXT_PUBLIC_*` variables. The standalone production Docker image is built from `package-lock.json`; `npm ci && npm run build` builds locally. `npm run lint` currently reports legacy scene warnings. React 19 and React Three Fiber 9 are used together. The compatible ESLint 9 development tool is outside its upstream support window; follow the Next.js lint plugin compatibility updates.
