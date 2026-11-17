# 🚀 FolioVerse AI — Deployment Guide (Vercel & Railway)

This repository is optimized for deploying the **Frontend to Vercel** and the **Backend to Railway**.

```
┌─────────────────────────────────┐           ┌───────────────────────────────────┐
│     Vercel (Frontend)           │           │      Railway (Backend)            │
│  React + Vite + Three.js + 3D   │  ───────> │  Express + TypeScript + Multi-AI  │
│  https://your-app.vercel.app    │  (REST)   │  https://your-api.up.railway.app  │
└─────────────────────────────────┘           └─────────────────┬─────────────────┘
                                                                │
                                                                ▼
                                              ┌───────────────────────────────────┐
                                              │      MongoDB (Database)           │
                                              │   MongoDB Atlas or Railway Mongo  │
                                              └───────────────────────────────────┘
```

---

## Part 1: Deploy Backend to Railway

### 1. Create a Railway Project
1. Log in to [Railway](https://railway.app).
2. Click **"New Project"** -> **"Deploy from GitHub repo"**.
3. Select your `folioverse-ai` repository.

### 2. Configure Service Root Directory
In your Railway Service Settings:
- **Root Directory**: `server` *(or leave as `/` — the repository includes root `railway.json` and `Procfile`)*
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`

### 3. Add MongoDB Database
You can use either:
- **Option A (Railway Managed MongoDB)**: Click **"New"** in your project canvas -> **"Database"** -> **"Add MongoDB"**. Railway will provide a connection variable (`${{MongoDB.MONGODB_URL}}`).
- **Option B (MongoDB Atlas)**: Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your connection string.

### 4. Set Environment Variables in Railway
Go to your Railway Service -> **"Variables"** tab and add:

| Variable | Recommended Value | Notes |
|:---|:---|:---|
| `NODE_ENV` | `production` | Enables production mode |
| `HOST` | `0.0.0.0` | Required for Railway container binding |
| `PORT` | `5000` | Railway injects this automatically |
| `CLIENT_URL` | `https://your-app.vercel.app` | Your Vercel frontend URL (or `*` during initial setup) |
| `JWT_SECRET` | `generate-a-strong-secret-key-32-chars-minimum` | Used to sign user login tokens |
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/folioverse` | Or `${{MongoDB.MONGODB_URL}}` from Railway |
| `GEMINI_KEY` | *(Optional)* | Google Gemini API key for AI resume generation |
| `GROQ_KEY` | *(Optional)* | Groq API key for fast inference |
| `OPENROUTER_KEY` | *(Optional)* | OpenRouter key for Mistral/Claude/GPT models |
| `CEREBRAS_KEY` | *(Optional)* | Cerebras key for ultra-fast Llama-3 inference |

### 5. Generate Public Domain & Verify
1. Go to **"Settings"** -> **"Networking"** -> Click **"Generate Domain"**.
2. Railway will give you a public URL like: `https://folioverse-production.up.railway.app`.
3. Open `https://folioverse-production.up.railway.app/` in your browser. You should see:
   ```json
   {
     "status": "ok",
     "service": "FolioVerse AI Backend API",
     "version": "2.0.0",
     "health": "/api/health"
   }
   ```
4. Copy this Railway URL. You will need it for Vercel in Part 2.

---

## Part 2: Deploy Frontend to Vercel

### 1. Import Repository into Vercel
1. Log in to [Vercel](https://vercel.com).
2. Click **"Add New..."** -> **"Project"**.
3. Import your `folioverse-ai` GitHub repository.

### 2. Configure Project Settings
- **Framework Preset**: `Vite`
- **Root Directory**: Click "Edit" and choose `client` *(the repo also includes a root `vercel.json` if deploying from the root)*
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### 3. Add Environment Variables in Vercel
In the **"Environment Variables"** section, add:

| Name | Value | Description |
|:---|:---|:---|
| `VITE_API_URL` | `https://your-railway-app.up.railway.app` | The backend URL from Part 1 (no trailing slash) |
| `VITE_APP_TITLE` | `FolioVerse AI - 3D Portfolio Builder` | Browser page title |
| `VITE_GOOGLE_CLIENT_ID` | *(Optional)* | Google OAuth client ID for 1-click Google Sign-In |

### 4. Deploy
Click **"Deploy"**. Vercel will compile the React 19 + Three.js application and deploy it to a URL like:
`https://folioverse-ai.vercel.app`

---

## Part 3: Final Link & Verification

1. **Update Railway CORS (`CLIENT_URL`)**:
   - Go back to Railway -> Variables -> set `CLIENT_URL` to your live Vercel URL (e.g. `https://folioverse-ai.vercel.app`).
2. **Verify Live Application**:
   - Open your Vercel URL in your browser.
   - Test Sign Up / Login (credentials are saved in MongoDB).
   - Test Resume Upload (`.pdf` / `.docx` / text) — the parser and AI Gateway will process it on Railway and display the live 3D portfolio preview in Vercel!
   - Test 3D Hero, Editor, and Export features.

---

## Included Configuration Files

- [`client/vercel.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/client/vercel.json): Configures Vite SPA client-side routing on Vercel.
- [`vercel.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/vercel.json): Root Vercel configuration for monorepo deployments.
- [`railway.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/railway.json): Root Railway configuration for Nixpacks builder and health checks.
- [`server/railway.json`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/server/railway.json): Server-level Railway configuration.
- [`Procfile`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/Procfile) & [`server/Procfile`](file:///c:/Users/asus/.gemini/antigravity/scratch/folioverse-ai/server/Procfile): Process file declarations for container deployment.
