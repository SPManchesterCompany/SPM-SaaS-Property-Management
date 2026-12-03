## Pull Request — Keystone Estates Property Management SaaS

> *Maintained by [SPManchester Private Limited](https://www.spmanchester.com)*

---

### Summary

<!-- One or two sentences describing what this PR does and why. -->

Fixes # <!-- issue number, if applicable -->

---

### Type of Change

<!-- Check all that apply -->

- [ ] 🐛 Bug fix (non-breaking change that fixes an issue)
- [ ] ✨ New feature (non-breaking change that adds functionality)
- [ ] 💥 Breaking change (fix or feature that changes existing behaviour)
- [ ] 📖 Documentation update
- [ ] ♻️ Refactor (no behaviour change)
- [ ] 🧪 Test improvement
- [ ] 🔧 Chore (build, deps, tooling)

---

### What Changed

<!-- Bullet points describing the specific changes in this PR. Be precise. -->

- 
- 

---

### How to Test

<!-- Steps for the reviewer to verify this PR works correctly. -->

1. Start the server: `cd backend && node src/server.js`
2. 
3. 

---

### Test Suite

- [ ] `node tests/live-test.js` exits `0` (all 50 checks pass)

```
# Paste the test suite output here (last few lines are sufficient)
```

---

### Checklist

- [ ] My commit messages follow the [Conventional Commits](https://www.conventionalcommits.org/) convention
- [ ] I have updated documentation (README, TRD.md, route comments) where behaviour changed
- [ ] All SQL uses parameterised placeholders (`?`) — no string interpolation
- [ ] Money values are stored as integer pence; GBP formatting is applied only at the API edge
- [ ] Any new gated routes have role guards applied via `middleware/auth.js`
- [ ] No new runtime dependencies have been introduced (zero-dependency policy)
- [ ] Screenshots updated if a UI view changed

---

### Screenshots / Output (if applicable)

<!-- Drag and drop screenshots or paste curl output here -->
