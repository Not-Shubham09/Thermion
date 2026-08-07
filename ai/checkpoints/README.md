# Checkpoints

Stores intermediate PyTorch weights during training.

*   Files named `epoch_{n}.pt` or `best_val_loss.pt`.
*   This folder is excluded from Git to prevent bloated commit history.
*   Resume training by pointing to `checkpoints/best_val_loss.pt`.
