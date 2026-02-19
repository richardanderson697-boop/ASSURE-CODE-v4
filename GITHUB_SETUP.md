# GitHub Repository Setup

## IMPORTANT: Repository Name

**This project MUST be saved as: `Assure-code-v2`**

### Why This Matters
There is a separate project called "Handy-Mechanic-Ai" in GitHub. This project is completely different and must be kept separate.

### Steps to Connect to GitHub Safely

1. **Do NOT use any existing GitHub connection** if it shows "Handy-Mechanic-Ai"
2. **Disconnect from any wrong repository** before proceeding
3. **When creating a new repository**, explicitly name it: `Assure-code-v2`

### Verification Checklist

Before pushing to GitHub, verify:
- [ ] Repository name is exactly: `Assure-code-v2`
- [ ] Repository is NEW (not existing Handy-Mechanic-Ai)
- [ ] package.json shows: `"name": "assure-code-v2"`
- [ ] No connection to Handy-Mechanic-Ai repository exists

### If Already Connected to Wrong Repo

1. Go to Settings in the v0 sidebar
2. Find GitHub connection settings
3. Disconnect from the current repository
4. Create a fresh connection with the correct name: `Assure-code-v2`

### Alternative: Manual GitHub Setup

If you prefer manual control:

```bash
# Download this project as ZIP
# Extract locally
# Create new repo on GitHub manually named: Assure-code-v2
# Then push:

git init
git add .
git commit -m "Initial commit: Assure Code v2 - Compliance Platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Assure-code-v2.git
git push -u origin main
```

## Project Identity

- **Package Name**: `assure-code-v2`
- **Display Name**: Assure Code
- **Description**: AI-powered regulatory compliance automation platform
- **Type**: Full-stack compliance-as-code system with NestJS backend and Next.js frontend

---

**DO NOT PROCEED** with GitHub integration until you're certain the repository name is correct.
