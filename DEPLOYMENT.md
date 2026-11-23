# 🚀 FolioVerse AI — Deployment Guide (Render & Vercel)

This repository is optimized for deploying the **Backend to Render** and the **Frontend to Vercel**.

```
┌─────────────────────────────────┐           ┌───────────────────────────────────┐
│     Vercel (Frontend)           │           │      Render (Backend)             │
│  React + Vite + Three.js + 3D   │  ───────> │  Express + TypeScript + Multi-AI  │
│  https://your-app.vercel.app    │  (REST)   │  https://your-api.onrender.com    │
└─────────────────────────────────┘           └─────────────────┬─────────────────┘
                                                                │
                                                                ▼
                                              ┌───────────────────────────────────┐
                                              │      MongoDB (Database)           │
                                              │         MongoDB Atlas             │
                                              └───────────────────────────────────┘
```

---

## Part 1: Deploy Backend to Render

You can deploy to Render using either **Option A (Instant Blueprint)** or **Option B (Manual Web Service)**.

### Option A: 1-Click Render Blueprint (Recommended)
This repository includes a [`render.yaml`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/render.yaml) file at the root.
1. Log in to [Render](https://render.com).
2. Click **"New +"** in the top navigation bar -> select **"Blueprint"**.
3. Connect your GitHub repository (`folioverse`).
4. Render will automatically read `render.yaml` and configure:
   - **Service Name**: `folioverse-backend`
   - **Runtime**: `Node`
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
5. Fill in the prompted environment variables (see table below) and click **"Apply"**.

---

### Option B: Manual Web Service Setup
1. Log in to [Render](https://render.com).
2. Click **"New +"** -> select **"Web Service"**.
3. Choose **"Build and deploy from a Git repository"** and select your repository.
4. Configure the following service settings:

| Setting | Value |
|:---|:---|
| **Name** | `folioverse-backend` (or your choice) |
| **Region** | `Oregon (US West)` or `Frankfurt (EU Central)` |
| **Branch** | `main` |
| **Root Directory** | `server` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Instance Type** | `Free` (or Starter for 24/7 zero cold-starts) |

> **Note**: If you leave the **Root Directory** as the repository root (`/`), use:
> - **Build Command**: `npm --prefix server install && npm --prefix server run build`
> - **Start Command**: `npm --prefix server run start`

---

### Environment Variables for Render

In your Render Service Dashboard -> navigate to the **"Environment"** tab and add:

| Key | Recommended Value | Description |
|:---|:---|:---|
| `NODE_ENV` | `production` | Enables Express production optimizations |
| `HOST` | `0.0.0.0` | Binds server to all interfaces (required on Render) |
| `PORT` | `10000` | Render default port (Render will inject this automatically) |
| `CLIENT_URL` | `https://your-app.vercel.app` | Your Vercel frontend URL (or `*` during initial setup) |
| `JWT_SECRET` | `generate-a-strong-secret-key-32-chars-minimum` | Used for JWT authentication tokens |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/folioverse?retryWrites=true&w=majority` | MongoDB Atlas connection string |
| `GEMINI_KEY` | *(Optional)* | Google Gemini API key for AI resume parsing & generation |
| `GROQ_KEY` | *(Optional)* | Groq API key for ultra-fast Llama-3 inference |
| `OPENROUTER_KEY` | *(Optional)* | OpenRouter key for multi-model failover |
| `CEREBRAS_KEY` | *(Optional)* | Cerebras API key for sub-second inference |

---

### Configure MongoDB Atlas (Free M0 Cluster)
1. In [MongoDB Atlas](https://cloud.mongodb.com), create a free M0 cluster.
2. In **Network Access**, click **"Add IP Address"** -> select **"Allow Access from Anywhere"** (`0.0.0.0/0`). *(Render free tier uses dynamic IP addresses).*
3. In **Database Access**, create a user with read/write permissions.
4. Copy your connection string (`mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/folioverse?retryWrites=true&w=majority`) and paste it as `MONGODB_URI` in Render.

---

### Verify Render Backend
1. Once deployed, Render provides a public URL like:
   `https://folioverse-backend.onrender.com`
2. Open `https://folioverse-backend.onrender.com/` in your browser. You will see:
   ```json
   {
     "status": "ok",
     "service": "FolioVerse AI Backend API",
     "version": "2.0.0",
     "health": "/api/health"
   }
   ```
3. Copy this URL. You will use it in Vercel in Part 2.

> 💡 **Render Free Tier Tip**: Free instances spin down after 15 minutes of inactivity. When a new request arrives, it takes 30-50 seconds to spin up. To keep your backend awake 24/7 for free, you can add your health endpoint (`https://your-backend.onrender.com/api/health`) to a free monitoring service like [UptimeRobot](https://uptimerobot.com) with a 5-minute ping interval.

---

## Part 2: Deploy Frontend to Vercel

### 1. Import Repository into Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **"Add New..."** -> select **"Project"**.
3. Import your `folioverse` GitHub repository.

### 2. Configure Project Settings
- **Framework Preset**: `Vite`
- **Root Directory**: `client`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### 3. Add Environment Variables in Vercel
In the **"Environment Variables"** tab:

| Name | Value | Description |
|:---|:---|:---|
| `VITE_API_URL` | `https://your-backend.onrender.com` | Your Render backend URL (no trailing slash) |
| `VITE_APP_TITLE` | `FolioVerse AI - 3D Portfolio Builder` | Browser title |
| `VITE_GOOGLE_CLIENT_ID` | *(Optional)* | Google OAuth Client ID for 1-click Google Sign-In |

### 4. Deploy
Click **"Deploy"**. Vercel will build and deploy your frontend to `https://folioverseai.vercel.app` (or similar).

---

## Part 3: Connect Frontend & Backend

1. **Update Render `CLIENT_URL`**:
   - Go to your Render Web Service -> **"Environment"** -> update `CLIENT_URL` with your live Vercel URL (e.g. `https://folioverseai.vercel.app`).
2. **Verify Full Flow**:
   - Open your Vercel URL.
   - Test Sign In / Sign Up with Email or Google.
   - Upload a Resume (PDF/DOCX) -> verify the Render backend parses it and returns the portfolio data.
   - Test live 3D preview, section editing, and portfolio exports.

---

## Included Configuration Files

- [`render.yaml`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/render.yaml): Render Blueprint Infrastructure-as-Code specification.
- [`client/vercel.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/client/vercel.json): Configures Vite SPA client-side routing on Vercel.
- [`vercel.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/vercel.json): Root Vercel configuration for monorepo deployments.
- [`railway.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/railway.json): Railway configuration (supports dual deployment to Railway or Render).
- [`Procfile`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/Procfile): Process file declaration for containerized environments.
