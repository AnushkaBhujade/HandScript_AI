# 📝 HandScript AI — Handwritten Notes to Digital Notes Converter

> Convert handwritten notes into clean, structured digital notes using **GPT-4o Vision + LangChain + SingleStore** — following the **GenAI Dev Stack** architecture.

---

## 🏗️ GenAI Dev Stack Architecture

```
┌─────────────────────────────────────────────────────────┐
│  ⚛️  React          →   UI Layer                         │
│                         (Upload, Preview, Display)       │
├─────────────────────────────────────────────────────────┤
│  ⛓️  LangChain      →   Service / Chain Layer            │
│                         (Orchestration, Chaining)        │
├─────────────────────────────────────────────────────────┤
│  🤖  OpenAI GPT-4o  →   Model Layer                     │
│                         (Vision OCR, Formatting, Summary)│
├─────────────────────────────────────────────────────────┤
│  🗄️  SingleStore    →   Storage Layer                    │
│                         (Notes DB, Full-text Search)     │
├─────────────────────────────────────────────────────────┤
│  ☁️  AWS/Azure/GCP  →   Infrastructure Layer             │
│                         (Docker, Cloud Deploy)           │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
handwritten-notes-converter/
├── backend/
│   ├── server.js                   ← Express app entry point
│   ├── package.json
│   ├── Dockerfile
│   ├── .env.example                ← Copy to .env
│   ├── routes/
│   │   ├── notes.js                ← POST /convert, GET, DELETE
│   │   └── health.js               ← GET /health
│   ├── services/
│   │   ├── langchainService.js     ← LangChain + GPT-4o pipeline
│   │   └── storageService.js       ← SingleStore + memory fallback
│   └── middleware/
│       ├── errorHandler.js
│       └── rateLimiter.js
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                 ← Root component + routing
│       ├── App.css                 ← All styles
│       ├── components/
│       │   ├── UploadZone.jsx      ← Drag & drop file upload
│       │   ├── PipelineProgress.jsx← Live step-by-step progress
│       │   └── index.jsx           ← NoteResult, NotesList, SearchBar, PipelineDiagram
│       └── utils/
│           └── api.js              ← API helper functions
│
├── docker-compose.yml              ← Full stack with one command
├── .gitignore
└── README.md
```

---

## ✅ Prerequisites

Before starting, make sure you have:

| Tool | Version | Install |
|------|---------|---------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | Comes with Node |
| Git | any | https://git-scm.com |
| OpenAI API Key | — | https://platform.openai.com/api-keys |
| Docker (optional) | any | https://docker.com |

---

## 🚀 Step-by-Step Setup

### Step 1 — Clone / Download the Project

```bash
# If using git
git clone https://github.com/your-username/handwritten-notes-converter.git
cd handwritten-notes-converter

# Or just navigate to the project folder you already have
cd handwritten-notes-converter
```

---

### Step 2 — Set Up the Backend

```bash
# Navigate to backend folder
cd backend

# Install all dependencies
npm install
```

**This installs:**
- `express` — Web server
- `@langchain/openai` + `@langchain/core` + `langchain` — LangChain (Chain Layer)
- `openai` — OpenAI SDK (Model Layer)
- `multer` — Image file upload handling
- `mysql2` — SingleStore/MySQL connector (Storage Layer)
- `dotenv` — Environment variables
- `cors` — Cross-origin requests

---

### Step 3 — Configure Environment Variables

```bash
# Still in the backend/ folder
cp .env.example .env
```

Now open `backend/.env` in any text editor and fill in:

```env
# REQUIRED — Get from https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxx

# OPTIONAL — Leave blank to use in-memory storage (great for testing)
SINGLESTORE_HOST=
SINGLESTORE_PORT=3306
SINGLESTORE_USER=
SINGLESTORE_PASSWORD=
SINGLESTORE_DATABASE=notes_db

# Server settings (defaults are fine)
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

> ⚠️ **Important:** Never commit your `.env` file. It's already in `.gitignore`.

---

### Step 4 — Start the Backend Server

```bash
# Development mode (auto-restarts on file changes)
npm run dev

# OR production mode
npm start
```

You should see:
```
🚀 Server running on http://localhost:5000
📦 Environment: development
🔑 OpenAI Key: ✅ Loaded
🗄️  SingleStore: ⚠️  Not configured (using memory)
```

**Test the backend is working:**
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "✅ OK",
  "service": "Handwritten Notes Converter API",
  "layers": {
    "ui": "React (frontend)",
    "service": "LangChain (chain orchestration)",
    "model": "GPT-4o Vision (OpenAI)",
    "storage": "In-Memory (fallback)"
  }
}
```

---

### Step 5 — Set Up the Frontend

Open a **new terminal window** (keep the backend running):

```bash
# Navigate to frontend folder (from project root)
cd frontend

# Install dependencies
npm install
```

**This installs:**
- `react` + `react-dom` — UI Library (UI Layer)
- `vite` + `@vitejs/plugin-react` — Fast dev server + bundler

---

### Step 6 — Start the Frontend

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 300ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

**Open your browser at:** http://localhost:3000

---

### Step 7 — Test the Application

1. Go to http://localhost:3000
2. Click **"Convert"** tab (default)
3. Drag & drop or click to upload a photo of handwritten notes
4. Watch the **pipeline progress** through all 5 layers
5. See your **digital notes** appear with summary and tags
6. Switch to **"My Notes"** tab to see saved notes
7. Switch to **"Pipeline"** tab to understand the architecture

