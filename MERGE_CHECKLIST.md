# Pull Request Merge Checklist

This checklist must be fully verified and checked off by the **Project Lead** before any feature branch is merged into the `main` branch.

---

## 📋 Pre-Merge Verification Steps

### 1. Compile & Build
- [ ] **Repository Builds**: Clean code compile on local and remote containers.
- [ ] **No Merge Conflicts**: Branch is rebased onto the latest `main` branch with zero overlapping file conflicts.

### 2. Service Verification
- [ ] **Frontend Works**: The React application starts with `npm run dev` and outputs zero compilation errors.
- [ ] **Backend API Works**: FastAPI launches successfully, and the `/docs` OpenAPI UI renders without exceptions.
- [ ] **Model Loads**: PyTorch model loader successfully executes `torch.load()` on the current weight files.

### 3. Integration & Testing
- [ ] **Dashboard Connects**: WebSockets and REST services bridge successfully, and telemetry packets stream from the database to React cards.
- [ ] **README Updated**: Main README and corresponding module documentation files describe any changes to parameters, ports, or schemas.
- [ ] **Demo Still Works**: The baseline mock cycling generator successfully feeds inputs to the prediction pipeline without crashes.
