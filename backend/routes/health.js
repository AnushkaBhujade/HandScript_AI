import express from "express";
const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    status: "✅ OK",
    service: "Handwritten Notes Converter API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    layers: {
      ui: "React (frontend)",
      service: "LangChain (chain orchestration)",
      model: "GPT-4o Vision (OpenAI)",
      storage: process.env.SINGLESTORE_HOST ? "SingleStore ✅" : "In-Memory (fallback)",
      infrastructure: process.env.NODE_ENV === "production" ? "Cloud ☁️" : "Local 🖥️",
    },
  });
});

export default router;
