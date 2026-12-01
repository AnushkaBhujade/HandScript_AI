import { useState, useCallback } from "react";
import UploadZone from "./components/UploadZone";
import PipelineProgress from "./components/PipelineProgress";
import NoteResult from "./components/NoteResult";
import NotesList from "./components/NotesList";
import SearchBar from "./components/SearchBar";
import PipelineDiagram from "./components/PipelineDiagram";
import { convertNote, fetchNotes, searchNotes, deleteNote, fetchNote } from "./utils/api";
import "./App.css";

function App() {
  const [tab, setTab] = useState("convert"); // convert | notes | pipeline
  const [processing, setProcessing] = useState(false);
  const [pipeline, setPipeline] = useState({ step: 0, steps: [] });
  const [result, setResult] = useState(null);
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [error, setError] = useState(null);

  // ─── Pipeline Steps ──────────────────────────────────────────────────────
  const PIPELINE_STEPS = [
    { id: 1, label: "Uploading Image", layer: "UI Layer", icon: "📤", color: "#4CAF50" },
    { id: 2, label: "GPT-4 Vision Scanning", layer: "Model Layer", icon: "🔍", color: "#FF9800" },
    { id: 3, label: "LangChain Processing", layer: "Service/Chain Layer", icon: "⛓️", color: "#2196F3" },
    { id: 4, label: "Formatting & Summarizing", layer: "Service/Chain Layer", icon: "✨", color: "#9C27B0" },
    { id: 5, label: "Saving to SingleStore", layer: "Storage Layer", icon: "💾", color: "#00BCD4" },
    { id: 6, label: "Complete!", layer: "UI Layer", icon: "✅", color: "#4CAF50" },
  ];

  // ─── Handle File Upload & Conversion ─────────────────────────────────────
  const handleConvert = useCallback(async (file) => {
    setError(null);
    setResult(null);
    setProcessing(true);
    setPipeline({ step: 1, steps: PIPELINE_STEPS });

    const formData = new FormData();
    formData.append("image", file);

    try {
      // Simulate step-by-step progress
      const stepDelay = (ms) => new Promise((r) => setTimeout(r, ms));
      
      setPipeline((p) => ({ ...p, step: 1 }));
      await stepDelay(600);
      
      setPipeline((p) => ({ ...p, step: 2 }));
      
      // Actually call the API
      const data = await convertNote(formData, (step) => {
        setPipeline((p) => ({ ...p, step }));
      });

      setPipeline((p) => ({ ...p, step: 5 }));
      await stepDelay(500);
      setPipeline((p) => ({ ...p, step: 6 }));
      
      setResult(data.note);
    } catch (err) {
      setError(err.message || "Conversion failed. Please check your API key and try again.");
    } finally {
      setProcessing(false);
    }
  }, []);

  // ─── Load Notes ───────────────────────────────────────────────────────────
  const loadNotes = useCallback(async () => {
    setNotesLoading(true);
    try {
      const data = await fetchNotes();
      setNotes(data.notes || []);
    } catch (err) {
      setError("Failed to load notes");
    } finally {
      setNotesLoading(false);
    }
  }, []);

  const handleSearch = async (query) => {
    if (!query.trim()) return loadNotes();
    setNotesLoading(true);
    try {
      const data = await searchNotes(query);
      setNotes(data.notes || []);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleTabChange = (newTab) => {
    setTab(newTab);
    if (newTab === "notes") loadNotes();
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">📝</span>
            <div>
              <h1>HandScript AI</h1>
              <p>Handwritten Notes → Digital Notes</p>
            </div>
          </div>
          <nav className="nav-tabs">
            {[
              { id: "convert", label: "Convert", icon: "✨" },
              { id: "notes", label: "My Notes", icon: "📚" },
              { id: "pipeline", label: "Pipeline", icon: "⚡" },
            ].map((t) => (
              <button
                key={t.id}
                className={`nav-tab ${tab === t.id ? "active" : ""}`}
                onClick={() => handleTabChange(t.id)}
              >
                <span>{t.icon}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">
        {/* CONVERT TAB */}
        {tab === "convert" && (
          <div className="convert-tab">
            {!processing && !result && (
              <>
                <div className="hero-text">
                  <h2>Turn your handwriting into<br />beautiful digital notes</h2>
                  <p>Upload a photo of your handwritten notes — our AI pipeline extracts, formats, and saves them instantly.</p>
                </div>
                <UploadZone onFile={handleConvert} />
                {error && <div className="error-banner">⚠️ {error}</div>}
              </>
            )}

            {processing && (
              <PipelineProgress steps={PIPELINE_STEPS} currentStep={pipeline.step} />
            )}

            {result && !processing && (
              <NoteResult
                note={result}
                onConvertAnother={() => {
                  setResult(null);
                  setError(null);
                }}
              />
            )}
          </div>
        )}

        {/* NOTES TAB */}
        {tab === "notes" && (
          <div className="notes-tab">
            <div className="notes-header">
              <h2>My Notes Library</h2>
              <SearchBar onSearch={handleSearch} />
            </div>
            <NotesList
              notes={notes}
              loading={notesLoading}
              onDelete={handleDelete}
              onRefresh={loadNotes}
            />
          </div>
        )}

        {/* PIPELINE TAB */}
        {tab === "pipeline" && <PipelineDiagram />}
      </main>
    </div>
  );
}

export default App;
