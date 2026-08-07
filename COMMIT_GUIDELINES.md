# Commit Message Guidelines

To maintain a clean and searchable Git history, our team uses semantic commit messages. Every commit message must follow this structure:

```
<type>(<scope>): <short description in lowercase>
```

---

## 🏷️ Commit Types

*   **feat**: A new feature (e.g. `feat(backend): implement telemetry WebSocket stream`)
*   **fix**: A bug fix (e.g. `fix(frontend): repair 3D cell coordinate translation`)
*   **docs**: Documentation changes only (e.g. `docs: update deployment guidelines in README`)
*   **refactor**: A code change that neither fixes a bug nor adds a feature (e.g. `refactor(ai): clean physics loss helpers`)
*   **perf**: A code change that improves performance (e.g. `perf(backend): cache model weights load cycles`)

---

## 🎯 Scopes

Align the scope with the folder or domain you are working on:
*   `frontend`
*   `backend`
*   `ai`
*   `shared`
*   `infra` (for docker, github actions, scripts, tests)

---

## 📝 Good vs Bad Examples

### Good Examples (Semantic & Concise)
*   ✅ `feat(frontend): add battery dashboard`
*   ✅ `feat(ai): implement PINN training`
*   ✅ `feat(backend): create prediction endpoint`
*   ✅ `fix(frontend): resolve heatmap rendering`
*   ✅ `fix(ai): correct physics loss`
*   ✅ `docs: update README`
*   ✅ `refactor(backend): simplify inference service`
*   ✅ `perf(ai): optimize model loading`

### Bad Examples (Vague or Non-Semantic)
*   ❌ `fixed bug` (Which bug? Where?)
*   ❌ `update` (What was updated?)
*   ❌ `feat: implemented backend predictions and did some frontend work` (Too long, multiple scopes, should be separate commits)
*   ❌ `refactor backend` (Missing parentheses for scope, missing colon)
