# 🚀 CryptoTrack — Real-Time Crypto Dashboard

A production-ready React crypto dashboard built with **CoinGecko API**, featuring live prices, interactive charts, dark/light mode, and a clean SaaS-quality UI.

---

## ✨ Features

| Feature | Details |
|---|---|
| 📊 Live Prices | Top 100 cryptos, auto-refresh every 60 sec |
| 🔍 Instant Search | Search by name or symbol (debounced) |
| 📈 7-Day Chart | Recharts line chart per coin |
| 🌙 Dark / Light Mode | Persisted in localStorage |
| 🃏 Asset Detail Modal | Click any card → see ATH/ATL, supply, volume |
| 💀 Skeleton Loaders | No blank screens during load |
| ⚠️ Error Handling | Friendly errors + retry button |
| ⚡ Performance | React.memo, useMemo, useDebounce |
| 📱 Responsive | Mobile-first, grid + list view toggle |

---

## 🛠 Tech Stack

- **React 19** + Vite
- **react-router-dom** v7
- **Recharts** – price charts
- **CoinGecko API** (free, no key required)
- **Vanilla CSS** with CSS custom properties

---

## 📁 Folder Structure

```
src/
├── components/
│   ├── CryptoCard.jsx      # Memoized card component
│   ├── CoinModal.jsx       # Asset detail modal/drawer
│   ├── SkeletonCard.jsx    # Skeleton loader
│   └── ErrorMessage.jsx    # Error state with retry
├── pages/
│   ├── Home.jsx            # Main dashboard
│   └── CoinDetail.jsx      # Full coin detail page
├── hooks/
│   ├── useCryptoData.js    # Fetch + auto-refresh logic
│   └── useDebounce.js      # Input debounce hook
├── context/
│   └── ThemeContext.jsx    # Dark/light theme context
├── services/
│   └── api.js              # CoinGecko API calls
├── utils/
│   └── formatter.js        # Price + market cap formatters
└── index.css               # Full design system (CSS vars)
```

---

## 🚀 Setup & Run

```bash
# 1. Clone & install
git clone <your-repo-url>
cd crypto
npm install

# 2. Install recharts if not present
npm install recharts

# 3. Start dev server
npm run dev
```

Open `http://localhost:5173`

---

## 🏗 Build for Production

```bash
npm run build
npm run preview
```

---

## 🔑 Technical Decisions

- **No API key** — CoinGecko free public API
- **CSS Variables** — single source of truth for theme switching; no Tailwind dependency
- **useMemo for filtering** — avoids re-sorting 100 items on every render
- **React.memo on CryptoCard** — prevents re-rendering unchanged cards during auto-refresh
- **Lazy modal fetch** — detail data only fetched when a user clicks a card
- **react-router-dom** (not `react-router`) — fixes the module resolution path error

---

## 🌐 Deployment (Vercel / Netlify)

1. Push to GitHub
2. Import repo in Vercel/Netlify dashboard
3. Build command: `npm run build`
4. Output directory: `dist`

> CoinGecko free API rate limit: ~30 req/min. Auto-refresh every 60s stays well within limits.
