# Contributing Guidelines

Welcome to the Thermion team! This is a fast-paced 48-hour hackathon project. To maintain a stable platform, prevent code overwrites, and avoid blocking team members, please adhere strictly to these guidelines.

---

## 🌿 Branching Strategy

Our repository uses four designated branches to separate development work:
*   `main`: The production-ready branch. Only holds code that builds, runs, and has been reviewed.
*   `ai`: AI model code, loss equation scripts, datasets, and training weights.
*   `backend`: FastAPI server, database scripts, API routes, and inference services.
*   `frontend`: React application, dynamic dashboard components, and 3D visualizers.

---

## ⚠️ Workflow Rules

1.  **Never commit directly to `main`**: All code must enter `main` through a Pull Request reviewed by the Project Lead.
2.  **Always pull before starting work**: Prevent editing out-of-date code by fetching the latest commits first.
3.  **Commit frequently**: Push small, logical commits rather than one massive end-of-day update.
4.  **Create Pull Requests**: Use PRs to request integrations so other developers can inspect files before they enter the build.
5.  **Project Lead is the only person allowed to merge**: Developer 4 (Project Lead) has ownership of merges into `main`.

---

## 🛡️ Why This Workflow Prevents Merge Conflicts

In a multi-developer, single-repository setting, merge conflicts arise when two developers modify the same file or lines of code simultaneously and attempt to push them. Our workflow prevents this in three ways:

*   **Isolated Contexts**: By separating work into dedicated directories (`ai/`, `backend/`, `frontend/`) and assigning developers to corresponding domain branches (`ai`, `backend`, `frontend`), developers rarely touch the same files.
*   **Constant Synchronization**: Forcing a `git pull` before any work session ensures that if a shared library file (such as configurations under `shared/`) has changed, developers integrate it *before* they build upon it, minimizing diff drift.
*   **Gated Merging**: The Project Lead reviews incoming branches, checks for code dependencies, and resolves any overlapping changes in a controlled merge queue rather than letting multiple developers overwrite the master branch concurrently.
