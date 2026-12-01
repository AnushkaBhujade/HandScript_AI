/**
 * Handwritten Notes to Digital Notes Converter
 * Backend Server — Express + LangChain + OpenAI (Model Layer)
 * Infrastructure: Runs on Node.js (AWS/Azure/GCP deployable)
 */

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import notesRoutes from "./routes/notes.js";
import healthRoutes from "./routes/health.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { rateLimiter } from "./middleware/rateLimiter.js";
import { initDatabase } from "./services/storageService.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(rateLimiter);

// Static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ─── Routes ─────────────────────────────────────────────────────────────────
app.use("/api/health", healthRoutes);
app.use("/api/notes", notesRoutes);

// ─── Error Handling ──────────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  await initDatabase();
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔑 OpenAI Key: ${process.env.OPENAI_API_KEY ? "✅ Loaded" : "❌ Missing"}`);
  console.log(`🗄️  SingleStore: ${process.env.SINGLESTORE_HOST ? "✅ Configured" : "⚠️  Not configured (using memory)"}\n`);
});

export default app;