---

## 🗄️ Optional: Setting Up SingleStore (Storage Layer)

By default, notes are stored in memory and are lost when the server restarts.  
For persistent storage, set up a free SingleStore instance:

### Option A: SingleStore Cloud (Free Tier — Recommended)

1. Go to https://www.singlestore.com/cloud-trial/
2. Sign up for a free account
3. Create a new **Workspace** → **Database** named `notes_db`
4. Get your connection details from the dashboard
5. Fill in your `backend/.env`:

```env
SINGLESTORE_HOST=svc-xxxx.svc.singlestore.com
SINGLESTORE_PORT=3306
SINGLESTORE_USER=admin
SINGLESTORE_PASSWORD=your-password
SINGLESTORE_DATABASE=notes_db
```

6. Restart the backend — it will auto-create the `notes` table on startup.

### Option B: Self-hosted (Docker)


```bash
docker run -d \
  --name singlestore \
  -e SINGLESTORE_LICENSE="your-license" \
  -e ROOT_PASSWORD="your-password" \
  -p 3306:3306 \
  ghcr.io/singlestore-labs/singlestoredb-dev:latest
```

---

## 🐳 Running with Docker (Full Stack)

To run everything with one command:

```bash
# From the project root folder
# Create a .env file with your OpenAI key
echo "OPENAI_API_KEY=sk-your-key-here" > .env

# Start all services
docker-compose up --build
```

- Frontend → http://localhost:3000
- Backend API → http://localhost:5000

To stop:
```bash
docker-compose down
```

---

## 📡 API Reference

### Convert Handwritten Image to Notes

```
POST /api/notes/convert
Content-Type: multipart/form-data

Body:
  image   (file)   — Image file (JPEG/PNG/WEBP, max 10MB)
  userId  (string) — Optional user identifier
```

**Response:**
```json
{
  "success": true,
  "processingTime": "8.42s",
  "note": {
    "id": "uuid-here",
    "title": "First line of your notes",
    "transcribedText": "Raw OCR output...",
    "digitalNotes": "# Formatted Markdown...",
    "summary": "A 2-3 sentence summary...",
    "tags": ["Mathematics", "Calculus"],
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### List All Notes

```
GET /api/notes?limit=50&offset=0
```

### Search Notes (Full-text)

```
GET /api/notes/search?q=calculus
```

### Get Single Note

```
GET /api/notes/:id
```

### Delete Note

```
DELETE /api/notes/:id
```

---

## ⛓️ LangChain Pipeline Deep Dive

The `langchainService.js` runs a 3-step chain:

```
Step 1: GPT-4o Vision
  Input:  Base64 image
  Output: Raw transcribed text
  Model:  gpt-4o (vision)
  Temp:   0.1 (low = accurate)

Step 2: LangChain Formatting Chain
  Input:  Raw text
  Output: Polished Markdown notes
  Chain:  PromptTemplate → ChatOpenAI → StringOutputParser

Step 3: Parallel Execution
  ├── Summarization Chain → 2-3 sentence summary
  └── Tag Extraction     → JSON array of topics
```

---

## ☁️ Deploying to Cloud (Infrastructure Layer)

### AWS (Elastic Container Service)

```bash
# Build and push images
aws ecr get-login-password | docker login --username AWS --password-stdin <your-ecr-url>
docker build -t notes-backend ./backend
docker tag notes-backend:latest <your-ecr-url>/notes-backend:latest
docker push <your-ecr-url>/notes-backend:latest

# Deploy with ECS task definition (see docs/aws-ecs.md)
```

### Azure (App Service)

```bash
az login
az group create --name notes-rg --location eastus
az appservice plan create --name notes-plan --resource-group notes-rg --sku B1 --is-linux
az webapp create --resource-group notes-rg --plan notes-plan --name handscript-api --runtime "NODE:20-lts"
az webapp config appsettings set --resource-group notes-rg --name handscript-api \
  --settings OPENAI_API_KEY="sk-your-key"
```

### Google Cloud Run

```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT/notes-backend ./backend
gcloud run deploy notes-backend \
  --image gcr.io/YOUR_PROJECT/notes-backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars OPENAI_API_KEY="sk-your-key"
```

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| `OPENAI_API_KEY` missing error | Check `backend/.env` has your key |
| Port 5000 already in use | Change `PORT=5001` in `.env` |
| Image upload fails | Check file is < 10MB and is JPEG/PNG/WEBP |
| CORS error in browser | Ensure `FRONTEND_URL` in `.env` matches your React URL |
| SingleStore connection refused | Leave `SINGLESTORE_HOST` blank for in-memory mode |
| `npm install` fails | Ensure Node.js v18+ is installed: `node --version` |
| `nodemon` not found | Run `npm install -g nodemon` or use `npm start` |

---

## 🛠️ Tech Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| UI Layer | React + Vite | User interface, file upload, results display |
| Service/Chain Layer | LangChain | AI pipeline orchestration, prompt chaining |
| Model Layer | GPT-4o Vision (OpenAI) | Handwriting OCR + text formatting + summarization |
| Storage Layer | SingleStore (MySQL-compatible) | Note storage + full-text search |
| Infrastructure Layer | Docker + AWS/Azure/GCP | Containerization + cloud deployment |

---

## 📄 License

MIT — Free to use, modify, and distribute.
