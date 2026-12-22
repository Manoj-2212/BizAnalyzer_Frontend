# BizAnalyzer

A business dashboard for small shops: sales and billing, inventory, reports, stock alerts and an AI assistant.

**Live demo:** https://biz-analyzer-frontend.vercel.app (demo login is shown on the sign-in page)
**Backend:** [BizAnalyzer_Backend](https://github.com/Manoj-2212/BizAnalyzer_Backend)

The backend runs on a free server that sleeps when idle, so the first sign-in can take about a minute.

## Features

- Dashboard and reports by year and month, calculated on the server
- Billing with product search, discounts, GST and PDF invoices
- Inventory with photos, filters, quick restocking and CSV export
- Low-stock and out-of-stock alerts with a restock link
- AI assistant that answers from your business totals
- Admin and staff accounts, managed on the Team page

**Stack:** React 19, React Router, Axios, jsPDF. Charts are plain HTML and CSS. The typeface is Anek Latin (SIL Open Font License).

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
