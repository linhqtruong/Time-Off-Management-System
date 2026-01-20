# Uploading to GitHub / CodeSubmit

## Current Status

Your repository is connected to **CodeSubmit** (not GitHub):
- Remote: `git.codesubmit.io/safestreets-1/backend-time-off-zfxjme`

## Option 1: Push to CodeSubmit (Recommended for Assignment)

If this is your assignment repository, you should push here:

### Step 1: Configure Git (if not already done)
```bash
git config user.name "Linh Truong"
git config user.email "linhbackup@gmail.com"
```

### Step 2: Commit your changes
```bash
git add .
git commit -m "Complete SafeStreets Time Off Management System"
```

### Step 3: Push to CodeSubmit
```bash
git push origin master
```

---

## Option 2: Upload to GitHub Instead

If you want to upload to GitHub instead:

### Step 1: Create a GitHub Repository
1. Go to https://github.com/new
2. Create a new repository (e.g., `safestreets-time-off`)
3. **Don't** initialize with README, .gitignore, or license (we already have these)

### Step 2: Configure Git (if not already done)
```bash
git config user.name "Linh Truong"
git config user.email "linhbackup@gmail.com"
```

### Step 3: Change Remote to GitHub
```bash
# Remove old remote (optional)
git remote remove origin

# Add GitHub remote (replace with your GitHub repo URL)
git remote add origin https://github.com/linhqtruong/Time-Off-Management-System.git

# Or use SSH
git remote add origin git@github.com:linhqtruong/Time-Off-Management-System.git
```

### Step 4: Commit and Push
```bash
git add .
git commit -m "Complete SafeStreets Time Off Management System - Full-stack Next.js app with Docker support"
git push -u origin master
```

---

## Option 3: Keep Both Remotes

You can push to both CodeSubmit and GitHub:

```bash
# Keep CodeSubmit as origin
git remote add github https://github.com/linhqtruong/Time-Off-Management-System.git

# Push to CodeSubmit
git push origin master

# Push to GitHub
git push github master
```

---

## Files NOT Uploaded (via .gitignore)

These files are excluded and won't be uploaded:
- `node_modules/` - Dependencies (will be installed via `npm install`)
- `.next/` - Next.js build files
- `*.db`, `*.sqlite`, `*.sqlite3` - Database files
- `/data` - Database directory
- `*.tar` - Docker image files
- `.env` - Environment variables

This is correct - these should not be in version control.

---

## Quick Commands Summary

**For CodeSubmit (current setup):**
```bash
git config user.name "Linh Truong"
git config user.email "linhbackup@gmail.com"
git add .
git commit -m "Complete SafeStreets Time Off Management System"
git push origin master
```

**For GitHub (new repo):**
```bash
# Create repo on GitHub first, then:
git config user.name "Linh Truong"
git config user.email "linhbackup@gmail.com"
git remote set-url origin https://github.com/linhqtruong/Time-Off-Management-System.git
git add .
git commit -m "Complete SafeStreets Time Off Management System"
git push -u origin master
```
