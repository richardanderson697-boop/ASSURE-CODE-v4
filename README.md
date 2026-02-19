# Assure Code - Compliance Automation Platform

> AI-powered regulatory compliance automation with auto-patching specs and GitHub integration

## 🚀 Overview

Assure Code is a comprehensive compliance-as-code platform that monitors regulatory changes, analyzes impact on technical specifications, and automatically creates GitHub PRs with updated compliance documentation.

### Key Features

- **AI-Powered Compliance Pipeline**: RAG + Multi-AI orchestration (Gemini, OpenAI, Claude)
- **Auto-Patching**: Automatic spec updates when regulations change
- **GitHub Integration**: Auto-creates PRs with compliance updates
- **Multi-Framework Support**: GDPR, SOC2, HIPAA, PCI-DSS, ISO27001
- **Vector Search**: pgvector-powered semantic regulation retrieval
- **Real-time Monitoring**: Kafka-based event streaming
- **Mission Control Dashboard**: Comprehensive compliance oversight

---

## 📁 Project Structure

```
assure-code/
├── app/                          # Next.js 14 frontend
│   ├── dashboard/                # Mission Control dashboard
│   ├── layout.tsx                # Root layout with Sidebar + Topbar
│   ├── page.tsx                  # Home (redirects to dashboard)
│   └── globals.css               # Custom design system + Tailwind
│
├── components/
│   └── layout/
│       ├── Sidebar.tsx           # Navigation sidebar
│       └── Topbar.tsx            # Top navigation bar
│
├── lib/
│   └── api.ts                    # API client with retry logic
│
└── BUG_FIXES.md                  # Detailed bug fix documentation
```

---

## 🐛 Bug Fixes Applied

This build includes **7 critical bug fixes** and **5 recommended improvements**. See [BUG_FIXES.md](./BUG_FIXES.md) for full details.

### Fixed Issues:
✅ **Security**: Removed JWT tokens from query params in SSE streams  
✅ **Reliability**: Added network retry logic with exponential backoff  
✅ **Build**: Fixed missing component imports (Sidebar, Topbar)  
✅ **Styling**: Added complete design system with custom CSS variables  
✅ **Navigation**: Implemented dashboard page and routing  

### Key Improvements:
- Cookie-based authentication for SSE streams
- Comprehensive error handling in API client
- Mission Control dashboard with real-time updates
- Proper TypeScript typing throughout
- Production-ready component structure

---

## 🎨 Design System

The platform uses a custom "Mission Control" dark theme:

### Color Palette
- **Background**: Deep navy (`#080b0f`, `#0d1117`, `#111820`)
- **Signals**: Green (`#00d97e`), Amber (`#f5a623`), Red (`#ff4757`), Blue (`#4d9fff`)
- **Typography**: IBM Plex Sans (UI), IBM Plex Mono (code), Bebas Neue (display)

### Components
- `.panel` - Card containers
- `.badge` - Status indicators (green, amber, red, blue, dim)
- `.btn` / `.btn-primary` - Action buttons
- `.table` - Data tables with hover states
- `.dot` - Live status indicators with pulse animation

---

## 🔧 Installation

### Prerequisites
- Node.js 18+
- pnpm (recommended) or npm

### Setup

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

The app will be available at `http://localhost:3000`

---

## 📦 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Custom CSS** - Mission Control design system

### Backend (from original codebase)
- **NestJS** - Node.js framework
- **Supabase** - PostgreSQL + Auth
- **OpenAI** - Compliance scanning (GPT-4o)
- **Google Gemini** - Spec generation
- **Anthropic Claude** - Final arbitration
- **Kafka** - Event streaming
- **BullMQ** - Job queue
- **Stripe** - Billing integration

---

## 🔐 Environment Variables

Create a `.env.local` file:

```bash
# API Gateway
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1

# Optional: Scraper Platform
NEXT_PUBLIC_SCRAPER_URL=http://localhost:8000
```

---

## 🚦 API Client Usage

```typescript
import { exchangeToken, createSpec, streamJobStatus } from '@/lib/api';

// Exchange Supabase token for JWT
const { accessToken, user } = await exchangeToken(supabaseToken);
localStorage.setItem('assure_jwt', accessToken);

// Create a new compliance spec
const { jobId, streamUrl } = await createSpec({
  projectIdea: 'Healthcare SaaS with patient data',
  jurisdictions: ['US', 'EU'],
  frameworks: ['HIPAA', 'GDPR'],
});

// Stream real-time progress
const cleanup = streamJobStatus(
  jobId,
  (event) => console.log('Progress:', event),
  (result) => console.log('Completed:', result),
  (error) => console.error('Error:', error)
);

// Cleanup when done
cleanup();
```

---

## 📊 Dashboard Features

### Mission Control
- **Active Specs**: Overview of compliance specifications
- **Framework Health**: GDPR, SOC2, HIPAA, PCI-DSS compliance status
- **Recent Auto-Patches**: Live feed of automated spec updates
- **Event Log**: Real-time system activity monitoring
- **System Status**: API Gateway, Kafka, Scraper health indicators

### Navigation
- **Dashboard** - Mission Control overview
- **Specs** - View and manage all specifications
- **Regulations** - Browse regulatory database
- **Workspace** - Team management and settings
- **GitHub** - Integration status and PRs

---

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run e2e tests
pnpm test:e2e
```

---

## 📈 Performance Optimizations

- **API Retry Logic**: Exponential backoff for network failures
- **Cookie-based SSE**: Secure streaming without token exposure
- **Error Boundaries**: Graceful degradation on failures
- **Lazy Loading**: Code splitting for optimal bundle size

---

## 🔒 Security Improvements

1. **SSE Authentication**: Moved from query params to secure cookies
2. **HttpOnly Cookies**: Prevent XSS attacks
3. **SameSite Strict**: CSRF protection
4. **Token Cleanup**: Automatic cookie removal after stream closes
5. **Error Sanitization**: No sensitive data in error messages

---

## 📝 Known Limitations

1. **Backend Files**: Original backend code is in text attachments and needs to be deployed separately
2. **Database Setup**: Requires Supabase with pgvector extension
3. **AI API Keys**: Needs OpenAI, Gemini, and Anthropic API keys
4. **Kafka Cluster**: Required for regulation monitoring

---

## 🤝 Contributing

See [BUG_FIXES.md](./BUG_FIXES.md) for recommended backend improvements that need implementation.

---

## 📄 License

Proprietary - Assure Code Platform

---

## 🆘 Support

For issues or questions:
1. Check [BUG_FIXES.md](./BUG_FIXES.md) for known issues
2. Review the original README files in text attachments
3. Contact the development team

---

**Built with v0 by Vercel**
