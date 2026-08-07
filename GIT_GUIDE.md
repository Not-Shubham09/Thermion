# Beginner's Guide to Git & GitHub

Welcome! If you are new to version control, this guide will help you understand the basics of Git and GitHub to collaborate smoothly with the team.

---

## 📖 Core Concepts

| Term | What it is in simple language |
| :--- | :--- |
| **Git** | A software tool that runs on your local computer to track changes in code files over time. It allows you to go back to previous versions if things break. |
| **GitHub** | A website that hosts copies of your Git repositories in the cloud. It acts as the central sharing point for developers. |
| **Repository (Repo)** | A project folder managed by Git. It contains all project files and the history of every change made to them. |
| **Branch** | A parallel version of your repository. It allows you to edit files without modifying the main code line. |
| **main** | The primary, stable branch of a repository. It represents the official version of the project. |
| **Checkout** | The act of switching between branches (e.g. going from your developer branch to the main branch). |
| **Commit** | A snapshot of your changes. It is like saving your game progress with a comment explaining what you did. |
| **Push** | Uploading your local commits from your computer up to GitHub. |
| **Pull** | Downloading updates from GitHub down to your local computer. |
| **Merge** | Combining the histories and changes from one branch into another (e.g. putting feature changes into `main`). |
| **Pull Request (PR)** | A request on GitHub to merge your branch. It lets the team review your code before it gets integrated. |

---

## 🗺️ Why Branches Exist

Without branches, multiple developers editing the same file directly on the `main` line would constantly overwrite each other's code, causing code breaks and lockouts. Branches provide isolated playgrounds:

```mermaid
gitGraph
    commit id: "Initial Setup"
    branch ai
    branch backend
    branch frontend
    checkout ai
    commit id: "Model Architecture"
    checkout backend
    commit id: "Inference Endpoint"
    checkout frontend
    commit id: "UI Metric Cards"
    checkout main
    merge ai id: "Merge AI changes"
    merge backend id: "Merge Backend changes"
    merge frontend id: "Merge Frontend changes"
```

---

## 🛠️ Common Git Mistakes & Recovery

### Mistake 1: Committing directly to the `main` branch instead of your feature branch
*   **Symptom**: You ran `git commit` and realized you are on `main`.
*   **Recovery Steps**:
    1. Do NOT push yet.
    2. Switch to your feature branch (this copies the commits with you):
       ```bash
       git branch temp-feature-branch
       ```
    3. Reset the local `main` branch back to the remote server's state:
       ```bash
       git reset --hard origin/main
       ```
    4. Checkout your new branch to continue working:
       ```bash
       git checkout temp-feature-branch
       ```

### Mistake 2: Committed files by accident (e.g., node_modules or database keys)
*   **Symptom**: You ran `git add .` and committed files that should be ignored.
*   **Recovery Steps**:
    1. Remove the file from tracking but keep it locally on your computer:
       ```bash
       git rm --cached path/to/large_file.pt
       ```
    2. Add the file path to your `.gitignore`.
    3. Amend the commit to exclude the file:
       ```bash
       git commit --amend --no-edit
       ```

### Mistake 3: Discarding local changes to restore a clean state
*   **Symptom**: You edited files, broke the logic, and want to undo all local changes.
*   **Recovery Steps**:
    *   To discard changes in a single file:
        ```bash
        git checkout -- backend/services/prediction.py
        ```
    *   To discard ALL uncommitted changes in your workspace:
        ```bash
        git reset --hard HEAD
        ```

---

## 📋 Git Cheat Sheet

### Swapping & Inspecting Branches
*   Show all local branches: `git branch`
*   Switch branch: `git checkout <branch-name>`
*   Create and switch to a new branch: `git checkout -b <new-branch-name>`

### Committing Changes
*   Check modified files: `git status`
*   View specific line differences: `git diff`
*   Stage specific file: `git add <file-path>`
*   Stage all modified files: `git add .`
*   Commit staged files: `git commit -m "your semantic message"`

### Synchronizing
*   Fetch and download remote changes: `git pull origin <branch-name>`
*   Upload local commits: `git push origin <branch-name>`
