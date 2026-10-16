# FolioVerse AI 🌌

> **Production-Ready, AI-Powered 3D Portfolio Website Builder**  
> Generate a modern, highly interactive 2026-aesthetic 3D portfolio website from a single uploaded resume (PDF/DOCX/TXT).

---

## ✨ Highlights & Capabilities

- **Single Resume Ingestion**: Upload PDF, DOCX, or TXT — extracts Personal Information, Professional Summary, Skills, Work Experience, Projects, Education, Certifications, Achievements, Services, Testimonials, and Social Links automatically with zero manual entry.
- **Multi-AI Provider Gateway (Highest Priority)**:
  - Supports **Google Gemini**, **Groq**, **OpenRouter**, and **Cerebras**.
  - **Multi-Key Support**: Multiple API keys per provider with automatic key rotation on HTTP 429, quota limits, or timeouts.
  - **Automatic Failover**: Cascade order: Gemini → Groq → OpenRouter → Cerebras → Intelligent Offline Heuristic Synthesis Engine.
  - **6 Routing Modes**: Priority, Round Robin, Lowest Latency, Least Recently Used, Cost-Aware, and Manual Mode.
  - **Live Telemetry & Diagnostics**: Real-time latency tracking, success rate %, tokens used, masked active key, and failover history audit log.
- **2026 3D Website Aesthetics**:
  - Interactive WebGL 3D Geometries using **Three.js** & **React Three Fiber** (Torus Knot, Glass Polyhedron, Cubes, Orbiting Rings, and Blobs).
  - Floating interactive particle starfields reacting to cursor physics.
  - Liquid Glass UI & Glassmorphism with caustic specular highlights and backdrop blur.
  - 3D Perspective Tilt Cards and Magnetic Hover Buttons.
- **10 Dynamic Themes & 8 Layouts**:
  - *Modern 2026, Liquid Glass, Glassmorphism, Cyberpunk Neon, Minimal Zen, Vibrant Gradient, Developer Terminal, Creative Avant-Garde, Corporate Executive, and Tech Unicorn Startup*.
  - Instant live theme switching without page reload.
  - Customizable Color Palette and Google Variable Fonts.
- **Profile Picture & Avatar Studio**:
  - Direct photo upload (JPG, PNG, WebP) with crop/zoom preview.
  - Curated 3D avatars, memojis, and Unsplash portrait library.
  - Rotating iridescent liquid glass frame featured in 3D Hero and About sections.
- **Live Responsive Multi-Device Preview**:
  - Real-time viewport toggling: Desktop (1440px), Laptop (1024px), Tablet (768px), and Mobile (375px).
- **Visual Drag-and-Drop Component Editor**:
  - `@dnd-kit` powered section reordering.
  - Instant visibility toggle for all 15+ sections.
- **Integrated AI Copilot Chat**:
  - Conversational natural language assistant ("Make hero more attractive", "Switch to cyber neon blue", "Move skills above experience") that applies mutations live.
- **Local File Generation & Live Local Project Sync (CRITICAL)**:
  - Utilizes the **Browser File System Access API** (`window.showDirectoryPicker`).
  - Writes full production code directly into a selected folder on your computer:
    - `index.html` (Standalone self-contained 3D site)
    - `styles.css` (Custom themed CSS variables)
    - `animations.css` (Fluid keyframe animations)
    - `script.js` (Three.js WebGL canvas & micro-interactions)
    - `package.json` & `vite.config.js` (Vite dev environment)
    - `README.md` (VS Code & deploy instructions)
    - `config/site.json`
  - **Live Local Project Sync**: Whenever you edit text, change themes, or reorder sections in FolioVerse AI, the files in your selected local folder are automatically updated in real time!
- **One-Click Deployment & Export**:
  - Standalone project ZIP download.
  - Pre-configured deployment settings for **Vercel**, **Netlify**, **GitHub Pages**, and **Cloudflare Pages**.
- **Admin & User Dashboards**:
  - User revision history with one-click rollback checkpoints.
  - Admin telemetry console with user access control and key management.

---

## 🚀 Quickstart Guide

### Prerequisites
- Node.js 18+ (Tested on Node.js v24)
- npm 9+

### 1. Install Dependencies
\`\`\`bash
cd folioverse-ai
npm run install:all # Or npm install inside root, client, and server
\`\`\`

### 2. Start Both Server & Client
\`\`\`bash
npm run dev
\`\`\`
- **Client**: [http://localhost:5173](http://localhost:5173)
- **Server API**: [http://localhost:5000](http://localhost:5000)

### 3. Default Demo Accounts
- **Admin User**: \`admin@folioverse.ai\` / \`password123\`
- **Standard User**: \`demo@folioverse.ai\` / \`password123\`
*(Or explore freely in Guest mode without signing in!)*

---

## 📁 Repository Architecture

\`\`\`
folioverse-ai/
├── client/                     # Vite + React 19 + TypeScript + Three.js + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── 3d/             # Three.js 3D Canvas, Particles & Floating Geometries
│   │   │   ├── admin/          # Admin Dashboard & Multi-AI Gateway Telemetry
│   │   │   ├── auth/           # Login, Register, Google OAuth modals
│   │   │   ├── chat/           # AI Copilot Assistant drawer
│   │   │   ├── dashboard/      # User Portfolios & Revision History
│   │   │   ├── deploy/         # Local File Sync & ZIP Export Modal
│   │   │   ├── editor/         # Visual Editor, Drag & Drop, Profile Pic Studio
│   │   │   ├── preview/        # Live Responsive Previewer (Mobile/Tablet/Desktop)
│   │   │   └── resume/         # Resume Upload (PDF/DOCX/TXT) & parsing UI
│   │   ├── services/           # API Client & File System Access API Engine
│   │   ├── store/              # Zustand Stores (portfolio, auth, aiGateway)
│   │   └── themePresets.ts     # 10 Dynamic 3D Theme Engines
├── server/                     # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── routes/             # Auth, Resume, Portfolio, AI, Admin, Integrations, Export
│   │   ├── services/
│   │   │   ├── aiGateway.ts    # Multi-AI Gateway with Multi-Key Failover & Cooldown
│   │   │   ├── resumeParser.ts # PDF, DOCX, TXT parser with Heuristic Fallback
│   │   │   ├── localExporter.ts# Standalone HTML/CSS/JS generator & ZIP archiver
│   │   │   ├── integrations.ts # GitHub & LeetCode profile fetchers
│   │   │   └── store.ts        # Resilient DB (MongoDB with local JSON fallback)
│   │   └── index.ts            # Server bootstrap
├── assets/                     # Sample resumes & graphic assets
└── database/                   # Persistent store (store.json)
\`\`\`

---
*Created with ❤️ by FolioVerse AI*
