# QUICK SUPERMARKET — Complete E-Commerce Application

**Tagline:** *Your Daily Needs, Delivered Fast!*  
**Country & Currency:** India — Indian Rupees (`₹` / INR)  
**Delivery Model:** Home Delivery Only (Pincode-verified local delivery)

---

## 1. Tech Stack

- **Frontend:** React.js 18, Vite, Tailwind CSS, React Router
- **Backend / Database:** Supabase (PostgreSQL, Row Level Security, Auth, Storage)
- **Serverless API:** Vercel Serverless Functions (`/api/orders/*`, `/api/payments/*`) + built-in Vite local API dev middleware
- **Payments:** Cash on Delivery (COD) + Razorpay (UPI, Debit Card, Credit Card — starts in **Test Mode**)

---

## 2. Step-by-Step Setup Guide for Windows PC

### Step 1: Install Prerequisites
1. Ensure **Node.js (v20+)** is installed on your Windows PC.
2. Open PowerShell or Command Prompt inside the project folder (`quick`).
3. Install dependencies:
   ```cmd
   yarn install --ignore-engines
   ```
   *(Or `npm install` if npm is on your PATH.)*

### Step 2: Create Your Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new free project.
2. Open **SQL Editor** in Supabase Dashboard → click **New Query** → paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) → click **Run**.
   - This creates all 13 PostgreSQL tables (`profiles`, `categories`, `products`, `product_variants`, `addresses`, `cart_items`, `wishlist_items`, `delivery_settings`, `serviceable_pincodes`, `orders`, `order_items`, `payments`, `reviews`), triggers, Row Level Security (RLS) policies, the `product-images` storage bucket, and seeds all **18 official grocery categories**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://xxxx.supabase.co`)
   - **anon public** key
   - **service_role** secret key *(keep secret — never put in `VITE_*` variables!)*

### Step 3: Create Your Razorpay Test Account
1. Go to [https://dashboard.razorpay.com](https://dashboard.razorpay.com) and switch to **Test Mode**.
2. Go to **Account & Settings → API Keys → Generate Test Key**.
3. Copy your `Key ID` (`rzp_test_...`) and `Key Secret`.
4. *(Optional for production webhooks)* Under **Webhooks**, create a webhook pointing to `https://yourdomain.in/api/payments/webhook` for `payment.captured` and `payment.failed`, and copy the Webhook Secret.

### Step 4: Configure `.env`
1. Copy `.env.example` to `.env` in the project root:
   ```cmd
   copy .env.example .env
   ```
2. Fill in your real Supabase & Razorpay Test keys in `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`

### Step 5: Run Locally on Windows
```cmd
yarn dev
```
Open `http://localhost:5173` in your browser.

### Step 6: Create Your First Admin Account
1. Open `http://localhost:5173/register` and register your store owner account.
2. In Supabase **SQL Editor**, run:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-owner-email@example.com';
   ```
3. Sign in at `http://localhost:5173/admin/login`!
4. Inside the Admin Dashboard:
   - **Store Settings:** Enter your real shop address, support phone, email, support hours, GSTIN, and optional custom logo.
   - **Delivery & Pincodes:** Add your local serviceable 6-digit pincodes, delivery fee, free delivery threshold, and minimum order amount.
   - **Products:** Add grocery items with pack variants (`500 grams`, `1 kilogram`, `2 kilograms`, `5 kilograms`), MRP, discounted price, stock, and photos.

---

## 3. Running Automated Tests
```cmd
yarn test
```
To build for production:
```cmd
yarn build
```

---

## 4. Security Notes
- `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are **only** read by server-side `/api/*` handlers and are never bundled into frontend JavaScript.
- Card numbers and CVV are never collected or stored by QUICK SUPERMARKET; Razorpay Checkout handles payment entry directly.
- All order totals, discounts, delivery fees, stock deductions, and Razorpay signatures (`HMAC-SHA256`) are verified on the server.
- See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for Vercel deployment, HTTPS, custom domain DNS (`quicksupermarket.in`), and Razorpay Live Mode instructions.
