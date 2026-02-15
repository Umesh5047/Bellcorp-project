# 🚀 Deployment Guide: Expense Tracker

## Part 1: Deploy Backend to Render (Free)

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Click **Sign Up** (you can use GitHub account)
3. Verify your email

### Step 2: Deploy Backend with GitHub
1. On Render dashboard, click **Create +** → **Web Service**
2. Select **Deploy an existing repository** (or connect GitHub)
3. Choose: `Umesh5047/Bellcorp-project`
4. Fill in details:
   - **Name**: `bellcorp-expense-api`
   - **Region**: Choose closest to you (e.g., US East)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: `Free` (optional, can upgrade later)

### Step 3: Add Environment Variables
On the same form, scroll to **Environment Variables** and add:

```
MONGO_URI = mongodb+srv://expense-tracker:expense12345@cluster0.j0w6fqv.mongodb.net/expense_tracker?retryWrites=true&w=majority
JWT_SECRET = e9981ce7bfa51dc3a858f6d77747e1f8866808f883e7266b27b3a51cd79d3734d2df5b1c6a13d239e6898295435e261fb57947bb9bde52cc22d187581336e5ba
JWT_EXPIRE = 7d
PORT = 5000
```

### Step 4: Deploy
- Click **Create Web Service**
- Wait 2-3 minutes for deployment to complete
- You'll get a URL like: `https://bellcorp-expense-api.onrender.com`
- ✅ Test it: Visit `https://bellcorp-expense-api.onrender.com/` - should see `{"message": "Expense Tracker API running"}`

### Step 5: Copy Your Backend URL
Save this URL - you'll need it for Vercel!

---

## Part 2: Configure Vercel Frontend

### Step 1: Get Your Backend URL
From Render dashboard, copy your service URL (looks like: `https://bellcorp-expense-api.onrender.com`)

### Step 2: Update Vercel Environment Variable
1. Go to [vercel.com](https://vercel.com) and sign in
2. Select your **Bellcorp** project
3. Click **Settings** → **Environment Variables**
4. Add new variable:
   - **Name**: `REACT_APP_API_URL`
   - **Value**: `https://bellcorp-expense-api.onrender.com` (your Render URL)
   - **Environments**: Select `Production`
5. Click **Save**

### Step 3: Redeploy Frontend
1. Go to **Deployments** tab
2. Click the **...** on latest deployment
3. Click **Redeploy** (or push new commit to GitHub)
4. Wait for deployment to complete

### Step 4: Test Frontend
1. Visit your Vercel URL: `https://your-app.vercel.app`
2. Open **DevTools** (F12) → **Network** tab
3. Try logging in
4. You should see requests going to `https://bellcorp-expense-api.onrender.com/api/...` ✅

---

## Part 3: Update Backend CORS (if needed)

Add your Vercel URL to backend CORS:

```bash
# On Render dashboard, in Environment Variables, add:
FRONTEND_URL = https://your-vercel-app.vercel.app
```

---

## ⚠️ Important Security Notes

**⚠️ WARNING: Your MongoDB and JWT secrets are in `.env.example` file!**

This is a security risk. You should:

1. **Never commit real secrets to GitHub**
   - Add `.env` to `.gitignore` (already there ideally)
   - Only commit `.env.example` with placeholder values

2. **Regenerate your secrets in production**:
   ```bash
   # For new JWT_SECRET, generate a random string
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   
   # Create a new MongoDB user with strong password
   # In MongoDB Atlas dashboard
   ```

3. **Update environment variables**:
   - On Render: Use new `JWT_SECRET`
   - On MongoDB Atlas: Create new user credentials
   - Redeploy after changing

---

## 🔍 Troubleshooting

### Backend not deploying?
- Check Render **Logs** (in dashboard)
- Verify MongoDB connection string is valid
- Ensure `cd backend &&` is in build command

### Still getting 404?
- Verify `REACT_APP_API_URL` is set on Vercel
- Check DevTools → Network tab to see actual request URLs
- Make sure Render URL doesn't have trailing `/`

### Render service sleeping?
- Free plan sleeps after 15 min inactivity
- Request takes 30 sec to wake up
- Upgrade to paid plan to prevent this

---

## ✅ Checklist

```
□ Render account created
□ Backend deployed to Render
□ Backend URL copied (e.g., https://bellcorp-expense-api.onrender.com)
□ Test backend URL in browser - shows "API running" message
□ REACT_APP_API_URL set in Vercel
□ Frontend redeployed on Vercel
□ DevTools Network shows requests to backend URL
□ Login works end-to-end
```

🎉 **You're done! Your app is now fully deployed!**
