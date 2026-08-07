# TEAM RULES — THERMION

> These rules are **mandatory** for all developers. Follow them at all times.

---

## 👥 Branch & Ownership

| Branch | Owner | Folder Scope |
|---|---|---|
| `main` | Shubham (Project Lead) | Entire repo — review & merge only |
| `frontend` | Hardik | `frontend/` |
| `backend` | Gautam | `backend/`, `shared/` |
| `ai` | Rajdeep | `ai/` |

---

## ⚠️ Non-Negotiable Rules

1. **Never push directly to `main`.** All code enters `main` through a Pull Request only.
2. **Only Shubham merges Pull Requests** into `main`. No exceptions.
3. **Work only on your assigned branch.** Do not commit to another developer's branch.
4. **Work only inside your assigned folder** unless the Project Lead explicitly instructs otherwise.
5. **Pull before you start.** Always run `git pull origin <your-branch>` before writing any code.
6. **Commit frequently.** Small, logical commits are better than one massive end-of-day dump.
7. **Push only to your assigned branch.** Never push to a branch you do not own.
8. **Create a Pull Request** when a feature is complete. Use `PULL_REQUEST_TEMPLATE.md`.

---

## 🚫 Never Commit These

```
node_modules/       → add to .gitignore
venv/ / .venv/      → add to .gitignore
ai/datasets/        → data files are Git-ignored by design
ai/checkpoints/     → model weights are Git-ignored by design
.env                → use .env.example as the template only
```

---

## 🤝 Collaboration Standards

9. **Never rename folders or restructure the project** without Project Lead approval.
10. **Do not modify another developer's module** without explicit approval from the Project Lead.
11. **Report blockers immediately.** Do not wait or silently skip. Post in the group chat.
12. **Test your code locally before pushing.** The project must always be in a buildable state.
13. Use semantic commit messages per `COMMIT_GUIDELINES.md`. Example: `feat(backend): add prediction endpoint`.

---

## 🏆 Prime Directive

> **The highest priority at all times is a working, demonstrable product for the hackathon judges.**
>
> If something breaks the build, fix it before adding new features. Shubham has final say on all integration decisions.
