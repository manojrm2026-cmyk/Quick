# QUICK SUPERMARKET — Production Deployment & Custom Domain Guide

Follow these steps to deploy **QUICK SUPERMARKET** to **Vercel** with **Supabase** and connect a custom Indian domain (such as `quicksupermarket.in`).

---

## 1. Build & Verify Locally First
```cmd
yarn test
yarn build
```
Confirm `dist/` builds cleanly with zero errors.

---

## 2. Production Supabase Configuration
1. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to your production domain (e.g., `https://quicksupermarket.in`).
   - Add **Redirect URLs**:
     - `https://quicksupermarket.in/**`
     - `https://www.quicksupermarket.in/**`
     - `https://your-vercel-app.vercel.app/**`
2. Verify all tables and RLS policies from `supabase/schema.sql` are active under **Database → Tables**.

---

## 3. Deploy Frontend & Serverless APIs on Vercel
1. Push this project folder to a **private GitHub repository** (make sure `.env` is ignored via `.gitignore` and never pushed).
2. Log in to [https://vercel.com](https://vercel.com) → **Add New → Project** → import your repository.
3. Framework Preset: **Vite** (`Build Command: yarn build`, `Output Directory: dist`).
4. In **Project Settings → Environment Variables**, add **all** variables from `.env.example`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - `VITE_APP_URL` (`https://quicksupermarket.in`)
5. Click **Deploy**.

---

## 4. Connecting a Custom Domain & Enabling HTTPS
*(Do not purchase a domain until you have checked availability and confirmed ownership.)*
1. In Vercel → **Project → Settings → Domains**, add `quicksupermarket.in` and `www.quicksupermarket.in`.
2. Vercel will show the exact DNS records to add at your domain registrar (e.g., GoDaddy, Namecheap, BigRock, Cloudflare):
   - **Apex (`@`):** `A` record pointing to Vercel's IP (`76.76.21.21` or the IP Vercel displays).
   - **`www` subdomain:** `CNAME` record pointing to `cname.vercel-dns.com`.
3. Wait 5–30 minutes for DNS propagation. Vercel automatically provisions and renews **SSL/TLS HTTPS certificates** via Let's Encrypt.

---

## 5. Switching Razorpay from Test Mode to Live Mode
Keep Razorpay in **Test Mode** (`rzp_test_...`) until your KYC & business verification are approved in Razorpay Dashboard:
1. Complete Razorpay KYC with your real Indian supermarket business documents & bank account.
2. Switch Razorpay Dashboard to **Live Mode** and generate Live API Keys (`rzp_live_...`).
3. Update `VITE_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in Vercel Environment Variables.
4. Configure Live Webhook URL in Razorpay: `https://quicksupermarket.in/api/payments/webhook` with events `payment.captured` and `payment.failed`.
5. Redeploy on Vercel.

---

## 6. Live Production Verification Checklist
- [ ] Homepage loads over `https://` with valid SSL lock icon.
- [ ] Admin logs in at `/admin/login` and saves real store address, phone, email, and serviceable pincodes.
- [ ] Admin adds a test product with ₹ price, stock, and uploaded image.
- [ ] Customer registers, verifies email, adds saved delivery address, searches product, adds to cart, and checks out.
- [ ] COD order places successfully, stock decreases, and order appears in Admin Orders & Customer My Orders.
- [ ] Razorpay payment verifies server-side and marks order `paid` + `Order Confirmed`.
- [ ] Non-serviceable pincode is rejected cleanly at checkout.
