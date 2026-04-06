# Preview Intel — Frontend

React.js dashboard for the AI-Powered PR Review Platform.

## Setup

```bash
# Copy env and configure
cp .env.example .env

# Install dependencies
npm install

# Start dev server (runs on port 3002)
npm run dev
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001` | Backend API base URL |

## Architecture

```
src/
├── api/            # Axios API modules (auth, repositories, reviews, installations)
├── contexts/       # AuthContext with JWT + auto-refresh
├── components/
│   ├── common/     # UI.jsx — all shared components (ScoreBadge, Button, etc.)
│   ├── charts/     # Recharts wrappers (ScoreTrend, IssueDistribution, AuthorStats)
│   └── layout/     # Layout, Sidebar, PageHeader
└── pages/
    ├── LoginPage.jsx          # GitHub OAuth login
    ├── AuthCallbackPage.jsx   # Handles #access_token from OAuth redirect
    ├── DashboardPage.jsx      # Repository grid with summary cards
    ├── RepositoryDetailPage.jsx # Tabs: Overview, PRs, Reviews, Analytics, Settings
    ├── ReviewDetailPage.jsx   # Full review with issues, score meter, re-review
    ├── InstallationsPage.jsx  # Manage GitHub App installations + LLM API keys
    └── SettingsTab.jsx        # Per-repo settings form
```

## Auth Flow

1. User clicks "Continue with GitHub" → redirected to `/api/v1/auth/github`
2. GitHub OAuth completes → backend redirects to `/auth/callback#access_token=xxx`
3. `AuthCallbackPage` reads token from URL hash (never sent to server)
4. Token stored in `sessionStorage` + in-memory for requests
5. On 401, auto-refreshes via httpOnly cookie (handled by axios interceptor)

## Key Design Decisions

- **No heavy animations** — subtle hover/transition states only
- **Dark first** — navy + emerald green palette (`#070c18` bg, `#10b981` accent)
- **Fonts** — Sora (UI) + DM Mono (code, numbers, scores)
- **CSS variables** — all design tokens in `index.css`, no CSS framework
- **Axios interceptors** — transparent token refresh, no per-call auth logic
- **Lazy evaluation** — repository summaries fetched independently to avoid blocking list render
