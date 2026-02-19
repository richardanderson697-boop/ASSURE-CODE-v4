# Assure Code V2 - Deployment Guide

## Architecture

```
┌─────────────────┐         ┌─────────────────┐
│  Frontend       │         │  Backend        │
│  Next.js        │────────▶│  NestJS         │
│  (Vercel)       │  HTTPS  │  (Railway)      │
└─────────────────┘         └─────────────────┘
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
              ┌──────────┐    ┌──────────┐    ┌──────────┐
              │ Supabase │    │  Kafka   │    │  OpenAI  │
              │  (DB +   │    │ (Upstash)│    │   API    │
              │  Auth)   │    └──────────┘    └──────────┘
              └──────────┘
```

---

## Part 1: Deploy Backend to Railway

### Step 1: Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project

### Step 2: Create Required Services

**A. Create NestJS API Service:**
```bash
# In your backend folder (not this one)
railway init
railway up
```

**B. Add PostgreSQL (or connect to Supabase):**
- Option 1: Use Supabase PostgreSQL
  - Get connection string from Supabase dashboard
  - Add to Railway environment variables
  
- Option 2: Railway PostgreSQL
  - Click "New" → "Database" → "PostgreSQL"
  - Railway auto-creates DATABASE_URL

**C. Add Redis (optional, for caching):**
- Use Upstash Redis (recommended)
- Or Railway Redis plugin

### Step 3: Configure Environment Variables

In Railway dashboard, add these variables:

```bash
# Database
DATABASE_URL=postgresql://...

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# JWT
JWT_SECRET=your-super-secret-key

# OpenAI
OPENAI_API_KEY=sk-proj-...

# Kafka (Upstash recommended)
KAFKA_BROKERS=xxx.upstash.io:9092
KAFKA_USERNAME=xxx
KAFKA_PASSWORD=xxx

# GitHub (for PR automation)
GITHUB_TOKEN=ghp_...
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Config
NODE_ENV=production
PORT=4000
```

### Step 4: Deploy Backend

```bash
# Push to Railway
railway up

# Get your Railway URL
railway status
# Example: https://your-app-production.up.railway.app
```

### Step 5: Run Database Migrations

```bash
# Connect to Railway shell
railway run bash

# Run migrations
npm run migration:run

# Or manually with psql
railway connect postgresql
```

---

## Part 2: Deploy Frontend to Vercel

### Step 1: Create Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "Add New Project"

### Step 2: Import This Project

**Option A: From v0 UI** (if available)
- Click "Deploy to Vercel" button in v0
- Follow prompts

**Option B: Manual Upload**
1. Download this project as ZIP
2. Extract files
3. In Vercel: "Import Project" → "Import from Git"
4. Connect your Git repository

**Option C: Direct Deploy**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

### Step 3: Configure Environment Variables

In Vercel dashboard → Settings → Environment Variables:

```bash
# Backend API URL (from Railway)
NEXT_PUBLIC_API_URL=https://your-railway-app.up.railway.app/api/v1

# Optional: Scraper platform
NEXT_PUBLIC_SCRAPER_URL=https://your-scraper.railway.app
```

### Step 4: Deploy

```bash
# Production deployment
vercel --prod
```

Your frontend will be live at: `https://your-app.vercel.app`

---

## Part 3: Connect Frontend ↔ Backend

### 1. Update CORS on Backend

In your NestJS `main.ts`, add:

```typescript
app.enableCors({
  origin: [
    'http://localhost:3000',           // Local dev
    'https://your-app.vercel.app',     // Production
    'https://*.vercel.app',            // Preview deployments
  ],
  credentials: true,
});
```

### 2. Test Connection

```bash
# Test from local frontend
curl https://your-railway-app.up.railway.app/api/v1/health

# Should return: {"status":"ok"}
```

### 3. Update Frontend API URL

In Vercel dashboard:
- Go to Settings → Environment Variables
- Update `NEXT_PUBLIC_API_URL` to your Railway URL
- Redeploy

---

## Part 4: Setup Supabase Database

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Wait for database to provision

### 2. Enable pgvector Extension

```sql
-- In Supabase SQL Editor
CREATE EXTENSION IF NOT EXISTS vector;
```

### 3. Run Migrations

Upload these files from your backend to Supabase SQL Editor:
- `001_initial_schema.sql`
- `002_gateway_tables.sql`
- `003_specs.sql`

Or run from Railway:
```bash
railway run npm run migration:run
```

### 4. Get Connection Details

In Supabase:
- Settings → Database
- Copy "Connection string" (Transaction mode)
- Add to Railway environment variables as `DATABASE_URL`

---

## Part 5: Optional Services

### A. Kafka (Upstash)
1. Go to [upstash.com](https://upstash.com)
2. Create Kafka cluster
3. Get credentials → Add to Railway

### B. Stripe Webhooks
1. In Stripe dashboard → Developers → Webhooks
2. Add endpoint: `https://your-railway-app.up.railway.app/api/v1/billing/webhook`
3. Copy webhook secret → Add to Railway

### C. GitHub App (for PR automation)
1. Go to GitHub → Settings → Developer settings → GitHub Apps
2. Create new app
3. Add webhook: `https://your-railway-app.up.railway.app/api/v1/github/webhook`
4. Get token → Add to Railway

---

## Testing the Full Stack

### 1. Test Backend Health
```bash
curl https://your-railway-app.up.railway.app/api/v1/health
```

### 2. Test Frontend Connection
1. Visit your Vercel URL
2. Open browser console
3. Check for API calls to Railway URL

### 3. Test Authentication
1. Sign up on frontend
2. Check JWT storage in browser
3. Make authenticated API call

---

## Monitoring

### Railway
- View logs: `railway logs`
- Monitor metrics in Railway dashboard

### Vercel
- View logs in Vercel dashboard → Deployments
- Real-time logs: `vercel logs`

### Supabase
- Database metrics in Supabase dashboard
- Query performance insights

---

## Troubleshooting

### Frontend can't connect to backend
- Check CORS settings in NestJS
- Verify `NEXT_PUBLIC_API_URL` in Vercel
- Check Railway service is running

### Database connection fails
- Verify DATABASE_URL in Railway
- Check Supabase connection string format
- Enable connection pooling if needed

### Authentication issues
- Verify Supabase keys in Railway
- Check JWT_SECRET is set
- Verify cookies are being sent (credentials: true)

---

## Cost Estimates

| Service | Free Tier | Paid |
|---------|-----------|------|
| Vercel | 100GB bandwidth | $20/mo |
| Railway | $5 credit/mo | Pay as you go |
| Supabase | 500MB DB, 2GB bandwidth | $25/mo |
| Upstash Kafka | 10K msg/day | $0.20/100K |

**Total for hobby project:** ~$0-10/month
**Total for production:** ~$50-100/month

---

## Next Steps

1. ✅ Deploy backend to Railway
2. ✅ Deploy frontend to Vercel
3. ✅ Connect Supabase database
4. ✅ Configure environment variables
5. ✅ Test authentication flow
6. ✅ Setup monitoring
7. ✅ Configure custom domain (optional)

Need help? Check the main README.md or open an issue.
