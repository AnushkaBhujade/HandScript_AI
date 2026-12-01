import { useState } from "react";

export default function NoteResult({ note, onConvertAnother }) {
  const [view, setView] = useState("digital"); // digital | raw | summary

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => alert("Copied to clipboard!"));
  };

  const downloadMd = () => {
    const blob = new Blob([note.digitalNotes || ""], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title || "note"}.md`;
    a.click();
  };

  return (
    <div className="note-result">
      <div className="result-header">
        <div>
          <h2>✅ Notes Converted!</h2>
          <p className="result-meta">
            {note.tags?.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </p>
        </div>
        <div className="result-actions">
          <button onClick={() => copyToClipboard(note.digitalNotes)} className="btn-secondary">📋 Copy</button>
          <button onClick={downloadMd} className="btn-secondary">⬇️ Download .md</button>
          <button onClick={onConvertAnother} className="btn-primary">+ Convert Another</button>
        </div>
      </div>

      {note.summary && (
        <div className="summary-card">
          <strong>📌 Summary</strong>
          <p>{note.summary}</p>
        </div>
      )}

      <div className="result-tabs">
        {["digital", "raw", "summary"].map((v) => (
          <button
            key={v}
            className={`result-tab ${view === v ? "active" : ""}`}
            onClick={() => setView(v)}
          >
            {{ digital: "✨ Digital Notes", raw: "📝 Raw Transcription", summary: "📌 Summary" }[v]}
          </button>
        ))}
      </div>

      <div className="result-content">
        <pre className="note-text">
          {view === "digital" ? note.digitalNotes :
           view === "raw" ? note.transcribedText :
           note.summary}
        </pre>
      </div>
    </div>
  );
}