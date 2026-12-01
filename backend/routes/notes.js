/**
 * NOTES API ROUTES
 * POST /api/notes/convert   — Upload image & convert handwriting
 * GET  /api/notes           — List all notes
 * GET  /api/notes/:id       — Get single note
 * GET  /api/notes/search    — Full-text search
 * DELETE /api/notes/:id     — Delete note
 */

import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { runFullPipeline } from "../services/langchainService.js";
import { saveNote, getNotes, getNoteById, searchNotes, deleteNote } from "../services/storageService.js";

const router = express.Router();

// ─── Multer Config (file upload handling) ─────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (JPEG, PNG, WEBP, GIF, HEIC)"));
    }
  },
});

// ─── POST /api/notes/convert ──────────────────────────────────────────────────
router.post("/convert", upload.single("image"), async (req, res) => {
  console.log("📥 Received upload request...");
  
  if (!req.file) {
    console.log("❌ No file uploaded");
    return res.status(400).json({ error: "No image file uploaded" });
  }

  console.log(`📄 File received: ${req.file.originalname} (${req.file.size} bytes)`);
  const startTime = Date.now();

  try {
    // Read file and convert to base64
    const imageBuffer = fs.readFileSync(req.file.path);
    const imageBase64 = imageBuffer.toString("base64");
    const mimeType = req.file.mimetype;

    console.log(`🔄 Processing image... (${imageBase64.length} bytes of base64)`);

    // Run the full LangChain + GPT-4 Vision pipeline
    const result = await runFullPipeline(imageBase64, mimeType);

    console.log(`✅ Pipeline complete! Result:`, result);

    // Build a title from the first line of transcribed text
    const firstLine = result.transcribedText.split("\n").find((l) => l.trim());
    const title = firstLine ? firstLine.substring(0, 80).trim() : "Untitled Note";

    // Save to SingleStore storage
    const savedNote = await saveNote({
      title,
      originalImageUrl: `/uploads/${req.file.filename}`,
      transcribedText: result.transcribedText,
      digitalNotes: result.digitalNotes,
      summary: result.summary,
      tags: result.tags,
      userId: req.body.userId || "anonymous",
    });

    const processingTime = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`✨ Response sent: ${savedNote.id}`);

    res.status(201).json({
      success: true,
      processingTime: `${processingTime}s`,
      note: savedNote,
    });
  } catch (error) {
    console.error("❌ Conversion error:", error.message);
    console.error("Stack:", error.stack);
    
    // Clean up uploaded file on error
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({
      error: "Failed to process image",
      message: error.message,
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  }
});

// ─── GET /api/notes ───────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const { userId, limit = 50, offset = 0 } = req.query;
    const notes = await getNotes(userId, parseInt(limit), parseInt(offset));
    res.json({ success: true, count: notes.length, notes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/notes/search ────────────────────────────────────────────────────
router.get("/search", async (req, res) => {
  try {
    const { q, userId } = req.query;
    if (!q) return res.status(400).json({ error: "Search query (q) is required" });
    const notes = await searchNotes(q, userId);
    res.json({ success: true, count: notes.length, notes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/notes/:id ───────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const note = await getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: "Note not found" });
    res.json({ success: true, note });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/notes/:id ────────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const note = await getNoteById(req.params.id);
    if (!note) return res.status(404).json({ error: "Note not found" });

    // Delete image file if it exists
    if (note.originalImageUrl) {
      const filePath = path.join(process.cwd(), note.originalImageUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await deleteNote(req.params.id);
    res.json({ success: true, message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
