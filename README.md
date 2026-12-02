# Marketplace Frontend (Next.js + Material UI)

## What it does

- **Register & Login** — JWT-based authentication (`/auth/register`, `/auth/login`),
  token stored in `localStorage` and attached automatically to API requests.
- **Browse products** — responsive product grid with client-side search and
  category filtering.
- **Product detail** — quantity selection, stock awareness, "Add to Cart".
- **Shopping cart** — fully client-side (localStorage) with quantity management,
  totals, and a checkout flow.
- **Order history** — view and cancel past orders (`/purchases`).
- **Sell** — authenticated users can list new products (`POST /products`).

## Tech stack

- [Next.js 13](https://nextjs.org/) (Pages Router) + React 18
- [Material UI 5](https://mui.com/) + Emotion for styling
- [SWR](https://swr.vercel.app/) for data fetching
- [Axios](https://axios-http.com/) with auth interceptors
- Inline SVG icons (no icon-library dependency)

## Getting started

1. Install dependencies

```bash
cd frontend-react-next
npm install
```

2. Configure the backend URL (optional)

Create a `.env.local` file or export `NEXT_PUBLIC_API_URL`. By default the app
expects the API at `http://localhost:8080`.

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

3. Run in development

```bash
npm run dev
```

Then open http://localhost:3000

Other scripts:

```bash
npm run build   # production build
npm start       # serve the production build
```

## Project structure

```text
components/            # Reusable UI (Layout, ProductCard, icons, etc.)
lib/                   # API client, auth, cart + notification providers, helpers
pages/                 # Routes: /, /login, /register, /cart, /orders, /sell, /product/[id]
styles/                # MUI theme
```
