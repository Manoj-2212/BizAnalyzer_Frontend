# BizAnalyzer

A business dashboard for small shops: sales and billing, inventory, reports, stock alerts and an AI assistant.

**Live demo:** https://biz-analyzer-frontend.vercel.app (demo login is shown on the sign-in page)
**Backend:** [BizAnalyzer_Backend](https://github.com/Manoj-2212/BizAnalyzer_Backend)

The backend runs on a free server that sleeps when idle, so the first sign-in can take about a minute.

## Features

- Revenue, profit and category charts by year and month
- Inventory with search, filters, stock levels and units sold
- Billing with discounts, GST, invoice view and PDF export
- Low-stock and out-of-stock alerts
- AI assistant for pricing, stock and sales questions
- Admin and staff roles

**Stack:** React 19, React Router, Recharts, Axios, jsPDF

## Run locally

```bash
npm install
cp .env.example .env.local   # only if you run the backend locally
npm start
```

Without `REACT_APP_API_URL`, the app uses the hosted backend.

| Command | Purpose |
| --- | --- |
| `npm start` | Development server on port 3000 |
| `npm test` | Unit tests |
| `npm run build` | Production build |
