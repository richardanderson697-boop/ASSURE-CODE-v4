# Backend Files Reference

You uploaded 46 backend files from your NestJS application. These files need to be deployed to Railway separately.

## Backend File List

### Core API Files
- `asc2-main.ts` - Main NestJS bootstrap file
- `asc2-app-module.ts` - Root application module
- `bootstrap.ts` - Application initialization

### Authentication & Authorization
- `asc2-auth-service.ts` - Supabase token exchange
- `asc-2-auth-controlee.ts` - Auth endpoints
- `asc-2-jwt-strategy.ts` - JWT passport strategy
- `ASC-2-jwt-auth.guard.ts` - Auth guard with @Public() decorator
- `ASC-2-current-user-decorator.ts` - User extraction decorator

### Compliance Engine
- `asc-2-compliance-services.ts` - Core compliance logic
- `asc-2-compliance-controller.ts` - REST endpoints
- `asc-2-compliance-worker.ts` - Background job processor
- `scanner-service-asc2.txt` - OpenAI-powered compliance scanner
- `compliance-orchestrator-asc2.txt` - Workflow orchestrator

### Spec Management
- `spec-generator.ts` - Generate specs from regulations
- `specpatcher.ts` - Automated spec updates
- `diff-engine.ts` - Module impact analysis
- `impact-analyzer.ts` - Change impact assessment
- `draft-engine-ASC-2.txt` - AI-powered spec drafting

### Vector Store & Embeddings
- `vector-store-asc2.txt` - pgvector integration
- `embeddings-asc-2.txt` - OpenAI embeddings
- `ingestion-asc-2.txt` - Document ingestion pipeline

### GitHub Integration
- `GitHub-service.ts` - GitHub API client
- `GitHubpr-consumer.ts` - Kafka consumer for PR events

### Workspace & Billing
- `asc-workspace-service.ts` - Workspace management
- `asc.-workspaces-controller.ts` - Workspace endpoints
- `asc2-billing-service.ts` - Stripe integration
- `asc2-billing-controller.ts` - Billing endpoints

### Infrastructure
- `kafka-client.ts` - Kafka connection wrapper
- `reg-consumer.ts` - Regulation update consumer
- `asc-2-global-exception-filter.ts` - Global error handling

### Database Migrations
- `pgvector.sql` - Enable pgvector extension
- `002_gateway_tables_sql.txt` - Gateway schema
- `003specs.sql` - Spec management tables

### Types & Utilities
- `types-asc2.txt` - Shared TypeScript types
- `types.ts` - Additional type definitions

### Documentation
- `readme-asc2.txt` - Main backend README
- `readme-API-asc2.txt` - API documentation
- `readme2.txt` - Additional docs
- `asc.sys-readme.txt` - System architecture

### Configuration
- `asc2-pckg.json` - Backend package.json dependencies

## How to Deploy These Files

### Option 1: Manual Upload to Railway

1. Create a new folder on your local machine:
   ```bash
   mkdir assure-code-backend
   cd assure-code-backend
   ```

2. Copy all backend files from your original source into this folder

3. Initialize Railway:
   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   ```

4. Deploy:
   ```bash
   railway up
   ```

### Option 2: Create GitHub Repository

1. Create new repo: `assure-code-backend`

2. Push backend files:
   ```bash
   git init
   git add .
   git commit -m "Initial backend setup"
   git remote add origin https://github.com/YOUR_USERNAME/assure-code-backend.git
   git push -u origin main
   ```

3. Connect Railway to this GitHub repo

### Option 3: Railway Template

Create a `railway.json` in your backend folder:

```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm run start:prod",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

## Required Environment Variables for Backend

See `.env.example` in this project root for the complete list.

## Backend Structure

```
backend/
├── src/
│   ├── main.ts                 (bootstrap)
│   ├── app.module.ts           (root module)
│   ├── auth/                   (authentication)
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── jwt.strategy.ts
│   │   └── guards/
│   ├── compliance/             (compliance engine)
│   │   ├── compliance.service.ts
│   │   ├── compliance.controller.ts
│   │   ├── compliance.worker.ts
│   │   ├── scanner.service.ts
│   │   └── orchestrator.service.ts
│   ├── specs/                  (spec management)
│   │   ├── spec-generator.ts
│   │   ├── spec-patcher.ts
│   │   ├── diff-engine.ts
│   │   └── impact-analyzer.ts
│   ├── vector/                 (embeddings)
│   │   ├── vector-store.ts
│   │   ├── embeddings.service.ts
│   │   └── ingestion.service.ts
│   ├── github/                 (GitHub integration)
│   │   ├── github.service.ts
│   │   └── pr-consumer.ts
│   ├── workspace/              (workspace management)
│   │   ├── workspace.service.ts
│   │   └── workspace.controller.ts
│   ├── billing/                (Stripe)
│   │   ├── billing.service.ts
│   │   └── billing.controller.ts
│   └── shared/
│       ├── kafka/
│       ├── filters/
│       └── types/
├── migrations/
│   ├── 001_pgvector.sql
│   ├── 002_gateway.sql
│   └── 003_specs.sql
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## Next Steps

1. Organize your backend files into this structure
2. Deploy to Railway following DEPLOYMENT.md
3. Configure environment variables
4. Run database migrations
5. Update frontend `NEXT_PUBLIC_API_URL` to point to Railway URL

For detailed deployment instructions, see `DEPLOYMENT.md`.
