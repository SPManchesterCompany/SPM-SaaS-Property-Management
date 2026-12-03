# Contributing to Keystone Estates Property Management SaaS

> **Maintained by [SPManchester Private Limited](https://www.spmanchester.com)**  
> Thank you for your interest in contributing! We welcome pull requests, bug reports, and feature suggestions from the community.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Branch Naming Convention](#branch-naming-convention)
- [Commit Message Convention](#commit-message-convention)
- [Pull Request Process](#pull-request-process)
- [Issue Reporting](#issue-reporting)
- [Code Style](#code-style)
- [Contact](#contact)

---

## Code of Conduct

By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). Please treat all contributors with respect and professionalism.

---

## Getting Started

1. **Fork** the repository on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/spm-saas-property-management.git
   cd spm-saas-property-management
   ```
3. **Add the upstream remote:**
   ```bash
   git remote add upstream https://github.com/serviceprovidermanchester/spm-saas-property-management.git
   ```
4. **Verify the project runs:**
   ```bash
   cd backend && node src/server.js
   # Should start on http://localhost:4000
   ```
5. **Run the test suite:**
   ```bash
   node tests/live-test.js
   # Exit 0 = all 50 checks pass
   ```

---

## How to Contribute

### 🐛 Reporting Bugs

Before opening a bug report, please:
- Search existing [Issues](https://github.com/serviceprovidermanchester/spm-saas-property-management/issues) to avoid duplicates
- Confirm the bug exists on the latest `main`

Then open a new issue using the **Bug Report** template and include:
- Node.js version (`node --version`)
- Operating system
- Steps to reproduce (minimal, numbered)
- Expected vs. actual behaviour
- Relevant error output or screenshots

### 💡 Suggesting Features

Open a **Feature Request** issue including:
- The problem you're solving
- Your proposed solution
- Any alternatives you considered
- Whether this fits the existing roadmap (see [README.md § Roadmap](README.md#-roadmap))

### 🔧 Submitting Code

1. Create a branch from `main` (see [Branch Naming](#branch-naming-convention))
2. Make your changes following the [Code Style](#code-style) guidelines
3. Ensure `node tests/live-test.js` exits `0`
4. Open a pull request against `main` using the PR template

---

## Branch Naming Convention

```
<type>/<short-description>

Examples:
  feat/valuation-email-notifications
  fix/double-booking-409-edge-case
  docs/update-api-reference
  refactor/applicant-route-cleanup
  chore/update-package-metadata
```

| Prefix | Use for |
|---|---|
| `feat/` | New feature |
| `fix/` | Bug fix |
| `docs/` | Documentation only |
| `refactor/` | Code restructure with no behaviour change |
| `test/` | Adding or improving tests |
| `chore/` | Build process, tooling, metadata |

---

## Commit Message Convention

We follow **[Conventional Commits](https://www.conventionalcommits.org/)**:

```
<type>(optional scope): <short description>

[optional body]

[optional footer]
```

**Types:**

| Type | Description |
|---|---|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation changes |
| `style` | Formatting, missing semicolons (no logic change) |
| `refactor` | Code change that is neither a fix nor a feature |
| `test` | Adding or correcting tests |
| `chore` | Maintenance (build, deps, CI) |

**Examples:**

```
feat(viewings): add reschedule conflict re-check
fix(valuations): return 409 on completed → booked regression
docs(readme): add architecture flowchart
chore(backend): update package.json version to 1.1.0
```

---

## Pull Request Process

1. **Keep PRs focused** — one concern per PR; large PRs are hard to review and slow to merge
2. **Fill in the PR template** — describe what changed and why
3. **Ensure all 50 live tests pass** — `node tests/live-test.js` must exit `0`
4. **Update documentation** if you change behaviour (README, TRD.md, or relevant route comments)
5. **Request a review** — tag `@serviceprovidermanchester` for the initial review
6. PRs are **squash-merged** into `main` with a conventional commit message

---

## Issue Reporting

Use GitHub Issues for:
- 🐛 Bug reports
- 💡 Feature requests
- 📖 Documentation improvements
- ❓ Questions about architecture or usage

For **security vulnerabilities**, please do **not** open a public issue — see [SECURITY.md](SECURITY.md).

---

## Code Style

This project uses **no linter or formatter tooling** by design (zero runtime dependencies). Please follow the conventions already in the codebase:

- `"use strict"` at the top of every JS file
- CommonJS (`require`/`module.exports`) — no ESM
- 2-space indentation
- Single quotes for strings
- Parameterised SQL (`?` placeholders) — **never string-interpolated SQL**
- Role guards on every route that mutates data
- Error responses follow the `{ error: "CODE", message: "..." }` shape from `utils/respond.js`
- Money stored as **integer pence** in the database; formatted to GBP at the API edge only

---

## Contact

| Channel | Details |
|---|---|
| 📧 General | [info@spmanchester.com](mailto:info@spmanchester.com) |
| 🔒 Security | [info@spmanchester.com](mailto:info@spmanchester.com) (subject: `[SECURITY]`) |
| 🌐 Website | [www.spmanchester.com](https://www.spmanchester.com) |
| 💼 LinkedIn | [linkedin.com/company/spmanchester](https://www.linkedin.com/company/spmanchester) |

---

*Built and maintained by [SPManchester Private Limited](https://www.spmanchester.com) — Manchester, UK*
