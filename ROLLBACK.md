# ROLLBACK

Safe recovery procedures and git rollback strategies.

## Before rolling back

- Know what you are rolling back to (commit hash, previous tag, previous deploy).
- Confirm with the user what they want before any `reset --hard` or force push.

## Triage (find where to roll back)

```bash
git log --oneline -10
git log --pretty=format:"%ad %h %s" --date=iso -10
git status
git diff HEAD
```

## Recovery paths

### 1. Undo a single commit (preferred)
```bash
git revert <commit-hash>
```
Keeps history; safe for public branches.

### 2. Undo a recent commit locally, then redo cleanly
```bash
git reset --soft HEAD~1     # keep changes in working tree
# fix, then:
git add -A && git commit -m "chore: fix <issue>"
```

### 3. Roll back a bad deploy (Vercel)
- Redeploy the previous working deployment from the Vercel dashboard, or re-deploy the previous commit.
- Check the previous commit's CI status before re-deploying.

### 4. Restore a deleted/untracked file
- Untracked files are lost from the index. Check `git status` before any rebase.
- Use the editor's local backups or the Desktop plan MD as fallback.

### 5. Drop a bad branch
```bash
git branch -d <branch-name>
```
Do not force-delete branches without approval.

## Never

- `git push --force` on `main` without explicit user approval.
- `git reset --hard` on the working tree without confirmation.
- Deleting the remote repo without approval.
- Pushing `.env` files or secrets to any branch, even locally.

## When a rollback is not safe

If a deploy is live and broken, do not roll back the database — roll back the deploy only. Leads are stored in Supabase; the public report URL is read-only and safe to delete or re-create.
