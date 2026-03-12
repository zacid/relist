# Relist — Second-Hand Marketplace

A full-stack marketplace for buying and selling second-hand goods. Built with React + Vite (frontend) and Node.js + Express + PostgreSQL (backend).

---

## Tech Stack

- **Frontend**: React 18, Vite, React Router v6
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL
- **Auth**: JWT + bcrypt
- **Payments**: Stripe Checkout
- **Images**: Cloudinary
- **Hosting**: Render (frontend + backend + database)

---

## Local Development Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd relist
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Set up environment variables

**Server** — copy and fill in:
```bash
cp server/.env.example server/.env
```

Required values:
- `DATABASE_URL` — your local Postgres connection string
- `JWT_SECRET` — any long random string
- `CLIENT_URL` — `http://localhost:5173`
- `CLOUDINARY_*` — get from [cloudinary.com](https://cloudinary.com) (free account)
- `STRIPE_SECRET_KEY` — from [stripe.com](https://stripe.com) dashboard (use test key)
- `STRIPE_WEBHOOK_SECRET` — from Stripe webhook settings

**Client** — copy and fill in:
```bash
cp client/.env.example client/.env
```

- `VITE_API_URL` — `http://localhost:3001/api`

### 3. Set up the database

```bash
cd server
npx prisma db push      # creates tables from schema
npx prisma generate     # generates Prisma client
```

### 4. Run locally

From the root directory:
```bash
npm run dev
```

Frontend: http://localhost:5173  
Backend: http://localhost:3001

---

## Deploying to Render

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/relist.git
git push -u origin main
```

### Step 2 — Connect Render

1. Go to [render.com](https://render.com) and log in
2. Click **New** → **Blueprint**
3. Connect your GitHub repo
4. Render will read `render.yaml` and auto-create:
   - `relist-api` (Node.js web service)
   - `relist-client` (static site)
   - `relist-db` (PostgreSQL database)

### Step 3 — Set environment variables

In the Render dashboard, set these manually for `relist-api`:
- `CLIENT_URL` → your frontend Render URL (e.g. `https://relist-client.onrender.com`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`

For `relist-client`:
- `VITE_API_URL` → your backend Render URL + `/api` (e.g. `https://relist-api.onrender.com/api`)

### Step 4 — Set up Stripe webhook (for payment confirmation)

1. In Stripe dashboard → Webhooks → Add endpoint
2. URL: `https://relist-api.onrender.com/api/payments/webhook`
3. Event: `checkout.session.completed`
4. Copy the webhook signing secret → paste into `STRIPE_WEBHOOK_SECRET` in Render

### Step 5 — Set up Cloudinary

1. Create free account at cloudinary.com
2. Copy Cloud Name, API Key, API Secret from dashboard
3. Paste into Render environment variables

---

## Third-Party Services You Need

| Service | What for | Free tier |
|---|---|---|
| [Cloudinary](https://cloudinary.com) | Photo storage & CDN | 25 GB, 25k transforms/month |
| [Stripe](https://stripe.com) | Payments | Free, 2.9% + 30c per transaction |

---

## Key Notes for Render Free Tier

- **Backend cold starts**: Free tier spins down after 15 min inactivity. First request after idle takes ~30s.
- **Database expiry**: Free PostgreSQL expires after 30 days. Export your data or upgrade before then.
- **No file system**: Uploaded files must go to Cloudinary — Render's filesystem resets on deploy.
