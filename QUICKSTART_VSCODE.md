# 🌌 FolioVerse AI — VS Code Quickstart Guide

This complete project contains both the **Frontend (React 19 + Three.js + Vite)** and **Backend (Express + TypeScript + Multi-AI Gateway)** with pre-configured `.env` files and VS Code workspace settings.

---

## 📁 Project Directory Location

Open the following root directory directly in VS Code:
```text
C:\Users\asus\.gemini\antigravity\scratch\folioverse-ai
```

---

## ⚡ 1-Step Startup in VS Code

### Option 1: VS Code Integrated Terminal (Recommended)
1. Open the folder in VS Code:  
   **File** ➔ **Open Folder...** ➔ Select `folioverse-ai`
2. Open a terminal in VS Code (`Ctrl + ~`) and run:
   ```bash
   npm run dev
   ```
   *This starts both the backend server (port 5000) and frontend client (port 5173) simultaneously.*
3. Open your browser at:
   **[http://localhost:5173](http://localhost:5173)**

---

### Option 2: VS Code Tasks (No typing needed)
1. Press `Ctrl + Shift + B` (or go to **Terminal** ➔ **Run Build Task...**).
2. Select **"Start Full Application (Frontend + Backend)"**.
3. Both server and client terminals will open and run in background tabs.

---

### Option 3: VS Code Debugger
1. Press `F5` (or click the **Run & Debug** tab on the left).
2. Select **"Full Stack (Server + Client)"**.
3. It launches the backend server and opens Chrome/Edge directly to `http://localhost:5173`.

---

## 🔐 Environment Variables (.env)

All environment files have already been created and configured with production defaults:

### 1. Server Environment (`server/.env`)
```ini
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=folioverse-super-secret-jwt-key-2026-production

# AI Provider API Keys (Optional - Intelligent fallback is included)
# If left blank, the app uses its built-in heuristic synthesis engine
GEMINI_KEY=
GROQ_KEY=
OPENROUTER_KEY=
CEREBRAS_KEY=

UPLOAD_DIR=../uploads
```

### 2. Client Environment (`client/.env`)
```ini
VITE_API_URL=http://localhost:5000
VITE_APP_TITLE=FolioVerse AI - 3D Portfolio Builder
```

---

## 🔑 Application Accounts & Roles

The application features unified single-page authentication:
- **Standard User**: Enter your email and password (or click "Create Account").
- **Admin Access**: Sign in with `avinashkurapati10@gmail.com` to access the Admin Control Center, Live AI Gateway Telemetry, and User Management.

---

## 📦 Project Structure

```text
folioverse-ai/
├── .vscode/                 # VS Code tasks, debugger & editor configs
│   ├── tasks.json           # 1-click start tasks
│   ├── launch.json          # F5 debugger launch configurations
│   └── settings.json        # Optimal workspace settings
├── client/                  # Frontend Application
│   ├── src/                 # React 19, Three.js 3D canvas, visual editor
│   ├── .env                 # Client environment variables
│   ├── package.json
│   └── vite.config.ts       # Reverse proxy to :5000
├── server/                  # Backend Application
│   ├── src/                 # Express, Multi-AI Gateway, Auth, Parser
│   ├── .env                 # Server environment variables
│   └── package.json
├── uploads/                 # Storage for uploaded resumes & avatars
├── .env                     # Root environment configuration
├── .gitignore               # Git ignore rules
└── package.json             # Root unified runner scripts
```
