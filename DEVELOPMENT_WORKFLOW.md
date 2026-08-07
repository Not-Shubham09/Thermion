# Development Workflow

This document outlines the standard Git collaboration workflow for the Thermion development team. Adhering to these steps ensures that code changes are tracked, reviewed, and integrated smoothly without disrupting the master build.

---

## 🔄 Step-by-Step Git Flow

Follow these steps for every feature or fix you work on:

### 1. Clone the Repository
If you haven't set up the repository locally, clone it from GitHub:
```bash
git clone https://github.com/Not-Shubham09/Thermion.git
cd Thermion
```

### 2. Checkout Assigned Branch
Switch to your assigned domain branch. Do NOT work on `main`.
```bash
# To switch to your developer branch:
git checkout ai       # If working on AI model
git checkout backend  # If working on Backend/Inference
git checkout frontend # If working on React UI dashboard
```

### 3. Pull the Latest Changes
Before writing any new code, ensure you have the absolute latest state from the remote repository to avoid conflicts:
```bash
git pull origin <your-branch-name>
# Example: git pull origin backend
```

### 4. Implement the Feature
Make your edits, write tests, and verify code execution locally:
*   Ensure frontend changes run on `http://localhost:3000`.
*   Ensure backend changes pass local `pytest` checks.
*   Ensure model scripts build valid PyTorch `.pt` output shapes.

### 5. Stage and Commit Changes
Verify your changes using `git status`, stage files, and commit with a clear commit message conforming to our semantic rules (see `COMMIT_GUIDELINES.md`):
```bash
git status
git add <modified-file-paths>
# Example: git add backend/services/prediction.py
git commit -m "feat(backend): implement prediction loading"
```

### 6. Push to GitHub
Push your local commits to the remote repository on your designated branch:
```bash
git push origin <your-branch-name>
# Example: git push origin backend
```

### 7. Create a Pull Request (PR)
1. Go to the GitHub repository page: https://github.com/Not-Shubham09/Thermion
2. Click the **Pull Requests** tab, then click **New Pull Request**.
3. Select your branch as the **compare** branch and `main` as the **base** branch.
4. Fill out the description using the template from `PULL_REQUEST_TEMPLATE.md`.
5. Click **Create Pull Request**.

### 8. Review Process
*   Notify the Project Lead that your PR is ready for review.
*   Wait for automated CI checks (.github workflows) to run.
*   Address any review comments or requested modifications.

### 9. Merging into Main
*   **Only the Project Lead** is allowed to click the merge button on a PR.
*   Once approved, the Project Lead merges the branch, and developers pull the new `main` state back locally.
```bash
# Pulling the merged main back to your local environment:
git checkout main
git pull origin main
```
