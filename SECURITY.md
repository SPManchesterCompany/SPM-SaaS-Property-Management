# Security Policy

> **Maintained by [SPManchester Private Limited](https://www.spmanchester.com)**

---

## Supported Versions

| Version | Supported |
|---|---|
| 1.0.x (current) | ✅ Actively supported |
| < 1.0 | ❌ Not supported |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub Issues.**

If you discover a security vulnerability in this project, please report it responsibly by emailing:

📧 **[info@spmanchester.com](mailto:info@spmanchester.com)**

**Subject line:** `[SECURITY] spm-saas-property-management — <brief description>`

### What to Include

Please provide as much of the following as possible to help us understand and resolve the issue quickly:

- **Type of issue** (e.g., SQL injection, authentication bypass, sensitive data exposure, broken access control)
- **File(s) affected** with full paths (e.g., `backend/src/routes/auth.js`)
- **Location** of the vulnerable code (commit hash, branch, or tag if known)
- **Step-by-step reproduction instructions**
- **Proof of concept or exploit code** (if available)
- **Impact assessment** — what an attacker could achieve
- **Suggested fix** (if you have one)

### What to Expect

| Timeline | Action |
|---|---|
| **Within 48 hours** | Acknowledgement of your report |
| **Within 7 days** | Initial assessment and severity classification |
| **Within 30 days** | Patch development and release for critical/high severity issues |
| **After fix** | Credit in the changelog (unless you prefer anonymity) |

We follow responsible disclosure: we ask that you give us a reasonable period to address the vulnerability before any public disclosure.

---

## Security Design of This Project

This section summarises the security controls built into the system, to aid reviewers:

### Authentication
- Passwords hashed with **scrypt** using per-user random salts (via `node:crypto`)
- Sessions are **opaque random bearer tokens** (not JWTs); stored server-side in SQLite
- Tokens have a configurable TTL (default 72 hours); logout invalidates the token immediately

### Authorisation
- **Role-based access control** (`manager / agent / negotiator`) enforced on the **server side** on every gated route — not hidden in the UI
- Role guards live in `backend/src/middleware/auth.js` and are applied before any route handler

### Database
- All SQL queries use **parameterised placeholders** (`?`) — no string-interpolated SQL anywhere in the codebase
- SQLite runs in-process with no network exposure

### Input Validation
- Request bodies are validated in `backend/src/middleware/validate.js` before reaching route handlers
- Money values stored as **integer pence** to prevent floating-point precision issues

### Transport
- This v1.0 build is designed for local/intranet deployment; for internet-facing deployment, serve behind a TLS-terminating reverse proxy (e.g., Nginx or Caddy)

### Known Limitations (v1.0 Scope)
- No rate limiting on the login endpoint — add one before exposing to the internet
- CORS is permissive for local development; restrict `Access-Control-Allow-Origin` for production
- SQLite is single-file; back up `keystone-saas.sqlite` regularly in production

---

## Contact

| Channel | Details |
|---|---|
| 🔒 Security Reports | [info@spmanchester.com](mailto:info@spmanchester.com) |
| 🌐 Company | [www.spmanchester.com](https://www.spmanchester.com) |
| 💼 LinkedIn | [linkedin.com/company/spmanchester](https://www.linkedin.com/company/spmanchester) |

---

*SPManchester Private Limited takes the security of its software seriously. We appreciate the security community's efforts in responsible disclosure.*
